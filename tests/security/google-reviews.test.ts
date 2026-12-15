// @ts-nocheck -- pruebas ejecutadas con Node (node:test); fuera del alcance del typecheck de Nuxt.
// Opiniones de Google Maps de Planmed. Se ejecuta el código REAL del servidor con Google SIMULADO: no se llama a Google ni se usa ninguna clave real.
// La clave de estas pruebas es FICTICIA. Las respuestas de Google son SIMULADAS siguiendo la estructura documentada de Place Details (New): NO son opiniones reales.
import { test, describe, before, beforeEach, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from '../recommendations/harness.ts'

const read = rel => readFileSync(join(ROOT, rel), 'utf8')
const fileUrl = rel => pathToFileURL(join(ROOT, rel)).href
const KEY = 'CLAVE-FICTICIA-SOLO-PRUEBAS-0123456789'
const PLACE_ID = 'ChIJjRMbapuDRo4RYcnV8bfhocQ'

const review = (i, extra = {}) => ({
  name: `places/${PLACE_ID}/reviews/r${i}`,
  relativePublishTimeDescription: 'hace 2 meses',
  rating: 5,
  text: { text: `Texto simulado ${i}`, languageCode: 'es' },
  originalText: { text: `Texto simulado ${i}`, languageCode: 'es' },
  authorAttribution: { displayName: `Autor simulado ${i}`, uri: 'https://www.google.com/maps/contrib/1', photoUri: 'https://lh3.googleusercontent.com/a/foto' },
  publishTime: '2026-09-01T10:00:00Z',
  flagContentUri: 'https://www.google.com/local/review/rap/report?x=1',
  googleMapsUri: 'https://www.google.com/maps/reviews/data=!x',
  ...extra
})
const place = (n = 5, extra = {}) => ({
  id: PLACE_ID, displayName: { text: 'Planmed', languageCode: 'es' }, rating: 4.8, userRatingCount: 123,
  googleMapsUri: 'https://maps.google.com/?cid=1', reviews: Array.from({ length: n }, (_, i) => review(i + 1)), ...extra
})
const ok = body => async () => ({ ok: true, status: 200, json: async () => body })
const http = status => async () => ({ ok: false, status, json: async () => ({ error: { status: 'X', message: `detalle sensible ${KEY}` } }) })

const state = { cfg: {}, calls: [], impl: null, logs: [], ip: '203.0.113.9' }
let dir, util, shared, realFetch, realError

before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'google-reviews-'))
  realFetch = globalThis.fetch
  realError = console.error
  console.error = (...a) => { state.logs.push(a.map(String).join(' ')) }
  const g = globalThis
  g.createError = o => Object.assign(new Error(o.message ?? 'error'), o)
  g.useRuntimeConfig = () => state.cfg
  g.getRequestIP = () => state.ip
  g.getRequestHeader = () => undefined
  g.fetch = (url, init) => { state.calls.push([String(url), init]); return state.impl(url, init) }
  const base = fileUrl('shared/utils')
  const fix = s => s.replace(/'#shared\/utils\/([A-Za-z]+)'/g, (_, m) => `'${base}/${m}.ts'`)
  writeFileSync(join(dir, 'googleReviews.ts'), fix(read('server/utils/googleReviews.ts')))
  util = await import(pathToFileURL(join(dir, 'googleReviews.ts')).href)
  shared = await import(fileUrl('shared/utils/googleReviews.ts'))
})
beforeEach(() => {
  state.cfg = { googleMapsApiKey: KEY, trustedProxyHops: 0 }
  state.calls = []
  state.logs = []
  state.ip = '203.0.113.9'
  state.impl = ok(place())
  util.resetGoogleReviewsGuards()
})
after(() => { globalThis.fetch = realFetch; console.error = realError; rmSync(dir, { recursive: true, force: true }) })

const run = () => util.fetchGoogleReviews({})
const failure = async () => { try { await run() } catch (e) { return e } assert.fail('debía fallar') }

describe('consulta a Google Places (New) · Place Details', () => {
  test('respuesta correcta: petición mínima (Place ID, máscara de campos, español) y resultado normalizado', async () => {
    const r = await run()
    assert.equal(state.calls.length, 1)
    const [url, init] = state.calls[0]
    assert.equal(url, `https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=es`)
    assert.equal(init.method, 'GET')
    assert.equal(init.headers['X-Goog-FieldMask'], 'id,displayName,rating,userRatingCount,reviews,googleMapsUri')
    assert.equal(init.headers['X-Goog-Api-Key'], KEY)
    assert.ok(!url.includes(KEY), 'la clave no va en la URL')
    assert.equal(r.rating, 4.8)
    assert.equal(r.total, 123)
    assert.equal(r.mapsUrl, 'https://maps.google.com/?cid=1')
    assert.equal(r.reviews.length, 5)
    assert.equal(r.reviews[0].authorName, 'Autor simulado 1')
    assert.equal(r.reviews[0].relativeTime, 'hace 2 meses')
  })
  test('el Place ID configurado es el de Planmed y el enlace para escribir opiniones es exactamente el indicado', () => {
    assert.equal(shared.GOOGLE_PLACE_ID, PLACE_ID)
    assert.equal(shared.GOOGLE_WRITE_REVIEW_URL, 'https://g.page/r/CWHJ1fG34aHEEAE/review')
  })
  test('sin clave: 503 not_configured y NO se llama a Google', async () => {
    for (const cfg of [{}, { googleMapsApiKey: '' }, { googleMapsApiKey: '   ' }]) {
      state.cfg = cfg
      const e = await failure()
      assert.equal(e.statusCode, 503)
      assert.equal(e.data.reason, 'not_configured')
    }
    assert.equal(state.calls.length, 0)
  })
  test('establecimiento no encontrado (404) → not_found', async () => { state.impl = http(404); assert.equal((await failure()).data.reason, 'not_found') })
  test('Place ID inválido (400) → config', async () => { state.impl = http(400); assert.equal((await failure()).data.reason, 'config') })
  test('API Key inválida o sin permiso (401/403) → config', async () => {
    for (const s of [401, 403]) { state.impl = http(s); assert.equal((await failure()).data.reason, 'config') }
  })
  test('cuota excedida (429) → quota', async () => { state.impl = http(429); const e = await failure(); assert.equal(e.data.reason, 'quota'); assert.equal(e.statusCode, 503) })
  test('error de Google (500) → unavailable', async () => { state.impl = http(500); assert.equal((await failure()).data.reason, 'unavailable') })
  test('error de conexión → unavailable', async () => { state.impl = async () => { throw new Error('ECONNRESET ' + KEY) }; assert.equal((await failure()).data.reason, 'unavailable') })
  test('respuesta que no es JSON o no es un objeto → invalid_response', async () => {
    state.impl = async () => ({ ok: true, status: 200, json: async () => { throw new Error('json') } })
    assert.equal((await failure()).data.reason, 'invalid_response')
    state.impl = ok([1, 2])
    assert.equal((await failure()).data.reason, 'invalid_response')
    state.impl = ok(null)
    assert.equal((await failure()).data.reason, 'invalid_response')
  })
  test('la clave no aparece en errores, respuestas ni logs (aunque Google la repita en su mensaje)', async () => {
    for (const impl of [http(400), http(403), http(429), http(500), async () => { throw new Error(KEY) }, ok(null)]) {
      state.impl = impl
      const e = await failure()
      assert.ok(!JSON.stringify({ m: e.message, d: e.data, s: e.statusMessage }).includes(KEY))
    }
    state.impl = ok(place())
    assert.ok(!JSON.stringify(await run()).includes(KEY))
    assert.ok(!state.logs.join('\n').includes(KEY), 'logs sin clave')
    assert.ok(!state.logs.join('\n').includes('googleapis.com'), 'logs sin URL de la petición')
  })
  test('límite por IP: tras 30 consultas en la ventana responde 429 sin llamar a Google; otra IP no se ve afectada', async () => {
    for (let i = 0; i < 30; i++) await run()
    assert.equal(state.calls.length, 30)
    const e = await failure()
    assert.equal(e.statusCode, 429)
    assert.equal(e.data.reason, 'rate_limited')
    assert.equal(state.calls.length, 30)
    state.ip = '203.0.113.77'
    await run()
    assert.equal(state.calls.length, 31)
  })
})

describe('normalización: nunca más de cinco, sin inventar datos', () => {
  test('con 0, 3, 5 y 8 opiniones devuelve 0, 3, 5 y 5', async () => {
    for (const [n, esperado] of [[0, 0], [3, 3], [5, 5], [8, 5]]) { state.impl = ok(place(n)); assert.equal((await run()).reviews.length, esperado, `n=${n}`) }
  })
  test('sin la lista de opiniones (clave ausente) devuelve lista vacía, sin fallar', async () => {
    const { reviews, ...sin } = place()
    state.impl = ok(sin)
    assert.deepEqual((await run()).reviews, [])
  })
  test('contenido incompleto: campos ausentes quedan vacíos o en 0; no se completa nada ni se inventa un autor', () => {
    const r = shared.normalizeGoogleReviews({ reviews: [{ text: { text: 'Solo texto' } }, { rating: 4 }, { authorAttribution: { displayName: 'Sin contenido' } }, 'basura', null] })
    assert.equal(r.rating, 0)
    assert.equal(r.total, 0)
    assert.equal(r.mapsUrl, '')
    assert.equal(r.reviews.length, 2, 'se descartan las que no tienen texto ni calificación')
    assert.deepEqual(r.reviews[0], { authorName: '', authorUrl: '', photoUrl: '', rating: 0, relativeTime: '', text: 'Solo texto', translated: false, url: '', flagUrl: '' })
    assert.equal(r.reviews[1].rating, 4)
    assert.equal(r.reviews[1].text, '')
  })
  test('valores fuera de rango o de tipo incorrecto no se aceptan', () => {
    const r = shared.normalizeGoogleReviews({ rating: 9, userRatingCount: -3, reviews: [{ rating: 7, text: { text: 'x' } }, { rating: '5', text: { text: 'y' } }] })
    assert.equal(r.rating, 0)
    assert.equal(r.total, 0)
    assert.deepEqual(r.reviews.map(x => x.rating), [0, 0])
  })
  test('enlaces: solo https de dominios de Google; la foto solo de googleusercontent.com', () => {
    const r = shared.normalizeGoogleReviews({ googleMapsUri: 'javascript:alert(1)', reviews: [review(1, {
      googleMapsUri: 'http://www.google.com/maps', flagContentUri: 'https://evil.example.com/x',
      authorAttribution: { displayName: 'A', uri: 'https://user:pw@www.google.com/x', photoUri: 'https://www.google.com/foto.png' }
    }), review(2, { authorAttribution: { displayName: 'B', uri: 'data:text/html,x', photoUri: 'https://lh3.googleusercontent.com/a' } })] })
    assert.equal(r.mapsUrl, '')
    assert.deepEqual([r.reviews[0].url, r.reviews[0].flagUrl, r.reviews[0].authorUrl, r.reviews[0].photoUrl], ['', '', '', ''])
    assert.equal(r.reviews[1].authorUrl, '')
    assert.equal(r.reviews[1].photoUrl, 'https://lh3.googleusercontent.com/a')
    assert.equal(shared.safeGoogleUrl('https://g.page/r/CWHJ1fG34aHEEAE/review'), 'https://g.page/r/CWHJ1fG34aHEEAE/review')
  })
  test('marca «traducida» solo cuando el idioma del texto difiere del original', () => {
    const r = shared.normalizeGoogleReviews({ reviews: [review(1, { text: { text: 'hola', languageCode: 'es' }, originalText: { text: 'hello', languageCode: 'en' } }), review(2)] })
    assert.deepEqual(r.reviews.map(x => x.translated), [true, false])
  })
  test('el HTML del texto no se interpreta (se conserva como texto)', () => {
    const r = shared.normalizeGoogleReviews({ reviews: [review(1, { text: { text: '<img src=x onerror=alert(1)>' } })] })
    assert.equal(r.reviews[0].text, '<img src=x onerror=alert(1)>')
    assert.equal(/v-html|innerHTML/.test(read('components/testimonials/GoogleReviews.vue')), false, 'el componente nunca usa v-html')
  })
})

describe('configuración, seguridad y página /testimonios', () => {
  test('la clave solo existe en runtimeConfig PRIVADO y .env.example la declara vacía', () => {
    const cfg = read('nuxt.config.ts')
    const priv = cfg.slice(0, cfg.indexOf('public: {'))
    const pub = cfg.slice(cfg.indexOf('public: {'))
    assert.match(priv, /googleMapsApiKey:\s*''/)
    assert.equal(/googleMapsApiKey|GOOGLE_MAPS/i.test(pub), false, 'no está en runtimeConfig.public')
    assert.match(read('.env.example'), /^NUXT_GOOGLE_MAPS_API_KEY=\s*$/m)
    assert.equal(/NUXT_PUBLIC_GOOGLE/i.test(read('.env.example') + cfg), false)
  })
  test('ningún archivo del navegador ni del código fuente contiene una clave de Google (AIza…)', () => {
    const bad = []
    const walk = d => { for (const n of readdirSync(d)) { const f = join(d, n); if (statSync(f).isDirectory()) walk(f); else if (/\.(vue|ts|js)$/.test(n) && /AIza[0-9A-Za-z_-]{20,}/.test(readFileSync(f, 'utf8'))) bad.push(f) } }
    for (const d of ['components', 'pages', 'layouts', 'composables', 'services', 'server', 'shared', 'utils', 'data']) walk(join(ROOT, d))
    assert.deepEqual(bad, [])
  })
  test('el componente y el código compartido no leen la clave; solo el servidor usa googleMapsApiKey', () => {
    for (const f of ['components/testimonials/GoogleReviews.vue', 'shared/utils/googleReviews.ts', 'pages/testimonios/index.vue']) assert.equal(/googleMapsApiKey|X-Goog-Api-Key|useRuntimeConfig/.test(read(f)), false, f)
    assert.match(read('server/utils/googleReviews.ts'), /config\.googleMapsApiKey/)
  })
  test('la ruta pública no se cachea y delega en la utilidad del servidor', () => {
    const route = read('server/api/public/google-reviews.get.ts')
    assert.match(route, /Cache-Control',\s*'no-store'/)
    assert.match(route, /fetchGoogleReviews\(event\)/)
  })
  test('no se almacenan reseñas: ni escritura a disco/base de datos ni caché en el código de la integración', () => {
    const src = ['server/utils/googleReviews.ts', 'server/api/public/google-reviews.get.ts', 'shared/utils/googleReviews.ts', 'components/testimonials/GoogleReviews.vue'].map(read).join('\n')
    assert.equal(/writeFile|useStorage|localStorage|sessionStorage|defineCachedEventHandler|defineCachedFunction|cache-control[^\n]*max-age|INSERT|\.save\(/i.test(src.replace(/Cache-Control',\s*'no-store'/g, '')), false)
  })
  test('/testimonios: la sección antigua y sus tres frases desaparecieron por completo; queda la de Google', () => {
    const page = read('pages/testimonios/index.vue')
    for (const t of ['¿Qué dicen nuestros pacientes?', 'En sus palabras', 'Planmed fue mi solución', 'Gracias a la financiación pude', 'Después de una mala experiencia, ellos', 'const quotes', 'blockquote']) assert.equal(page.includes(t), false, t)
    assert.match(page, /<TestimonialsGoogleReviews \/>/)
    assert.equal((page.match(/TestimonialsGoogleReviews/g) || []).length, 1, 'una única sección de opiniones')
  })
  test('/testimonios conserva el resto de sus secciones y su lectura SSR', () => {
    const page = read('pages/testimonios/index.vue')
    for (const t of ['<TestimonialsNav />', '<TestimonialsSocial />', '¿Por qué un testimonio vale más que mil palabras?', 'Lo que cuentan nuestros pacientes', 'Especialistas en crédito para cirugía plástica', '¿Y tú, qué historia quieres contar?', "useAsyncData('patient-section'", 'v-else-if="loaded && !error"', 'const highlights = [']) assert.ok(page.includes(t), t)
  })
  test('componente: enlaces exactos, estados, atribución a Google y sin opiniones ficticias', () => {
    const c = read('components/testimonials/GoogleReviews.vue')
    assert.match(c, /:href="REVIEW_SHORT_PATH"/)
    assert.match(c, /import \{[^}]*REVIEW_SHORT_PATH[^}]*\} from '#shared\/utils\/shortLink'/)
    assert.match(c, /Opiniones de nuestros clientes/)
    assert.match(c, /Escribir una opinión/)
    assert.match(c, /Ver en <span translate="no">Google Maps<\/span>/)
    assert.match(c, /:href="data\.mapsUrl"/, 'usa la URL oficial entregada por la API')
    for (const id of ['google-reviews-loading', 'google-reviews-list', 'google-reviews-summary', 'google-reviews-${state}']) assert.ok(c.includes(id), id)
    for (const s of ["'config'", "'error'", "'empty'"]) assert.ok(c.includes(s), s)
    assert.ok(c.includes('Google Maps'), 'atribución a Google')
    assert.ok(c.includes('Reportar') && c.includes('Ver reseña'))
    assert.equal(/Mock|mock|lorem|Autor simulado|import\.meta\.dev/.test(c), false, 'sin mocks ni textos ficticios en el componente')
    assert.match(c, /#0C2619/)
    assert.match(c, /font-serif/)
  })
  test('el componente consulta solo al entrar en pantalla y una sola vez', () => {
    const c = read('components/testimonials/GoogleReviews.vue')
    assert.match(c, /IntersectionObserver/)
    assert.match(c, /if \(started\) return/)
    assert.match(c, /retry: 0/, 'ofetch reintenta GET en 503: debe estar desactivado para no duplicar consultas a Google')
  })
})

// ── Codificación UTF-8: tildes, eñes, «¡» «¿» y emojis de punta a punta ───────────────────────────────────────────────────────────────────────────
// Cadena real: bytes UTF-8 de Google (Response real) → server/utils/googleReviews.ts → ruta real de server/api (h3 real) → bytes HTTP.
// Causa raíz del defecto reportado: la respuesta JSON de Nitro declaraba `application/json` SIN charset; los clientes que asumen ISO-8859-1
// cuando falta (p. ej. Windows PowerShell 5.1) muestran «atenciÃ³n». Los datos y su decodificación eran correctos.
import nodeHttp from 'node:http'
import { createApp, toNodeListener, defineEventHandler as h3Define, setHeader as h3SetHeader } from 'h3'

const TEXTOS = [
  'Excelente atención y financiación. ¡Muchas gracias! ¿Cómo están? Ñandú, pingüino, Ángel, ÁÉÍÓÚ áéíóúü',
  'Gracias ELIANA QUIROZ🥰🙏 por todo 💰😊 — "comillas" y ‘simples’… ✔',
  'Texto que ya parece corrupto pero es legítimo: Ã³ Â¡ ð\u009f\u0098\u008a (no debe "repararse")',
  'Forma descompuesta: café y ñ (no debe normalizarse a NFC)'
]
const placeUtf8 = () => place(0, { reviews: TEXTOS.map((t, i) => review(i + 1, {
  text: { text: t, languageCode: 'es' }, originalText: { text: t, languageCode: 'es' },
  authorAttribution: { displayName: ['José Ángel Núñez', 'María Peña 🌸', 'Sebastián Ñ.', 'Zoë'][i], uri: 'https://www.google.com/maps/contrib/1', photoUri: '' }
})) })
/** Respuesta REAL de fetch con los bytes UTF-8 tal cual (sin pasar por `json: async`), con el Content-Type que se indique. */
const googleBytes = (body, contentType) => async () => new Response(Buffer.from(JSON.stringify(body), 'utf8'), { status: 200, headers: contentType === null ? {} : { 'content-type': contentType } })
const cp = s => [...s].map(c => c.codePointAt(0).toString(16)).join(' ')

describe('codificación UTF-8 de las opiniones', () => {
  test('la utilidad conserva cada carácter exactamente, con cualquier Content-Type que declare Google (con charset, sin charset o con uno erróneo)', async () => {
    for (const ct of ['application/json; charset=UTF-8', 'application/json', 'application/json; charset=iso-8859-1', null]) {
      state.impl = googleBytes(placeUtf8(), ct)
      util.resetGoogleReviewsGuards()
      const r = await run()
      assert.deepEqual(r.reviews.map(x => x.text), TEXTOS, `Content-Type de Google: ${ct}`)
      assert.deepEqual(r.reviews.map(x => x.authorName), ['José Ángel Núñez', 'María Peña 🌸', 'Sebastián Ñ.', 'Zoë'])
    }
  })
  test('lo que ya está bien codificado no se transforma dos veces: ni se «repara» un texto con «Ã³», ni se normaliza Unicode', async () => {
    state.impl = googleBytes(placeUtf8(), 'application/json; charset=UTF-8')
    const r = await run()
    assert.equal(cp(r.reviews[2].text), cp(TEXTOS[2]))
    assert.equal(cp(r.reviews[3].text), cp(TEXTOS[3]))
    const n = shared.normalizeGoogleReviews(placeUtf8())
    assert.deepEqual(n.reviews.map(x => cp(x.text)), TEXTOS.map(cp))
    assert.equal(/Buffer\.from\([^)]*latin1|iconv|decodeURIComponent\(escape|\.normalize\(|binary/.test(read('server/utils/googleReviews.ts') + read('shared/utils/googleReviews.ts')), false, 'sin conversiones de codificación en el código')
  })

  describe('respuesta HTTP real (h3)', () => {
    let server, port
    before(async () => {
      const g = globalThis
      g.defineEventHandler = h3Define
      g.setHeader = h3SetHeader
      g.fetchGoogleReviews = e => util.fetchGoogleReviews(e)
      writeFileSync(join(dir, 'route.ts'), read('server/api/public/google-reviews.get.ts'))
      const route = (await import(pathToFileURL(join(dir, 'route.ts')).href)).default
      server = nodeHttp.createServer(toNodeListener(createApp().use('/api/public/google-reviews', route)))
      await new Promise(r => server.listen(0, '127.0.0.1', r))
      port = server.address().port
    })
    after(() => server?.close())
    const get = () => new Promise((resolve, reject) => {
      nodeHttp.get({ host: '127.0.0.1', port, path: '/api/public/google-reviews' }, (res) => {
        const chunks = []
        res.on('data', c => chunks.push(c)).on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }))
      }).on('error', reject)
    })
    beforeEach(() => { state.impl = googleBytes(placeUtf8(), 'application/json'); util.resetGoogleReviewsGuards() })

    test('declara UTF-8 explícitamente y no se cachea', async () => {
      const res = await get()
      assert.equal(res.status, 200)
      assert.match(res.headers['content-type'], /^application\/json;\s*charset=utf-8$/i)
      assert.equal(res.headers['cache-control'], 'no-store')
    })
    test('los bytes son UTF-8 de una sola codificación y el JSON decodificado coincide carácter por carácter', async () => {
      const { body } = await get()
      const j = JSON.parse(body.toString('utf8'))
      assert.deepEqual(j.reviews.map(x => x.text), TEXTOS)
      assert.deepEqual(j.reviews.map(x => x.authorName), ['José Ángel Núñez', 'María Peña 🌸', 'Sebastián Ñ.', 'Zoë'])
      assert.ok(body.includes(Buffer.from('atención', 'utf8')), 'ó = C3 B3')
      assert.ok(body.includes(Buffer.from('¡', 'utf8')) && body.includes(Buffer.from('🥰', 'utf8')))
      const dobles = Buffer.from(Buffer.from('ó', 'utf8').toString('latin1'), 'utf8') // C3 83 C2 B3: lo que produciría una doble codificación
      assert.equal(body.slice(0, body.indexOf(Buffer.from('Ã³', 'utf8'))).includes(dobles), false, 'ningún texto correcto aparece codificado dos veces')
      assert.equal(body.toString('utf8').includes('�'), false, 'sin caracteres de reemplazo')
    })
    test('un cliente que respeta el charset declarado lee el texto correcto; sin charset habría leído mojibake (la causa del defecto)', async () => {
      const { headers, body } = await get()
      const charset = /charset=([^;]+)/i.exec(headers['content-type'])?.[1]?.trim().toLowerCase()
      assert.equal(charset, 'utf-8')
      assert.ok(new TextDecoder(charset).decode(body).includes('excelente atención'.replace('excelente', 'Excelente')))
      // Un cliente que ASUME ISO-8859-1 (lo que hace PowerShell 5.1 sin charset) ve exactamente los síntomas reportados:
      const comoLatin1 = body.toString('latin1')
      assert.ok(comoLatin1.includes('atenciÃ³n') && comoLatin1.includes('financiaciÃ³n') && comoLatin1.includes('Â¡Muchas gracias!'))
    })
    test('la ruta no altera el cuerpo: el JSON entregado es idéntico al que construye la utilidad', async () => {
      const { body } = await get()
      util.resetGoogleReviewsGuards()
      assert.equal(body.toString('utf8'), JSON.stringify(await run()))
    })
  })
})

describe('atribución de Google Maps (política de Places API)', () => {
  test('el texto «Google Maps» no se traduce, conserva mayúsculas y minúsculas y usa el color permitido (#5E5E5E, ≥ 12 px)', () => {
    const c = read('components/testimonials/GoogleReviews.vue')
    const all = [...c.matchAll(/<span translate="no"([^>]*)>Google Maps<\/span>/g)].map(m => m[1].trim())
    const botones = all.filter(a => a === '')
    const atribucion = all.filter(a => a !== '')
    assert.equal(botones.length, 2, 'los dos botones «Ver en Google Maps» (arriba y abajo) son enlaces, no atribución')
    assert.equal(atribucion.length, 4, 'atribución: cabecera, resumen, pie de cada tarjeta y nota')
    for (const attrs of atribucion) assert.match(attrs, /text-\[#5E5E5E\]/, 'color de texto permitido por Google')
    // La cabecera se pone en mayúsculas por CSS: la atribución lo neutraliza y no baja de 12 px.
    assert.ok(atribucion.some(a => /normal-case/.test(a) && /text-xs/.test(a)))
  })
})

describe('enlace corto /comentarios y botón «Copiar enlace»', () => {
  const c = () => read('components/testimonials/GoogleReviews.vue')
  test('la ruta corta es /comentarios, igual que en Crediestética, y el destino está en un solo lugar', async () => {
    const S = await import(fileUrl('shared/utils/shortLink.ts'))
    assert.equal(S.REVIEW_SHORT_PATH, '/comentarios')
    const route = read('server/routes/comentarios.get.ts')
    assert.ok(route.includes('GOOGLE_WRITE_REVIEW_URL') && route.includes("'#shared/utils/googleReviews'"))
  })
  test('/comentarios responde 302 al enlace oficial de Planmed, sin caché', async () => {
    const g = globalThis
    const headers = {}
    g.defineEventHandler = fn => fn
    g.setHeader = (_e, k, v) => { headers[k] = v }
    g.sendRedirect = (_e, to, code) => ({ to, code })
    const handler = (await import(fileUrl('server/routes/comentarios.get.ts'))).default
    assert.deepEqual(handler({}), { to: 'https://g.page/r/CWHJ1fG34aHEEAE/review', code: 302 })
    assert.equal(headers['Cache-Control'], 'no-store')
  })
  test('los dos botones «Escribir una opinión» usan el enlace corto, en pestaña nueva y con atributos de seguridad', () => {
    for (const id of ['google-write-review-top', 'google-write-review']) {
      const tag = c().match(new RegExp(`<a :href="REVIEW_SHORT_PATH"[^>]*data-testid="${id}"[^>]*>`))
      assert.ok(tag, id)
      assert.match(tag[0], /target="_blank"/); assert.match(tag[0], /rel="noopener noreferrer"/)
    }
  })
  test('«Copiar enlace» copia <sitio>/comentarios (nunca el destino externo), con aviso accesible y respaldo clásico', async () => {
    const S = await import(fileUrl('shared/utils/shortLink.ts'))
    assert.equal(S.reviewShortUrl('https://planmed.com.co/'), 'https://planmed.com.co/comentarios')
    assert.equal(S.reviewShortUrl('https://planmed.com.co'), 'https://planmed.com.co/comentarios')
    assert.equal(S.reviewShortUrl(''), null)
    const src = c()
    assert.match(src, /data-testid="google-copy-review-link"/)
    assert.match(src, /reviewShortUrl\(window\.location\.origin\)/)
    assert.match(src, /navigator\.clipboard\.writeText\(url\)/)
    assert.match(src, /document\.execCommand\('copy'\)/)
    assert.match(src, /role="status" aria-live="polite" data-testid="google-copy-status"/)
    assert.ok(!/clipboard\.writeText\(GOOGLE_WRITE_REVIEW_URL/.test(src), 'no copia el destino externo')
    assert.match(src, /Copiar enlace/)
  })
})
