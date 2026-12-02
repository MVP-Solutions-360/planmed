# Estado previo de `/testimonios` antes de la integración de opiniones de Google Maps

Fecha del registro: 2026-11-30. Proyecto: Planmed (`planmed-web`).
Propósito: dejar constancia de lo que existe hoy en la vista `/testimonios` para poder volver a ese estado si la integración de opiniones de Google no sale como se espera. Este documento no describe la integración; solo el punto de partida.

## 1. Punto de restauración

| Dato | Valor |
|---|---|
| Rama | `main` |
| Último commit | `d10cc2e` — «fix(planmed): actualizar datos de contacto» (2026-11-26) |
| Archivos que la integración probablemente tocará | `pages/testimonios/index.vue`, `nuxt.config.ts`, `.env.example` |
| Estado de esos tres archivos y de `components/testimonials/TestimonialsSocial.vue` | Idénticos al commit `d10cc2e` (sin cambios sin confirmar) |
| Copia de respaldo | `documentacion/respaldos/2026-11-30-testimonios-previo-opiniones-google/` (con `SHA256.txt` para comprobar que no se alteró) |

**Árbol de trabajo con cambios sin confirmar (no relacionados con esta integración).** Al momento del registro había cambios sin commit en: `Footer.vue`, `ProgramContent.vue`, `ReferralForm.vue`, `financiacion.vue`, `informacion-precontractual.vue`, `nosotros.vue`, `programa-de-referidos.vue`, `server/utils/referral.ts`, `shared/utils/aboutContent.ts`, `contact.ts`, `prpEnrollment.ts`, tres archivos de pruebas y `scan-results.txt`. Por eso **no se debe usar `git reset --hard` ni `git checkout .`** para volver atrás: se perderían esos cambios. Restaurar solo los archivos de esta integración (sección 6).

## 2. Qué es la vista

- URL pública: `/testimonios` (menú NUESTROS PACIENTES → «Videos»).
- Archivo: `pages/testimonios/index.vue` (121 líneas, saltos de línea CRLF).
- Título SEO: «Pacientes felices | Planmed».
- Páginas hermanas que comparten datos y navegación: `/testimonios/antes-y-despues` y `/testimonios/programa-de-referidos`.

## 3. Contenido actual, en orden de aparición

1. **Cabecera (`CommonPageHero`)**: «HISTORIAS REALES» / «PACIENTES FELICES.» y un texto de introducción. Fijo en el código.
2. **Navegación de la sección (`TestimonialsNav`)**: Videos, Antes y después, Programa de referidos.
3. **Aviso de Hub no disponible (`CommonHubUnavailable`)**: solo si falla la lectura del contenido.
4. **Videos**: lista de videos de YouTube. **Administrable** desde `/admin/testimonios` (llega por Wellezy Hub). Si no hay videos: «Pronto compartiremos aquí los videos de nuestros pacientes.» Se oculta si el panel desactiva la visibilidad de videos.
5. **«¿Por qué un testimonio vale más que mil palabras?»**: texto fijo en el código.
6. **«¿Qué encontrarás en esta sección?» y «Lo que cuentan nuestros pacientes»**: dos tarjetas con texto fijo. La primera incluye la lista fija `highlights` (4 elementos).
7. **«¿Qué dicen nuestros pacientes?»** — la sección sobre la que se hará la integración:
   - Etiqueta «En sus palabras» y título «¿Qué dicen nuestros pacientes?».
   - Tres tarjetas `blockquote` con comillas decorativas, dispuestas en 3 columnas desde `md`.
   - Las tres frases están **escritas a mano** en la constante `quotes` del `<script setup>`. No vienen del panel ni del CRM:
     1. «Planmed fue mi solución cuando nadie más me daba la oportunidad.»
     2. «Gracias a la financiación pude hacerme la cirugía sin esperar años.»
     3. «Después de una mala experiencia, ellos me guiaron con los mejores médicos y el apoyo que necesitaba.»
8. **Bloque «Especialistas en crédito para cirugía plástica»**: fondo verde, enlaces a `/recursos` y a `/financiacion#calculadora`.
9. **Cierre**: «¿Y tú, qué historia quieres contar?».
10. **`TestimonialsSocial`**: redes sociales y botón «Simular financiación».

Estilos usados por la sección 7 (para reproducir el aspecto): tarjeta blanca, borde `#e5e2e1`, borde superior de 4 px `#D3A76A`, título en `font-serif`, color de texto `#0C2619`.

## 4. Cómo obtiene los datos la vista

- `useAsyncData('patient-section', () => publicTestimonialsService.getContent())` con valor por defecto vacío. Se ejecuta también en el servidor (SSR).
- Ruta interna: `/api/public/patient-section` → Wellezy Hub `GET /v1/web/patient-section`.
- Alimenta: visibilidad, videos, antes y después, Instagram y programa de referidos. **No** alimenta la sección «¿Qué dicen nuestros pacientes?».
- No existe hoy ninguna llamada a Google ni ninguna variable de entorno de Google en el código, `nuxt.config.ts`, `.env` o `.env.example` (comprobado por búsqueda).

## 5. Restricciones que hoy imponen las pruebas a esta vista

Estas pruebas fallarían si la integración las incumple y conviene tenerlas presentes:

- `tests/navigation/menus.test.ts`: las tres páginas de «Pacientes» deben contener `useAsyncData('patient-section'`.
- `tests/patients/server.test.ts`: la página debe usar `publicTestimonialsService` y `useAsyncData`; no puede usar `localStorage`/`sessionStorage` ni referencias a mocks (`Mock…Provider`); no puede usar el servicio de administración.
- `tests/recommendations/listings-and-source.test.ts`: la página debe conservar `v-else-if="loaded && !error"`.

## 6. Cómo volver a este estado

1. Restaurar solo los archivos tocados, desde el commit `d10cc2e`:
   `git checkout d10cc2e -- pages/testimonios/index.vue nuxt.config.ts .env.example`
   Alternativa sin git: copiar los archivos de `documentacion/respaldos/2026-11-30-testimonios-previo-opiniones-google/` a sus rutas originales y verificar con `SHA256.txt`.
2. Eliminar los archivos nuevos que cree la integración (endpoint del servidor, componente de opiniones y sus pruebas). Se listarán en el informe de la integración.
3. Quitar del entorno de despliegue la variable de la clave de Google, si se llegó a configurar.
4. Comprobar con `node --test tests/navigation/menus.test.ts tests/patients/server.test.ts tests/recommendations/listings-and-source.test.ts`.

## 7. Observaciones sobre el encargo de la integración (para decidir antes de implementar)

- **Nombre de la variable.** El encargo sugiere `GOOGLE_MAPS_API_KEY`. En este proyecto los secretos del servidor se declaran en `runtimeConfig` (privado) y se sobrescriben con variables `NUXT_*` (por ejemplo `NUXT_MAIL_PASSWORD`). Lo coherente sería `runtimeConfig.googleMapsApiKey` con `NUXT_GOOGLE_MAPS_API_KEY`. Pendiente de confirmar.
- **Verificación del Place ID.** Solo se puede verificar contra Google con una clave real; hoy no hay ninguna en el entorno. Mientras no exista, esa parte quedará sin verificar y no se debe presentar como comprobada.
- **Caché y almacenamiento.** Las políticas de Google restringen guardar contenido de reseñas. La decisión de caché debe tomarse tras leer la política vigente; no se creará almacenamiento permanente de reseñas ni tablas.
- **Rama.** El trabajo está en `main`, con cambios ajenos sin confirmar. Conviene crear una rama propia para la integración antes de empezar.
- **Qué pasa con las tres frases fijas.** El encargo no dice si las opiniones de Google reemplazan las tres frases escritas a mano o se muestran junto a ellas. Pendiente de decidir; este documento conserva las frases por si hay que restituirlas.
