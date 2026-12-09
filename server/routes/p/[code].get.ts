// Enlace corto de un procedimiento: /p/<código> → /procedimientos/<slug>. Solo resuelve procedimientos que Hub publica hoy para esta línea.
// El destino se construye siempre con un slug validado entregado por Hub; nunca con datos del visitante.
import { SHORT_CODE_RE, SHORT_SLUG_RE, shortCode } from '#shared/utils/shortLink'

const MAX_PAGES = 20

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const code = String(getRouterParam(event, 'code') ?? '').toLowerCase()
  if (!SHORT_CODE_RE.test(code)) throw createError({ statusCode: 404, message: 'No encontrado' })

  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await wellezyPublicGet<any>(event, `/v1/web/cirugias?page=${page}`)
    assertHubOk('procedures', res, Array.isArray(res.data?.data), 'No fue posible abrir el enlace. Intenta nuevamente.')

    const match = res.data.data.find((p: any) => typeof p?.slug === 'string' && SHORT_SLUG_RE.test(p.slug) && shortCode(p.slug) === code)
    if (match) return sendRedirect(event, `/procedimientos/${match.slug}`, 302)

    if (!res.data.data.length || page >= Number(res.data?.meta?.last_page ?? 1)) break
  }

  throw createError({ statusCode: 404, message: 'No encontrado' })
})
