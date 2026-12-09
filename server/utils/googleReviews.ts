import type { H3Event } from 'h3'
import { resolveClientIp } from '#shared/utils/clientIp'
import {
  GOOGLE_FIELD_MASK, GOOGLE_PLACE_ID, classifyGoogleFailure, normalizeGoogleReviews,
  type GoogleReviewsFailure, type GoogleReviewsResult
} from '#shared/utils/googleReviews'

// Opiniones de Google Maps (Places API (New) · Place Details). Solo servidor.
//  · La clave (NUXT_GOOGLE_MAPS_API_KEY → runtimeConfig.googleMapsApiKey) NUNCA sale del servidor: ni a la respuesta, ni a los logs, ni al navegador.
//  · SIN caché ni almacenamiento: las políticas de Google prohíben guardar reseñas. Cada llamada consulta a Google. Para acotar el costo (SKU Enterprise +
//    Atmosphere) la web consulta solo cuando la sección entra en pantalla y este endpoint limita las peticiones por IP (en memoria, no se comparte entre instancias).
//  · Sin reintentos y con tiempo máximo: un fallo de Google nunca bloquea el resto de la página.
//  · Solo se registra el motivo y el estado HTTP, nunca la URL de la petición, cabeceras ni el cuerpo de Google.

const TAG = 'google-reviews'
const TIMEOUT_MS = 6000
const RATE = { max: 30, windowMs: 10 * 60_000 }
const hits = new Map<string, number[]>()

/** Solo pruebas: vacía el límite en memoria. */
export function resetGoogleReviewsGuards() { hits.clear() }

function fail(statusCode: number, reason: GoogleReviewsFailure | 'rate_limited', message: string): never {
  throw createError({ statusCode, message, data: { reason } })
}

function rateLimited(key: string, now: number): boolean {
  const recent = (hits.get(key) ?? []).filter(t => now - t < RATE.windowMs)
  if (recent.length >= RATE.max) { hits.set(key, recent); return true }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every(t => now - t >= RATE.windowMs)) hits.delete(k)
  return false
}

export async function fetchGoogleReviews(event: H3Event): Promise<GoogleReviewsResult> {
  const config = useRuntimeConfig(event) as Record<string, any>
  const key = typeof config.googleMapsApiKey === 'string' ? config.googleMapsApiKey.trim() : ''
  if (!key) fail(503, 'not_configured', 'Las opiniones no están disponibles por el momento.')

  const ip = resolveClientIp(getRequestIP(event), getRequestHeader(event, 'x-forwarded-for'), Number(config.trustedProxyHops) || 0)
  if (rateLimited(ip || 'unknown', Date.now())) fail(429, 'rate_limited', 'Demasiadas solicitudes. Intenta nuevamente en unos minutos.')

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  let res: Response
  try {
    // languageCode=es: texto y fecha relativa en español cuando Google los tiene en ese idioma.
    res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(GOOGLE_PLACE_ID)}?languageCode=es`, {
      method: 'GET',
      headers: { Accept: 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': GOOGLE_FIELD_MASK },
      signal: controller.signal
    })
  } catch {
    console.error(`[${TAG}] sin respuesta de Google (${controller.signal.aborted ? 'timeout' : 'conexión'}).`)
    fail(503, 'unavailable', 'No fue posible cargar las opiniones. Intenta nuevamente.')
  } finally {
    clearTimeout(timer)
  }

  if (!res.ok) {
    const reason = classifyGoogleFailure(res.status)
    console.error(`[${TAG}] Google respondió ${res.status} (${reason}).`)
    fail(503, reason, 'No fue posible cargar las opiniones. Intenta nuevamente.')
  }

  let body: unknown
  try { body = await res.json() } catch { body = null }
  const result = normalizeGoogleReviews(body)
  if (!result) {
    console.error(`[${TAG}] respuesta de Google con formato inesperado.`)
    fail(503, 'invalid_response', 'No fue posible cargar las opiniones. Intenta nuevamente.')
  }
  return result
}
