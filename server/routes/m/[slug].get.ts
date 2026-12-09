// Enlace corto de un micrositio: /m/<slug> → /prp/<slug>. El slug es el propio enlace corto, así que no se consulta a Hub:
// /prp/<slug> responde 404 si el micrositio no existe o no está activo. El destino solo se construye con un slug validado.
import { SHORT_SLUG_RE } from '#shared/utils/shortLink'

export default defineEventHandler((event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const slug = String(getRouterParam(event, 'slug') ?? '')
  if (!slug || slug.length > 255 || !SHORT_SLUG_RE.test(slug)) throw createError({ statusCode: 404, message: 'No encontrado' })

  return sendRedirect(event, `/prp/${slug}`, 302)
})
