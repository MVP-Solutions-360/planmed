// GET /api/public/google-reviews: opiniones de Google Maps de Planmed (máximo 5), consultadas a Google desde el servidor. Ver server/utils/googleReviews.ts.
// Sin caché ni almacenamiento (política de Google); el fallo de Google responde 503 con `data.reason` y no afecta al resto de la página.
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  // Los textos de Google traen tildes, eñes, «¡» y emojis. Nitro responde `application/json` SIN charset y algunos clientes (p. ej. Windows PowerShell 5.1)
  // asumen ISO-8859-1 cuando falta: los bytes UTF-8 correctos se ven como «atenciÃ³n». Se declara explícitamente; el cuerpo no se transforma.
  setHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  return fetchGoogleReviews(event)
})
