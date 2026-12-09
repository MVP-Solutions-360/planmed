// Enlace corto de una noticia: /n/<código> → /noticias/<slug>. Solo resuelve noticias que Hub publica hoy para esta línea.
// El destino se construye siempre con un slug validado entregado por Hub; nunca con datos del visitante.
import { SHORT_CODE_RE, SHORT_SLUG_RE, shortCode } from '#shared/utils/shortLink'

const MAX_PAGES = 20

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const code = String(getRouterParam(event, 'code') ?? '').toLowerCase()
  if (!SHORT_CODE_RE.test(code)) throw createError({ statusCode: 404, message: 'No encontrado' })

  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await wellezyPublicGet<any>(event, `/v1/web/posts?per_page=50&page=${page}`)
    assertHubOk('news', res, Array.isArray(res.data?.data), 'No fue posible abrir el enlace. Intenta nuevamente.')

    const match = res.data.data.find((p: any) => typeof p?.slug === 'string' && SHORT_SLUG_RE.test(p.slug) && shortCode(p.slug) === code)
    if (match) return sendRedirect(event, `/noticias/${match.slug}`, 302)

    const lastPage = Number(res.data?.meta?.last_page ?? res.data?.last_page ?? 1)
    if (!res.data.data.length || page >= lastPage) break
  }

  throw createError({ statusCode: 404, message: 'No encontrado' })
})
