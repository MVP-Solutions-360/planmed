// Enlace corto de un subtema de recomendaciones: /r/<código> → /recomendaciones/<tema>/<subtema>. Solo resuelve subtemas que Hub publica hoy
// para esta línea. El destino se construye siempre con slugs validados entregados por Hub; nunca con datos del visitante.
import { fromPublicTopics } from '#shared/utils/recommendationTree'
import { SHORT_CODE_RE, shortCode } from '#shared/utils/shortLink'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const code = String(getRouterParam(event, 'code') ?? '').toLowerCase()
  if (!SHORT_CODE_RE.test(code)) throw createError({ statusCode: 404, message: 'No encontrado' })

  const res = await wellezyPublicGet<any>(event, '/v1/web/recommendation-topics')
  assertHubOk('recommendation-topics', res, Array.isArray(res.data?.data), 'No fue posible abrir el enlace. Intenta nuevamente.')

  // fromPublicTopics ya descarta slugs inválidos y subtemas repetidos: el slug del subtema es único en todo el árbol.
  for (const topic of fromPublicTopics(res.data.data)) {
    const match = topic.subtopics.find(s => shortCode(s.slug) === code)
    if (match) return sendRedirect(event, `/recomendaciones/${topic.slug}/${match.slug}`, 302)
  }

  throw createError({ statusCode: 404, message: 'No encontrado' })
})
