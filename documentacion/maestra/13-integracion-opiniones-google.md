# Integración de opiniones de Google Maps en `/testimonios`

Fecha: 2026-11-30. Rama: `feat/planmed-google-reviews` (sin commits). Estado previo y cómo volver atrás: `12-estado-previo-testimonios-opiniones-google.md`.

## 1. Qué se hizo

- Se eliminó de `/testimonios` la sección «¿Qué dicen nuestros pacientes?» y sus tres frases escritas a mano (código y constante `quotes`). No se conservaron en otro lugar.
- Se agregó una única sección, «Opiniones de nuestros clientes», con opiniones reales de Google Maps leídas desde el servidor.
- Los videos, «Antes y después», la introducción, el bloque «Especialistas…», el cierre y las redes no se tocaron.

## 2. Piezas

| Pieza | Archivo |
|---|---|
| Constantes (Place ID, enlace para escribir opinión, máscara de campos), normalización y validación de enlaces | `shared/utils/googleReviews.ts` |
| Consulta a Google, errores, límite por IP | `server/utils/googleReviews.ts` |
| Endpoint `GET /api/public/google-reviews` (siempre `no-store`) | `server/api/public/google-reviews.get.ts` |
| Sección visual con todos los estados | `components/testimonials/GoogleReviews.vue` |
| Clave privada `runtimeConfig.googleMapsApiKey` | `nuxt.config.ts` (fuera de `public`) |
| Variable de entorno documentada | `.env.example` → `NUXT_GOOGLE_MAPS_API_KEY` |
| Pruebas (Google simulado) | `tests/security/google-reviews.test.ts` |

## 3. Configuración que debe hacer el administrador

1. En Google Cloud: habilitar **Places API (New)** y crear una clave de API.
2. Restringir la clave a «Places API (New)» (y a las IP del servidor si es posible).
3. Fijar una **cuota diaria** y una alerta de presupuesto en Facturación (ver §5).
4. En el servidor de Planmed definir `NUXT_GOOGLE_MAPS_API_KEY` y reiniciar. Nunca usar el prefijo `NUXT_PUBLIC_`.
5. Verificar el Place ID `ChIJjRMbapuDRo4RYcnV8bfhocQ` (§4).

Sin la clave la sección muestra «Las opiniones de Google no están disponibles por el momento» y el resto de la página funciona.

## 4. Verificación del Place ID (pendiente)

No hay clave en el entorno, por lo que el Place ID **no se ha verificado** contra Google. Con la clave, comprobar que la respuesta de
`GET https://places.googleapis.com/v1/places/ChIJjRMbapuDRo4RYcnV8bfhocQ` (cabecera `X-Goog-FieldMask: id,displayName`) devuelva `displayName` = Planmed. Si no coincide, no activar la sección. Los Place ID pueden cambiar; Google recomienda refrescarlos si dejan de resolver.

## 5. Costos (según la documentación de Google consultada el 2026-11-30)

- `reviews` pertenece al SKU **Place Details Enterprise + Atmosphere**. `rating` y `userRatingCount` pertenecen a **Enterprise**. `displayName` y `googleMapsUri` a **Pro**; `id` a **Essentials (IDs Only)**. La solicitud se factura por el SKU más alto de los campos pedidos: **Enterprise + Atmosphere**.
- Precio (USD por 1.000 solicitudes): 1.000 gratuitas al mes; hasta 100.000, $25,00; de 100.001 a 500.000, $20,00; de 500.001 a 1.000.000, $15,00.
- La página de precios avisa que habrá cambios próximos en descuentos y créditos: confirmar las cifras antes de activar.
- Ejemplos (cada visita que llega hasta la sección = 1 solicitud): 3.000 visitas/mes ≈ 2.000 facturables ≈ $50; 10.000 visitas/mes ≈ $225.
- Mitigaciones implementadas: la consulta solo ocurre cuando la sección entra en pantalla, una vez por visita, sin reintentos automáticos, y el endpoint limita 30 consultas por IP cada 10 minutos. Recomendado en Google Cloud: cuota diaria y alerta de presupuesto.

## 6. Políticas de Google tenidas en cuenta

- **Almacenamiento:** las reseñas no pueden guardarse. No hay tablas, archivos, base de datos ni caché de servidor de reseñas; solo el Place ID es persistente. Consecuencia: no hay caché que reduzca el costo; cada visita que ve la sección genera una consulta.
- **Atribución de autores:** se muestran nombre (con enlace al perfil cuando Google lo da), foto solo si es de `googleusercontent.com`, fecha relativa y enlaces «Ver reseña» (`googleMapsUri`) y «Reportar» (`flagContentUri`).
- **Contenido:** el texto se muestra sin modificar (nunca con `v-html`). Si Google lo tradujo se indica «Traducida por Google». Se avisa que se muestran hasta 5 opiniones ordenadas por relevancia según Google.
- **Atribución de Google:** se usa el texto «Google Maps» (sin traducir, `translate="no"`). Google indica que, siempre que sea posible, la atribución debe ser el **logo de Google Maps**; el texto es aceptable si no hay espacio. **Pendiente:** incorporar el logo oficial desde las directrices de marca de Google.
- **Sin datos inventados:** lo que Google no envía queda vacío; no hay opiniones de relleno ni mocks en el código de producción.

## 7. Pendientes para activar

1. Clave de API y variable de entorno (§3). 2. Verificar el Place ID (§4). 3. Logo oficial de Google Maps (§6). 4. Confirmar precios vigentes y definir cuota/presupuesto (§5). 5. Prueba real con la clave: ninguna de las pruebas actuales llamó a Google.

## 8. Codificación de caracteres (corregido el 2026-11-30)

- Síntoma: al consultar `/api/public/google-reviews` con ciertos clientes (p. ej. `Invoke-RestMethod` de Windows PowerShell 5.1) los textos salían como «atenciÃ³n», «Â¡» o emojis dañados.
- Causa: los datos eran correctos (Google entrega UTF-8, Node lo decodifica como UTF-8 y el cuerpo HTTP es UTF-8 válido), pero Nitro respondía `Content-Type: application/json` **sin `charset`**. Los clientes que asumen ISO-8859-1 cuando falta el charset malinterpretan los bytes. El navegador y Vue no se ven afectados.
- Corrección: la ruta declara `application/json; charset=utf-8` (`server/api/public/google-reviews.get.ts`). No se transforma ningún texto de Google.
- Si se consulta con PowerShell 5.1 y aún se ve mal, usar `Invoke-WebRequest` y decodificar `$r.RawContentStream` como UTF-8, o PowerShell 7+.
