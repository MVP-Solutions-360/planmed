// Opiniones de Google Maps de Planmed (Google Places API (New), Place Details). Módulo PURO (sin imports): lo usan el servidor, el componente y las pruebas.
// Política de Google: las reseñas NO se almacenan (ni en base de datos, ni en archivos, ni en caché del servidor). Solo el Place ID es persistente.

/** Place ID de Planmed (el Place ID sí puede conservarse). Verificar con una clave real: ver documentacion/maestra/13-integracion-opiniones-google.md. */
export const GOOGLE_PLACE_ID = 'ChIJjRMbapuDRo4RYcnV8bfhocQ'
/** Enlace oficial para escribir una opinión (se publica directamente en Google Maps). */
export const GOOGLE_WRITE_REVIEW_URL = 'https://g.page/r/CWHJ1fG34aHEEAE/review'
/** Máximo de opiniones que se muestran (Google devuelve como mucho 5). */
export const GOOGLE_MAX_REVIEWS = 5
/** Field Mask mínimo: `reviews` ya incluye la atribución del autor (nombre, enlace y foto), el enlace a la reseña y el enlace para reportarla. */
export const GOOGLE_FIELD_MASK = 'id,displayName,rating,userRatingCount,reviews,googleMapsUri'

export type GoogleReviewsFailure = 'not_configured' | 'config' | 'quota' | 'not_found' | 'unavailable' | 'invalid_response'

export interface GoogleReview {
  authorName: string
  /** Perfil del autor en Google Maps (solo https de dominios de Google). */
  authorUrl: string
  /** Foto del autor (solo https de googleusercontent.com). */
  photoUrl: string
  /** 1–5 o 0 si Google no la envió. */
  rating: number
  /** Fecha relativa en español, tal como la entrega Google. */
  relativeTime: string
  text: string
  /** La reseña fue traducida por Google (el idioma del texto difiere del original). */
  translated: boolean
  /** Ver la reseña en Google Maps. */
  url: string
  /** Reportar la reseña a Google. */
  flagUrl: string
}

export interface GoogleReviewsResult {
  /** Calificación general (0 si Google no la envió). */
  rating: number
  /** Total de opiniones del establecimiento (0 si Google no lo envió). */
  total: number
  /** Ficha del establecimiento en Google Maps. */
  mapsUrl: string
  reviews: GoogleReview[]
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const GOOGLE_HOST = /(^|\.)(google\.com|google\.com\.co|goo\.gl|g\.page|maps\.app\.goo\.gl)$/i
const PHOTO_HOST = /(^|\.)googleusercontent\.com$/i

/** Acepta solo https de los dominios indicados; cualquier otra cosa (javascript:, data:, http:, otros hosts) se descarta con ''. */
export function safeGoogleUrl(raw: unknown, hosts: RegExp = GOOGLE_HOST): string {
  const s = str(raw)
  if (!s) return ''
  try {
    const u = new URL(s)
    return u.protocol === 'https:' && !u.username && !u.password && hosts.test(u.hostname) ? u.toString() : ''
  } catch { return '' }
}

const num = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : 0)

/** Convierte la respuesta de Place Details en la estructura del frontend. NO inventa datos: lo que falta queda vacío o en 0. Máximo 5 opiniones. */
export function normalizeGoogleReviews(raw: unknown): GoogleReviewsResult | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const p = raw as Record<string, any>
  const list = Array.isArray(p.reviews) ? p.reviews : []
  const reviews: GoogleReview[] = []
  for (const r of list) {
    if (reviews.length >= GOOGLE_MAX_REVIEWS) break
    if (!r || typeof r !== 'object') continue
    const text = str(r.text?.text) || str(r.originalText?.text)
    const rating = num(r.rating, 1, 5)
    const authorName = str(r.authorAttribution?.displayName)
    if (!text && !rating) continue // sin contenido útil: no se muestra una tarjeta vacía
    const lang = str(r.text?.languageCode)
    const origLang = str(r.originalText?.languageCode)
    reviews.push({
      authorName,
      authorUrl: safeGoogleUrl(r.authorAttribution?.uri),
      photoUrl: safeGoogleUrl(r.authorAttribution?.photoUri, PHOTO_HOST),
      rating,
      relativeTime: str(r.relativePublishTimeDescription),
      text,
      translated: !!lang && !!origLang && lang.toLowerCase().split('-')[0] !== origLang.toLowerCase().split('-')[0],
      url: safeGoogleUrl(r.googleMapsUri),
      flagUrl: safeGoogleUrl(r.flagContentUri)
    })
  }
  const total = typeof p.userRatingCount === 'number' && Number.isInteger(p.userRatingCount) && p.userRatingCount >= 0 ? p.userRatingCount : 0
  return { rating: num(p.rating, 1, 5), total, mapsUrl: safeGoogleUrl(p.googleMapsUri), reviews }
}

/** Clasifica un fallo HTTP de Google sin exponer el cuerpo de la respuesta. */
export function classifyGoogleFailure(status: number): GoogleReviewsFailure {
  if (status === 404) return 'not_found'
  if (status === 429) return 'quota'
  if (status === 400 || status === 401 || status === 403) return 'config' // clave inválida/restringida, API no habilitada o Place ID inválido
  return 'unavailable'
}
