// 301 desde las URL del WordPress anterior (planmed.com.co) hacia sus equivalentes. La tabla vive en shared/utils/legacyRedirects.ts.
// Solo GET/HEAD; no toca /api, /admin ni los recursos de Nuxt.
import { legacyRedirectTarget } from '#shared/utils/legacyRedirects'

export default defineEventHandler((event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return
  const { pathname, search } = getRequestURL(event)
  if (pathname.startsWith('/api/') || pathname.startsWith('/admin') || pathname.startsWith('/_nuxt/')) return
  // URL oficial de la página de financiación: con barra final. La variante sin barra se unifica con un 301 para no publicar dos URL equivalentes.
  if (pathname === '/financiacion-cirugia-plastica') return sendRedirect(event, `/financiacion-cirugia-plastica/${search}`, 301)
  const target = legacyRedirectTarget(pathname)
  if (target) return sendRedirect(event, `${target}${search}`, 301)
})
