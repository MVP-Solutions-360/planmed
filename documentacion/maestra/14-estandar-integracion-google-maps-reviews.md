# Integración de opiniones de Google Maps en las webs del ecosistema Wellezy

- **Fecha de la auditoría:** 2026-11-30.
- **Código auditado:** `planmed-web`, rama `feat/planmed-google-reviews`, **sin commit** (los archivos de la integración están sin confirmar en esa rama; el último commit de la rama, `00a8c90`, es ajeno a la integración). Planmed es el **proyecto piloto**.
- **Alcance de este documento:** describe lo que existe en Planmed y define el estándar para replicarlo en otras webs (la siguiente es Crediestética). **No describe ninguna función que no esté implementada.**
- **Wellezy HUB no interviene en esta integración.** No hay endpoint, tabla, cola ni configuración en HUB: cada web consulta a Google directamente desde su propio servidor. Este documento es el estándar de referencia; existe una copia global en HUB (`wellezy-hub-2` → `docs/integrations/google-maps-reviews.md`). **Si se modifica uno, actualizar el otro.**
- **Documentos relacionados (en esta misma carpeta):** `12-estado-previo-testimonios-opiniones-google.md` (cómo volver al estado anterior) y `13-integracion-opiniones-google.md` (resumen de la integración, costos y la corrección de codificación). Este documento no los reemplaza; los amplía con carácter general.

## Índice

1. [Convenciones y evidencia](#1-convenciones-y-evidencia)
2. [Resumen](#2-resumen)
3. [Arquitectura y diagrama de flujo](#3-arquitectura-y-diagrama-de-flujo)
4. [Estructura de archivos](#4-estructura-de-archivos)
5. [Google Cloud y Places API (New)](#5-google-cloud-y-places-api-new)
6. [Configuración de la marca en Planmed](#6-configuración-de-la-marca-en-planmed)
7. [Backend](#7-backend)
8. [Frontend](#8-frontend)
9. [Contrato de la respuesta JSON](#9-contrato-de-la-respuesta-json)
10. [Seguridad](#10-seguridad)
11. [Políticas de Google](#11-políticas-de-google)
12. [Costos y consumo](#12-costos-y-consumo)
13. [Pruebas](#13-pruebas)
14. [Despliegue](#14-despliegue)
15. [Resolución de problemas](#15-resolución-de-problemas)
16. [Guía de reutilización](#16-guía-de-reutilización)
17. [Checklist para Crediestética](#17-checklist-para-crediestética)
18. [Pendientes y decisiones por tomar](#18-pendientes-y-decisiones-por-tomar)

## 1. Convenciones y evidencia

Cada afirmación está en una de estas categorías:

| Etiqueta | Significado |
|---|---|
| **Verificado** | Comprobado en el código o ejecutando algo el 2026-11-30. |
| **Documentación de Google** | Tomado de la documentación oficial de Google leída el 2026-11-30 (enlaces en la sección 11 y 12). Puede cambiar: confirmar en la fuente antes de decidir. |
| **Recomendación** | Buena práctica propuesta, no implementada ni comprobada contra Google. |
| **Pendiente** | No verificado o sin decidir. |

**Qué se verificó contra Google real.** Con una clave real configurada en el entorno de desarrollo de Planmed, el endpoint `GET /api/public/google-reviews` respondió HTTP 200 con calificación 4,9, 841 opiniones y 5 reseñas; las reseñas mencionan expresamente a Planmed (informado por el equipo). Se vio en el navegador: la sección muestra la calificación, el total y las 5 tarjetas, los textos con tildes y emojis salen correctos y el encabezado llega como `application/json; charset=utf-8`. **No se registró** el `displayName` devuelto por Google para el Place ID (pendiente, sección 18).

**Qué no se pudo verificar.** Los datos del proyecto de Google Cloud (nombre, cuenta de facturación, restricciones aplicadas a la clave, cuotas y alertas de presupuesto) no son accesibles desde el código ni desde esta auditoría. Todo lo que dice la sección 5 sobre ellos es recomendación o pendiente. Tampoco se pudo consultar a Google desde el entorno de auditoría (salida de red bloqueada); las pruebas automáticas usan Google simulado.

## 2. Resumen

- Cada web muestra hasta **5 opiniones reales** de Google Maps de su marca, con la calificación general y el total de opiniones, y dos botones: «Escribir una opinión» y «Ver en Google Maps».
- El navegador **nunca** habla con Google ni ve la clave: llama a un endpoint propio del servidor de la web (`/api/public/google-reviews`), y este consulta a Google Places API (New), operación Place Details.
- **No se guarda nada** de Google (ni base de datos, ni archivos, ni caché). Cada visita que ve la sección genera una consulta facturable.
- Si Google falla o falta la clave, la sección muestra un aviso y **el resto de la página sigue funcionando**. Nunca se muestran opiniones de relleno.
- Las opiniones no se pueden publicar desde la web: se escriben en Google Maps con el enlace oficial de reseñas de la marca.

## 3. Arquitectura y diagrama de flujo

```mermaid
flowchart LR
  A["Frontend<br/>components/testimonials/GoogleReviews.vue"] -->|"la sección entra en pantalla<br/>(IntersectionObserver, 1 vez)"| B["Endpoint Nuxt<br/>GET /api/public/google-reviews"]
  B --> C["Utilidad backend<br/>fetchGoogleReviews()<br/>server/utils/googleReviews.ts"]
  C -->|"sin clave → 503 not_configured<br/>límite 30/10 min por IP → 429"| C
  C -->|"GET places.googleapis.com/v1/places/PLACE_ID?languageCode=es<br/>X-Goog-Api-Key + X-Goog-FieldMask · timeout 6 s · sin reintentos"| D["Google Places API (New)<br/>Place Details"]
  D -->|"JSON con rating, total y hasta 5 reviews"| E["Transformación<br/>normalizeGoogleReviews()<br/>shared/utils/googleReviews.ts"]
  E --> F["Respuesta JSON (≤ 5 opiniones)<br/>application/json; charset=utf-8<br/>Cache-Control: no-store"]
  F --> A
  A -->|"estados: cargando · opiniones · sin opiniones · error · configuración"| G["Tarjetas y botones"]
```

Hechos de diseño (**verificados** en el código):

- La consulta se hace **solo en el navegador**, no durante el renderizado en el servidor. Recargar `/testimonios` sin llegar a la sección no genera ninguna llamada a Google (comprobado en el navegador).
- No hay estado compartido entre instancias: el límite por IP vive en memoria.
- El endpoint **no recibe parámetros**: el Place ID es una constante del código, nunca un dato que envíe el navegador.

## 4. Estructura de archivos

Todas las rutas son del repositorio `planmed-web` (este repositorio).

| Archivo | Responsabilidad |
|---|---|
| `shared/utils/googleReviews.ts` | Módulo puro sin imports: constantes de la marca (Place ID, enlace de reseñas, máscara de campos, máximo de 5), tipos, normalización de la respuesta de Google, validación de enlaces y clasificación de errores HTTP. Lo usan servidor, componente y pruebas. |
| `server/utils/googleReviews.ts` | `fetchGoogleReviews(event)`: lee la clave del `runtimeConfig` privado, aplica el límite por IP, llama a Google con tiempo máximo, clasifica fallos y devuelve la respuesta normalizada. |
| `server/api/public/google-reviews.get.ts` | Ruta pública. Fija `Cache-Control: no-store` y `Content-Type: application/json; charset=utf-8` y delega en la utilidad. |
| `components/testimonials/GoogleReviews.vue` | Sección visual con todos los estados. Se usa como `<TestimonialsGoogleReviews />`. |
| `pages/testimonios/index.vue` | Página donde se inserta la sección. Es la **única** sección de opiniones de la página; la sección anterior con tres frases escritas a mano se eliminó. |
| `nuxt.config.ts` | Declara `runtimeConfig.googleMapsApiKey: ''` fuera de `public`. |
| `.env.example` | Declara `NUXT_GOOGLE_MAPS_API_KEY=` vacío, con comentarios. |
| `tests/security/google-reviews.test.ts` | 34 pruebas con Google simulado. |

## 5. Google Cloud y Places API (New)

**Servicio y operación (verificados en el código y en la documentación de Google).**

- API: **Places API (New)**. Operación: **Place Details** (`GET https://places.googleapis.com/v1/places/{PLACE_ID}`).
- Autenticación: **clave de API** en la cabecera `X-Goog-Api-Key`. La clave no va en la URL.
- Máscara de campos (cabecera obligatoria `X-Goog-FieldMask`), tal como está en `GOOGLE_FIELD_MASK`:
  `id,displayName,rating,userRatingCount,reviews,googleMapsUri`
- Idioma: parámetro `languageCode=es`. Según la documentación, sin él Google responde en inglés.
- `reviews` ya incluye por sí solo la atribución del autor (nombre, enlace al perfil y foto), el enlace a la reseña y el enlace para reportarla; no hace falta pedir esos subcampos aparte. Google devuelve **como máximo 5** reseñas, ordenadas por relevancia.
- `id` y `displayName` se solicitan pero **el código actual no los usa**. No cambian el nivel de facturación (ya lo fija `reviews`) y sirven para verificar el Place ID.

**Configuración en Google Cloud.**

| Aspecto | Estado |
|---|---|
| Proyecto de Google Cloud de Planmed | **Pendiente** (no verificable desde el código). Registrar el nombre y el identificador del proyecto aquí cuando se confirme. |
| API habilitada: Places API (New) | Necesaria; el estado real **no se pudo comprobar** (la clave funciona en desarrollo, lo que indica que está habilitada en el proyecto de esa clave). |
| Cuenta de facturación | **Pendiente**. La API requiere facturación activa. |
| Restricción de la clave a «Places API (New)» | **Recomendación** (la web ya lo indica en `.env.example`). Estado real **pendiente**. |
| Restricción por dirección IP del servidor | **Recomendación**: la clave se usa solo desde el servidor, por lo que una restricción por IP es adecuada y una por sitio web (referente HTTP) no aplica. Estado real **pendiente**. |
| Cuota diaria de solicitudes | **Recomendación** (limita el gasto si hay abuso). Estado real **pendiente**. |
| Presupuesto y alertas de facturación | **Recomendación**. Estado real **pendiente**. |

Cómo restringir y rotar claves sigue las buenas prácticas de seguridad de claves de Google Maps Platform; **no se consultaron en esta auditoría**, por lo que se deben revisar antes de configurar.

## 6. Configuración de la marca en Planmed

| Dato | Valor | Estado |
|---|---|---|
| Place ID | `ChIJjRMbapuDRo4RYcnV8bfhocQ` | Las reseñas devueltas mencionan a Planmed. **Falta registrar el `displayName`** devuelto por Google. |
| Enlace para escribir una opinión | `https://g.page/r/CWHJ1fG34aHEEAE/review` | Entregado por el equipo; se usa tal cual. |
| Enlace a la ficha en Google Maps | **No está escrito en el código**: se usa el `googleMapsUri` que devuelve Google. Si Google no lo envía o no es válido, el botón «Ver en Google Maps» no se muestra. | Verificado en el código. |
| Variable de entorno | `NUXT_GOOGLE_MAPS_API_KEY` | Verificado. |
| `runtimeConfig` | `googleMapsApiKey: ''` en el bloque **privado** de `nuxt.config.ts` (fuera de `public`) | Verificado. |

Ejemplo de configuración (sin secretos):

```ts
// nuxt.config.ts — runtimeConfig PRIVADO (solo servidor)
runtimeConfig: {
  // ...
  googleMapsApiKey: '',   // se sobrescribe con NUXT_GOOGLE_MAPS_API_KEY
  public: { /* nada de Google aquí */ }
}
```

```dotenv
# .env.example
NUXT_GOOGLE_MAPS_API_KEY=
```

**Cómo se protege la clave** (verificado, con pruebas): vive solo en `runtimeConfig` privado; no se usa el prefijo `NUXT_PUBLIC_`; ni el componente, ni el módulo compartido, ni la página la leen; no va en la URL de la petición; no aparece en errores, respuestas ni logs aunque Google la repita en un mensaje; y una prueba recorre el código buscando cualquier clave con formato `AIza…`.

**Local.** Definir `NUXT_GOOGLE_MAPS_API_KEY` en el `.env` de la web (ese archivo no se versiona) y reiniciar el servidor de desarrollo. Sin la clave, la sección muestra «Las opiniones de Google no están disponibles por el momento» y el resto de la página funciona.

**Producción.** Definir la misma variable en el entorno del proceso de la web y reiniciarlo. **Pendiente de documentar** el procedimiento exacto del despliegue de Planmed (ver `documentacion/despliegue-uat-planmed.md` en `planmed-web`; no se auditó en esta tarea). No tocar producción hasta autorizarlo.

## 7. Backend

### `server/api/public/google-reviews.get.ts`

- Responde `GET /api/public/google-reviews`.
- Fija `Cache-Control: no-store` y `Content-Type: application/json; charset=utf-8`. El `charset` se declara explícitamente porque Nitro, por defecto, envía `application/json` sin él y algunos clientes (por ejemplo Windows PowerShell 5.1) interpretan entonces los bytes UTF-8 como ISO‑8859‑1: «atención» se ve «atenciÃ³n». Los datos eran correctos; faltaba el encabezado.
- No transforma el cuerpo: devuelve exactamente lo que construye la utilidad.

### `server/utils/googleReviews.ts` — `fetchGoogleReviews(event)`

Orden de ejecución (verificado):

1. **Clave.** Lee `runtimeConfig.googleMapsApiKey`. Si está vacía o solo tiene espacios: `503` con `reason: not_configured`, **sin llamar a Google** y sin consumir el límite por IP.
2. **Límite por IP.** 30 solicitudes por IP cada 10 minutos, en memoria (`Map`), sin compartirse entre instancias y perdiéndose al reiniciar. Al superarlo: `429` con `reason: rate_limited`, sin llamar a Google. La IP se obtiene con `resolveClientIp` (`shared/utils/clientIp.ts`) y `runtimeConfig.trustedProxyHops`.
3. **Petición.** `GET https://places.googleapis.com/v1/places/<PLACE_ID>?languageCode=es` con `X-Goog-Api-Key` y `X-Goog-FieldMask`. Tiempo máximo **6 segundos** (`AbortController`). **Sin reintentos.**
4. **Fallo de conexión o tiempo agotado:** `503` con `reason: unavailable`.
5. **Respuesta no exitosa de Google**, clasificada por estado HTTP:

| Estado de Google | `reason` | Causas típicas |
|---|---|---|
| 404 | `not_found` | Place ID inexistente o que cambió |
| 429 | `quota` | Cuota excedida |
| 400, 401, 403 | `config` | Clave inválida o restringida (incluida la restricción por IP o por API), API no habilitada, Place ID mal formado |
| cualquier otro (5xx, etc.) | `unavailable` | Falla de Google |

   Todos responden `503` con mensaje genérico; el cuerpo de Google **nunca** se reenvía.
6. **Cuerpo.** Se lee con `res.json()` (siempre UTF‑8) y se pasa por `normalizeGoogleReviews`. Si no es un objeto válido: `503` con `reason: invalid_response`.
7. **Registro.** Solo `console.error` con la etiqueta `[google-reviews]`, el motivo y el estado HTTP. Nunca la URL, las cabeceras, la clave ni el cuerpo.

### `shared/utils/googleReviews.ts` — normalización

- `normalizeGoogleReviews` devuelve `null` si la respuesta no es un objeto; si no, `{ rating, total, mapsUrl, reviews }`.
- Descarta las reseñas que no tienen ni texto ni calificación y toma como máximo 5.
- Calificaciones fuera de 1–5, totales negativos o no enteros y valores de tipo incorrecto se reemplazan por `0`; los textos o enlaces ausentes quedan vacíos. **No inventa ningún dato** (ni autor, ni fecha, ni calificación).
- Enlaces (`safeGoogleUrl`): solo `https`, sin usuario ni contraseña y solo de los dominios de Google (`google.com`, `google.com.co`, `goo.gl`, `g.page`, `maps.app.goo.gl` y sus subdominios). La foto del autor solo se acepta de `googleusercontent.com`. Cualquier otro valor (`javascript:`, `data:`, `http:`, otros hosts) se descarta.
- `translated` es verdadero cuando el idioma del texto difiere del del texto original.
- **No normaliza Unicode ni repara codificaciones**: el texto se entrega tal como llega.

### Lo que el backend NO hace

No guarda reseñas (sin caché, sin base de datos, sin archivos), no usa Hub, no reintenta, no pagina, no permite elegir orden, no acepta parámetros del navegador y no tiene límite global (solo por IP).

## 8. Frontend

### `components/testimonials/GoogleReviews.vue`

- **Disparo de la consulta.** Al montarse, observa la sección con `IntersectionObserver` (margen de 200 px) y consulta **una sola vez** por visita cuando se acerca a la pantalla. Si el navegador no soporta `IntersectionObserver`, consulta de inmediato. Usa `$fetch('/api/public/google-reviews', { retry: 0 })`: se desactiva el reintento automático porque `$fetch` reintenta una vez los GET con error 503 y duplicaría la consulta facturable.
- **Estados** (`data-testid` entre paréntesis):

| Estado | Cuándo | Qué muestra |
|---|---|---|
| `idle` / `loading` (`google-reviews-loading`) | Antes y durante la consulta | Tres tarjetas de carga (`aria-busy`) |
| `ok` (`google-reviews-list`) | Hay reseñas | Tarjetas y nota de atribución |
| `empty` (`google-reviews-empty`) | Google respondió sin reseñas | «Aún no hay opiniones de Google disponibles para mostrar.» |
| `config` (`google-reviews-config`) | `reason` `not_configured` o `config` | «Las opiniones de Google no están disponibles por el momento.» |
| `error` (`google-reviews-error`) | Cualquier otro fallo (incluido `rate_limited`) | «No pudimos cargar las opiniones de Google en este momento.» y botón **Reintentar** |

- **Cabecera.** Etiqueta «Desde Google Maps», título «Opiniones de nuestros clientes» y, si Google envió los datos, la calificación con coma decimal (por ejemplo «4,9»), las estrellas (relleno proporcional a la calificación) y el total («841 opiniones»). Si falta la calificación o el total, esa parte no se muestra.
- **Tarjeta de reseña.** Foto del autor (solo si es válida, 40 px, `referrerpolicy="no-referrer"`), nombre (enlace al perfil si existe, con `rel="noopener noreferrer nofollow"`), fecha relativa tal como la entrega Google, estrellas, texto (con saltos de línea, **nunca `v-html`**) y pie con «Google Maps», «Traducida por Google» (si aplica), «Ver reseña» y «Reportar».
- **Nota bajo las tarjetas.** Indica que son opiniones de usuarios en Google Maps, que se muestran hasta 5 y que se ordenan por relevancia según Google.
- **Botones (dos juegos idénticos: junto al título y bajo las tarjetas).** «Escribir una opinión» siempre visible (enlace fijo de la marca, no depende de Google); «Ver en Google Maps» solo si Google envió un `googleMapsUri` válido. Arriba van debajo del título hasta `md` y a su derecha desde `lg`; en pantallas de menos de 420 px se apilan a ancho completo. `data-testid`: `google-write-review-top` / `google-view-maps-top` (arriba) y `google-write-review` / `google-view-maps` (abajo). Revisado con anchos de 360, 430, 768, 1024 y 1440 px, sin desbordamiento horizontal; no se revisaron tablets horizontales ni pantallas mayores de 1440 px.
- **Responsive.** Cuadrícula de 1 columna en móvil, 2 desde `md` y 3 desde `lg`. Se revisó en escritorio; **revisada con anchos de 360 a 1440 px (ver Botones); falta probar en dispositivos reales**.
- **Cuando Google no responde:** solo cambia esta sección; el resto de `/testimonios` no depende de ella.

### `pages/testimonios/index.vue`

Inserta `<TestimonialsGoogleReviews />` en el lugar de la sección anterior, antes del bloque «Especialistas en crédito para cirugía plástica». El resto de la página (videos, textos, cierre, redes) se conserva.

### Elementos visuales y funcionales

Ver la sección 16 para saber qué es reutilizable.

## 9. Contrato de la respuesta JSON

Ejemplo **anonimizado** de `GET /api/public/google-reviews` (HTTP 200):

```json
{
  "rating": 4.9,
  "total": 841,
  "mapsUrl": "https://maps.google.com/?cid=0000000000000000000",
  "reviews": [
    {
      "authorName": "Nombre Apellido",
      "authorUrl": "https://www.google.com/maps/contrib/000000000000000000000",
      "photoUrl": "https://lh3.googleusercontent.com/a/ejemplo",
      "rating": 5,
      "relativeTime": "en la última semana",
      "text": "Texto de la opinión tal como lo escribió el usuario.",
      "translated": false,
      "url": "https://www.google.com/maps/reviews/data=ejemplo",
      "flagUrl": "https://www.google.com/local/review/rap/report?ejemplo"
    }
  ]
}
```

Los campos ausentes llegan como `""` (texto y enlaces) o `0` (números). Error (por ejemplo, sin clave):

```json
{ "statusCode": 503, "message": "Las opiniones no están disponibles por el momento.", "data": { "reason": "not_configured" } }
```

`reason` puede ser `not_configured`, `config`, `quota`, `not_found`, `unavailable`, `invalid_response` (todas con 503) o `rate_limited` (429). El `Content-Type` de las respuestas de error lo decide Nitro; su `charset` **no se verificó** (el componente no muestra el mensaje, solo usa `reason`).

Estructura (resumida) de la respuesta original de Google, anonimizada:

```json
{
  "id": "PLACE_ID",
  "displayName": { "text": "Nombre de la marca", "languageCode": "es" },
  "rating": 4.9,
  "userRatingCount": 841,
  "googleMapsUri": "https://maps.google.com/?cid=…",
  "reviews": [{
    "name": "places/PLACE_ID/reviews/…",
    "relativePublishTimeDescription": "en la última semana",
    "rating": 5,
    "text": { "text": "…", "languageCode": "es" },
    "originalText": { "text": "…", "languageCode": "es" },
    "authorAttribution": { "displayName": "…", "uri": "https://www.google.com/maps/contrib/…", "photoUri": "https://lh3.googleusercontent.com/…" },
    "publishTime": "2026-…Z",
    "flagContentUri": "https://www.google.com/local/review/rap/report?…",
    "googleMapsUri": "https://www.google.com/maps/reviews/…"
  }]
}
```

## 10. Seguridad

| Tema | Estado |
|---|---|
| Clave solo en servidor, nunca en el navegador, respuestas ni logs | **Verificado** (código y pruebas). |
| Sin datos del navegador hacia Google (el Place ID es constante) | **Verificado**. No se puede pedir otra marca desde la URL. |
| Enlaces y fotos validados por dominio; sin `v-html` | **Verificado**. |
| Límite por IP (30 cada 10 min) | **Implementado**, con limitaciones (abajo). |
| Endpoint público abusable: cada llamada directa cuesta dinero | **Riesgo**. El límite por IP y la carga diferida lo reducen, pero un atacante con muchas IP no se detiene. **No hay comprobación de origen ni límite global.** **Recomendación:** cuota diaria y alertas en Google Cloud, y evaluar un límite global. |
| La IP real depende de `NUXT_TRUSTED_PROXY_HOPS` | **Riesgo.** Con el valor por defecto (0) la IP que se usa es la del socket; detrás de un proxy inverso, todos los visitantes compartirían una sola IP y el límite de 30 por 10 minutos pasaría a ser **global**: pasado ese número, los demás visitantes verían el estado de error. Es una consecuencia del diseño del límite, **no observada en producción**. Confirmar la infraestructura de cada web antes de activar. |
| El límite no se comparte entre instancias ni sobrevive a reinicios | **Limitación conocida.** |
| Registros sin datos sensibles | **Verificado** (solo motivo y estado HTTP). |

## 11. Políticas de Google

Fuentes oficiales leídas el 2026-11-30:

- Place Details (New): https://developers.google.com/maps/documentation/places/web-service/place-details
- Referencia REST de `Place` y `Review`: https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places
- Políticas de Places API: https://developers.google.com/maps/documentation/places/web-service/policies

| Tema | Lo que indica la documentación de Google | Cómo lo cumple Planmed | Estado |
|---|---|---|---|
| Almacenamiento y caché | Las reseñas no pueden guardarse ni redistribuirse fuera del servicio; el Place ID sí puede conservarse sin límite. Se recomienda pedir los datos frescos cuando el usuario interactúa. | No hay caché ni almacenamiento: ni base de datos, ni archivos, ni caché de servidor; la ruta responde `no-store`. Solo el Place ID está en el código. | Cumple lo documentado. **Pendiente de validar con Google** si una caché de muy corta duración sería aceptable (no se implementó por prudencia). |
| Atribución de Google | Debe ser el logo de Google Maps siempre que sea posible; si no hay espacio, el texto «Google Maps» es aceptable. No se debe traducir ni cambiar el texto. | Se usa el **texto** «Google Maps» con `translate="no"` en la etiqueta, la cabecera, cada tarjeta y la nota. | **Pendiente:** incorporar el logo oficial de Google Maps con sus reglas de tamaño y espacio. |
| Atribución del autor | Acreditar al autor con foto, nombre y enlace al perfil cuando haya espacio. | Foto, nombre y enlace al perfil cuando Google los envía. | Cumple. |
| Enlaces a la reseña original y reporte | Ofrecer acceso a la fuente (`googleMapsUri`) y poder reportar el contenido (`flagContentUri`). | «Ver reseña» y «Reportar» en cada tarjeta. | Cumple. |
| Fecha y traducción | Se recomienda mostrar la fecha relativa y avisar si la reseña está traducida. | Fecha relativa de Google y «Traducida por Google». | Cumple. |
| Orden de las reseñas | Indicar cómo se ordenan. | Nota «ordenadas por relevancia según Google». | Cumple. |
| Modificación de contenido | No modificar la atribución ni el contenido. | El texto se entrega sin cambios (sin normalizar ni «reparar» caracteres) y no se oculta la atribución. | Cumple. |
| Fecha de visita para lugares en Francia | Google pide mostrarla para lugares en ese país. | No aplica a las marcas actuales. | No aplica; revisar si una marca tuviera sede allí. |
| Fotos de perfil | Se muestran con la atribución del autor. | Solo se aceptan fotos de `googleusercontent.com`, sin guardarlas. | Cumple lo documentado; tamaño y parámetros de la imagen **no verificados**. |
| Coordenadas | Pueden guardarse hasta 30 días. | No se usan. | No aplica. |

## 12. Costos y consumo

**Fuente:** https://developers.google.com/maps/billing-and-pricing/pricing (consultada el 2026-11-30). La propia página avisa de cambios próximos en descuentos y créditos y de posibles descuentos pactados por contrato: **no tomar estas cifras como permanentes; confirmar antes de decidir.**

Nivel de facturación (Place Details, según la documentación de Google):

| Campo | SKU |
|---|---|
| `id` | Place Details Essentials (IDs Only) |
| `displayName`, `googleMapsUri` | Place Details Pro |
| `rating`, `userRatingCount` | Place Details Enterprise |
| `reviews` | Place Details **Enterprise + Atmosphere** |

Una solicitud se factura según el campo de nivel más alto: **Enterprise + Atmosphere**, por incluir `reviews`.

Precio por cada 1.000 solicitudes, en USD, a la fecha de consulta:

| Tramo mensual | Enterprise + Atmosphere |
|---|---|
| Gratuitas al mes | 1.000 |
| Hasta 100.000 | $25,00 |
| 100.001 – 500.000 | $20,00 |
| 500.001 – 1.000.000 | $15,00 |
| 1.000.001 – 5.000.000 | $7,50 |

Ejemplos con la tarifa de la tabla: 3.000 solicitudes al mes ≈ 2.000 facturables ≈ **$50**; 10.000 al mes ≈ 9.000 facturables ≈ **$225**.

**Qué genera una solicitud en esta implementación:** cada visita en la que la sección entra en pantalla, más cada pulsación de «Reintentar». Como no hay caché, **el costo crece de forma lineal con las visitas**.

**Riesgo al incorporar más webs.** El consumo de cada web se suma. **Pendiente de verificar** si la cuota gratuita de 1.000 solicitudes se aplica por cuenta de facturación o por proyecto: la documentación leída no lo aclara. Si varias marcas comparten cuenta de facturación, podrían compartir también esa cuota, y la facturación de todas se mezclaría. Mitigaciones recomendadas: cuota diaria por proyecto, presupuesto con alertas por marca y revisión mensual del consumo.

Controles ya implementados: consulta diferida, una sola por visita, sin reintentos automáticos y límite por IP.

## 13. Pruebas

Archivo: `tests/security/google-reviews.test.ts` (34 pruebas; ejecutar con `node --test tests/security/google-reviews.test.ts`; última ejecución 2026-11-30: 34 pasan, 0 fallan).

**Importante: son pruebas con Google simulado.** Ejecutan el código real del servidor con un `fetch` falso, una clave ficticia y respuestas inventadas con la estructura documentada. **Ninguna llama a Google ni usa una clave real.**

| Grupo | Qué cubre |
|---|---|
| Consulta a Google (12) | Petición exacta (URL, Place ID, `languageCode=es`, máscara, clave solo en cabecera); sin clave no se llama a Google; 404, 400, 401/403, 429, 500, error de conexión y respuesta que no es JSON; la clave no aparece en errores, respuestas ni logs aunque Google la repita; límite por IP (30; otra IP no se afecta). |
| Normalización (7) | Con 0, 3, 5 y 8 reseñas devuelve 0, 3, 5 y 5 (nunca más de 5); lista ausente; campos incompletos sin inventar datos; valores fuera de rango; enlaces y fotos fuera de los dominios de Google descartados; marca de traducción; el HTML del texto no se interpreta. |
| Configuración, seguridad y página (9) | La clave solo existe en `runtimeConfig` privado y no hay `NUXT_PUBLIC_`; ningún archivo contiene una clave `AIza…`; solo el servidor lee la clave; la ruta es `no-store`; no hay escritura a disco, base de datos ni caché; la sección antigua desapareció y queda una sola de Google; el resto de `/testimonios` se conserva; el componente tiene enlaces exactos, estados, atribución y ningún texto ficticio; consulta solo al entrar en pantalla, una vez y sin reintento. |
| Codificación UTF‑8 (6) | Recorre la cadena completa (bytes de Google → utilidad → ruta real de `h3` → bytes HTTP) con tildes, eñes, «¡¿» y emojis; con cualquier `Content-Type` que declare Google; un texto que ya parece corrupto («Ã³») no se «repara»; no se normaliza Unicode; sin doble codificación ni caracteres de reemplazo; el encabezado declara UTF‑8; un cliente sin `charset` reproduce el síntoma original. |

**Limitaciones.** No prueban el comportamiento real de Google (formato exacto, límites, cambios de la API); no prueban la interfaz renderizada (el componente se verifica por su código fuente y por la inspección manual); no hay pruebas de carga ni de abuso; el límite por IP no se probó detrás de un proxy real.

**Verificaciones manuales contra Google real (2026-11-30, desarrollo de Planmed).** Respuesta 200 con 4,9 / 841 / 5 reseñas; textos con tildes y emojis correctos; encabezado `application/json; charset=utf-8`; la página no consulta a Google hasta que la sección es visible. No fueron automáticas y no se repiten solas.

## 14. Despliegue

1. Crear o elegir el proyecto de Google Cloud, habilitar **Places API (New)** y activar la facturación.
2. Crear una clave de API para la marca, restringirla a Places API (New) y, si es posible, a la IP del servidor. Fijar cuota diaria y alerta de presupuesto.
3. Definir `NUXT_GOOGLE_MAPS_API_KEY` en el entorno del proceso de la web (nunca en el repositorio ni con prefijo público) y reiniciarlo.
4. Verificar: `GET /api/public/google-reviews` responde 200, `Content-Type: application/json; charset=utf-8`, calificación y total coherentes con la ficha de Google, ≤ 5 reseñas y sin la clave en ningún campo.
5. Verificar la página: sección visible, textos con tildes y emojis, enlace «Escribir una opinión» correcto, estados de error sin romper el resto.
6. Confirmar `NUXT_TRUSTED_PROXY_HOPS` según la infraestructura (sección 10) y revisar el consumo en Google Cloud tras la primera semana.

Esta integración **no se ha desplegado** en ningún entorno por parte de esta auditoría.

## 15. Resolución de problemas

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| La sección dice «no están disponibles por el momento» | `not_configured` (falta la clave) o `config` (Google respondió 400, 401 o 403) | Revisar `NUXT_GOOGLE_MAPS_API_KEY` y reiniciar. Si está definida: API no habilitada, clave restringida a otra API o a otra IP, o Place ID inválido. El registro `[google-reviews]` indica el estado HTTP. |
| «No pudimos cargar las opiniones» | `quota`, `not_found`, `unavailable`, `invalid_response` o `rate_limited` | Mirar el registro `[google-reviews]`. Cuota: revisar límites en Google Cloud. `not_found`: verificar el Place ID. `rate_limited`: ver el riesgo de proxy en la sección 10. |
| «Aún no hay opiniones de Google disponibles» | Google respondió sin reseñas (o todas sin contenido útil) | Comprobar la ficha en Google Maps. |
| Tildes o emojis dañados («atenciÃ³n», «Â¡») al consultar el endpoint | Cliente que asume ISO‑8859‑1 | Debe llegar `charset=utf-8` (ya está); con PowerShell 5.1 usar `Invoke-WebRequest` y decodificar `RawContentStream` como UTF‑8, o PowerShell 7+. El navegador no se ve afectado. |
| Dos solicitudes por cada fallo | `$fetch` reintenta los 503 por defecto | El componente usa `retry: 0`; si se copia el componente, mantenerlo. |
| El botón «Ver en Google Maps» no aparece | Google no envió un `googleMapsUri` válido | Es el comportamiento previsto; no se inventa el enlace. |
| Costo mayor al esperado | Tráfico alto o abuso del endpoint | Revisar consumo; aplicar cuota diaria; evaluar límite global. |

## 16. Guía de reutilización

### A. Componentes reutilizables

| Pieza | ¿Reutilizable? | Condiciones |
|---|---|---|
| Tipos, `normalizeGoogleReviews`, `safeGoogleUrl`, `classifyGoogleFailure` (en `shared/utils/googleReviews.ts`) | **Sí, con cambios mínimos** | El archivo mezcla código genérico con **constantes de Planmed** (`GOOGLE_PLACE_ID`, `GOOGLE_WRITE_REVIEW_URL`). Esas dos constantes deben ser de cada marca; el resto no depende de Planmed. |
| `server/utils/googleReviews.ts` | **Con adaptación** | Depende de Nuxt/Nitro (`useRuntimeConfig`, `createError`, `getRequestIP`), de `shared/utils/clientIp.ts` y del Place ID importado. No sirve tal cual en un proyecto que no sea Nuxt. |
| `server/api/public/google-reviews.get.ts` | **Sí** en proyectos Nuxt/Nitro | Conserva el `charset` y `no-store`. |
| `components/testimonials/GoogleReviews.vue` | **Con adaptación visual** | La estructura, los estados, la carga diferida y la atribución se reutilizan; los **colores y tipografías de Planmed** (`#0C2619`, `#D3A76A`, `font-serif`) y los textos están escritos dentro del componente. Depende de `$fetch` y del alias `#shared`. |
| Pruebas (`tests/security/google-reviews.test.ts`) | **Con adaptación** | Contienen datos de Planmed (Place ID, enlace de reseñas, rutas de archivos de la página y de la sección antigua) y un arnés propio. La lógica de las pruebas (límites, errores, UTF‑8, seguridad) se conserva. |

**No se debe afirmar que un archivo es reutilizable «sin cambios»**: hoy todos tienen alguna dependencia directa de Planmed o de su arquitectura Nuxt.

**Propuesta (no implementada):** al llegar la segunda marca, parametrizar Place ID y enlace de reseñas (por `runtimeConfig` o por un archivo de marca) y los colores del componente, en lugar de copiar y editar constantes.

### B. Configuración independiente por marca

Cada web debe definir sus propios valores:

| Dato | Planmed | Cómo se define |
|---|---|---|
| Nombre de la marca | Planmed | Textos y SEO de la web |
| Place ID | `ChIJjRMbapuDRo4RYcnV8bfhocQ` | Constante del código de la marca |
| URL de la ficha en Google Maps | La entrega Google (`googleMapsUri`) | No se escribe a mano |
| URL para escribir opinión | `https://g.page/r/CWHJ1fG34aHEEAE/review` | Constante del código de la marca |
| Clave de API | `NUXT_GOOGLE_MAPS_API_KEY` | Variable de entorno privada |
| Facturación, presupuesto y cuota | Pendiente de confirmar | Google Cloud |
| Identidad visual | Verde `#0C2619`, Playfair Display, Inter | Estilos del componente |
| Ubicación de la sección | `/testimonios`, antes del bloque «Especialistas…» | Página de la web |

**Cómo evitar mostrar las reseñas de otra marca:**

1. Un Place ID **por repositorio**, escrito en el código; **nunca** aceptar el Place ID desde la URL o el navegador (el endpoint actual no recibe parámetros).
2. Al implementar, **verificar el `displayName`** que devuelve Google y registrarlo en el documento de la marca.
3. Añadir una prueba que fije el Place ID de la marca (la actual lo hace para Planmed) y otra que compruebe que el enlace de reseñas pertenece a esa marca.
4. No copiar un `.env` entre marcas; cada web con su propia variable.

### C. Elementos que requieren adaptación

Revisar al incorporar la integración a otro proyecto: framework y versión (Nuxt/Nitro aquí; versiones de `h3` y `ofetch` afectan al `charset` y a los reintentos); arquitectura backend (cómo se declaran rutas, configuración y errores); sistema de configuración y de variables de entorno; componentes visuales y estilos; rutas; seguridad (IP real detrás del proxy, límites); despliegue (cómo se inyectan variables); pruebas (arnés); políticas y atribuciones (incluido el logo de Google).

## 17. Checklist para Crediestética

**No se ha ejecutado ninguna de estas tareas en Crediestética.** Es la lista para la siguiente implementación. Por la naturaleza de los datos de Crediestética, ningún punto se debe dar por hecho.

Datos aportados por el equipo (**no verificados**):

- Place ID: `ChIJofvLu2KCRo4R3zaMv-bHmo0`
- Dirección: Cra. 43A #5a 113 Oficina 701 Edificio One, El Poblado, Medellín, Antioquia, Colombia.
- URL para escribir opiniones: **no hay una verificada**; no se debe inventar.

Observación para tener en cuenta al verificar: los documentos legales de Planmed (`planmed-web/data/resourceDocuments.ts`) citan la misma dirección (Carrera 43 A Nro. 5ª 113) con «Oficina 702». Si dos marcas están en el mismo edificio, el riesgo de confundir las fichas es real: la verificación del punto 1 es obligatoria.

| # | Tarea | Resultado esperado |
|---|---|---|
| 1 | Verificar que el Place ID corresponde a Crediestética | `displayName` devuelto por Google = Crediestética, y dirección coherente. Registrar el resultado. |
| 2 | Obtener o verificar la URL para escribir opiniones | Enlace oficial de reseñas de la ficha de Crediestética, obtenido por el titular del perfil de empresa en Google (procedimiento habitual, **confirmar en el perfil**). Probar que abre la ficha correcta. |
| 3 | Decidir proyecto de Google Cloud independiente o estrategia centralizada de credenciales | Decisión escrita (ver sección 18). |
| 4 | Configurar la clave de forma segura | Clave restringida a Places API (New) y a la IP del servidor; variable de entorno privada; sin secretos en el repositorio. |
| 5 | Definir controles de consumo | Cuota diaria, presupuesto y alertas; revisar la cuota gratuita (sección 12). |
| 6 | Adaptar los componentes visuales | Identidad visual de Crediestética; parametrizar Place ID, enlace y colores; ubicación de la sección. |
| 7 | Probar la consulta real | Respuesta 200 con datos de Crediestética; no mezclada con Planmed. |
| 8 | Validar atribuciones | Atribución de Google (idealmente el logo oficial), autores, enlaces y reporte. |
| 9 | Validar seguridad y funcionamiento | Clave ausente del navegador, límites, errores sin romper la página, UTF‑8, IP real detrás del proxy. |
| 10 | Autorizar el despliegue | Aprobación explícita antes de publicar. |

Antes de empezar, comprobar que Crediestética comparte con Planmed la arquitectura necesaria (Nuxt/Nitro, `runtimeConfig`, `shared/utils/clientIp.ts`): **no se verificó** en esta auditoría.

## 18. Pendientes y decisiones por tomar

| # | Tema | Tipo |
|---|---|---|
| 1 | Registrar el `displayName` devuelto por Google para el Place ID de Planmed | Verificación |
| 2 | Incorporar el logo oficial de Google Maps como atribución | Cumplimiento de política |
| 3 | Aclarar con Google si una caché de muy corta duración sería aceptable; hasta entonces no hay caché | Política |
| 4 | Confirmar si la cuota gratuita se aplica por cuenta de facturación o por proyecto | Costos |
| 5 | Confirmar precios y descuentos vigentes antes de activar cada marca | Costos |
| 6 | Registrar datos del proyecto de Google Cloud, restricciones de la clave, cuota y alertas | Configuración |
| 7 | Confirmar `NUXT_TRUSTED_PROXY_HOPS` en producción para que el límite por IP no sea global | Seguridad |
| 8 | Evaluar un límite global y una comprobación de origen en el endpoint público | Seguridad |
| 9 | Decidir: un proyecto de Google Cloud por marca o credenciales centralizadas | Decisión |
| 10 | Decidir si el consumo y las credenciales se centralizan en HUB o se mantienen en cada web. Hoy cada web es independiente; centralizar añadiría una dependencia de HUB (y reglas de tenant por línea) a cambio de un control único de cuota y claves. **No está implementado ni decidido.** | Decisión |
| 11 | Parametrizar Place ID, enlace y colores antes de la segunda marca | Mejora |
| 12 | Revisión de la sección en dispositivos móviles reales y tablets horizontales | Verificación |
| 13 | Documentar el procedimiento de despliegue de producción de Planmed | Documentación |
| 14 | Verificar el `charset` de las respuestas de error del endpoint | Verificación |
