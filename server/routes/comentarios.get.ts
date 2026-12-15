// Enlace corto del botón «Escribir una opinión»: /comentarios → formulario de opinión de Google (destino único en shared/utils/googleReviews.ts).
// El destino es una constante del código: nunca se construye con datos del visitante.
import { GOOGLE_WRITE_REVIEW_URL } from '#shared/utils/googleReviews'

export default defineEventHandler((event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  return sendRedirect(event, GOOGLE_WRITE_REVIEW_URL, 302)
})
