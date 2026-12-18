// Enlaces cortos PROPIOS de la web: noticias (/n/<código>), procedimientos (/p/<código>), subtemas de recomendaciones (/r/<código>) y
// micrositios (/m/<slug>). Viven en el dominio de la propia web (no dependen del dominio de enlaces cortos del Hub). En noticias,
// procedimientos y recomendaciones el código se deriva del slug (mismo slug => mismo código, sin base de datos); en micrositios el enlace
// corto es el propio slug. El slug de un subtema es único en todo el árbol de recomendaciones (ver fromPublicTopics).
// Limitación: si cambia el slug de un contenido, su enlace corto anterior deja de funcionar.
// Módulo PURO (sin imports): lo usan las páginas, las rutas de redirección y las pruebas.
// No cambiar el algoritmo del código: rompería los enlaces ya compartidos.

const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
const LENGTH = 7

export const SHORT_CODE_RE = /^[a-hj-km-np-z2-9]{7}$/
/** Slug válido de Hub (minúsculas, dígitos y guiones medios). */
export const SHORT_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export type ShortLinkKind = 'n' | 'p' | 'r'

/** FNV-1a de 64 bits del slug, escrito con un alfabeto sin caracteres ambiguos. */
export function shortCode(slug: string): string {
  let h = BigInt('0xcbf29ce484222325')
  for (let i = 0; i < slug.length; i++) h = BigInt.asUintN(64, (h ^ BigInt(slug.charCodeAt(i))) * BigInt('0x100000001b3'))
  const base = BigInt(ALPHABET.length)
  let code = ''
  for (let i = 0; i < LENGTH; i++) {
    code += ALPHABET[Number(h % base)]
    h /= base
  }
  return code
}

/** Origen del sitio sin barra final; null si no es un origen http(s) válido. */
function cleanOrigin(origin: string): string | null {
  const base = String(origin ?? '').trim().replace(/\/+$/, '')
  return /^https?:\/\/[^/?#\s]+$/i.test(base) ? base : null
}

/** URL absoluta del enlace corto de una noticia (/n), un procedimiento (/p) o un subtema de recomendaciones (/r); null si falta el origen o el slug no es válido. */
export function contentShortUrl(origin: string, kind: ShortLinkKind, slug: string): string | null {
  const base = cleanOrigin(origin)
  return base && SHORT_SLUG_RE.test(slug ?? '') ? `${base}/${kind}/${shortCode(slug)}` : null
}

/** Ruta corta de un micrositio: /m/<slug>. Redirige a /prp/<slug>. */
export function micrositeShortPath(slug: string): string {
  return `/m/${slug}`
}

/** URL absoluta del enlace corto de un micrositio; null si falta el origen o el slug no es válido. */
export function micrositeShortUrl(origin: string, slug: string): string | null {
  const base = cleanOrigin(origin)
  return base && SHORT_SLUG_RE.test(slug ?? '') ? `${base}${micrositeShortPath(slug)}` : null
}

/** Ruta corta fija del botón «Escribir una opinión» de /testimonios: /comentarios. Redirige al formulario de opinión de Google (server/routes/comentarios.get.ts). */
export const REVIEW_SHORT_PATH = '/comentarios'

/** URL absoluta del enlace corto de «Escribir una opinión» (<origen>/comentarios); null si el origen no es válido. */
export function reviewShortUrl(origin: string): string | null {
  const base = cleanOrigin(origin)
  return base ? `${base}${REVIEW_SHORT_PATH}` : null
}
