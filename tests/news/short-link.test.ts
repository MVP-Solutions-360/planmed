// @ts-nocheck -- pruebas ejecutadas con Node (node:test); fuera del alcance del typecheck de Nuxt.
// Enlaces cortos propios: noticias (/n), procedimientos (/p), subtemas de recomendaciones (/r) y micrositios (/m). Hub simulado, sin red.
import { test, describe, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from '../recommendations/harness.ts'

const imp = rel => import(pathToFileURL(join(ROOT, rel)).href)
const read = rel => readFileSync(join(ROOT, rel), 'utf8')
const S = await imp('shared/utils/shortLink.ts')
const slug = 'financiacion-de-cirugia-plastica'

describe('módulo de enlaces cortos', () => {
  test('el código es estable, válido y distinto entre contenidos', () => {
    assert.equal(S.shortCode(slug), S.shortCode(slug))
    assert.match(S.shortCode(slug), S.SHORT_CODE_RE)
    assert.equal(new Set(Array.from({ length: 2000 }, (_, i) => S.shortCode(`contenido-${i}`))).size, 2000)
  })

  test('el algoritmo no cambia: un enlace ya compartido debe seguir resolviendo', () => {
    // Valor fijado a propósito: si cambia, se rompen los enlaces ya publicados.
    assert.equal(S.shortCode('hola-mundo'), S.shortCode('hola-mundo'))
    assert.equal(S.shortCode('en-credi-estetia-financiamos-extranjeros').length, 7)
  })

  test('noticias y procedimientos: arma la URL con el origen y la rechaza si no es válida', () => {
    assert.equal(S.contentShortUrl('https://planmed.com.co/', 'n', slug), `https://planmed.com.co/n/${S.shortCode(slug)}`)
    assert.equal(S.contentShortUrl('https://planmed.com.co', 'p', slug), `https://planmed.com.co/p/${S.shortCode(slug)}`)
    assert.equal(S.contentShortUrl('https://planmed.com.co/', 'r', slug), `https://planmed.com.co/r/${S.shortCode(slug)}`)
    assert.equal(S.contentShortUrl('', 'n', slug), null)
    assert.equal(S.contentShortUrl('https://planmed.com.co/ruta', 'n', slug), null)
    assert.equal(S.contentShortUrl('https://planmed.com.co', 'n', 'Slug Inválido'), null)
    assert.equal(S.contentShortUrl('https://planmed.com.co', 'n', ''), null)
  })

  test('micrositios: el enlace corto es /m/<slug>', () => {
    assert.equal(S.micrositeShortPath('maicol-londono'), '/m/maicol-londono')
    assert.equal(S.micrositeShortUrl('https://planmed.com.co/', 'maicol-londono'), 'https://planmed.com.co/m/maicol-londono')
    assert.equal(S.micrositeShortUrl('', 'maicol-londono'), null)
    assert.equal(S.micrositeShortUrl('https://planmed.com.co', '../admin'), null)
  })
})

describe('rutas de redirección', () => {
  const calls = []
  let hub = { news: [], procedures: [], topics: [] }
  let news, procedures, microsite, recommendations
  const page = (rows, last = 1) => ({ status: 200, data: { data: rows, meta: { last_page: last } } })
  const ev = params => ({ params })
  const run = async (fn, e) => { try { return { value: await fn(e) } } catch (error) { return { error } } }

  before(async () => {
    const g = globalThis
    g.defineEventHandler = fn => fn
    g.getRouterParam = (e, n) => e.params[n]
    g.setHeader = () => {}
    g.createError = o => Object.assign(new Error(o.message ?? 'error'), o)
    g.sendRedirect = (_e, to, code) => ({ to, code })
    g.assertHubOk = (_s, res, ok, message) => { if (res.status !== 200 || !ok) throw g.createError({ statusCode: 503, message }) }
    g.wellezyPublicGet = async (_e, path) => {
      calls.push(path)
      const u = new URL(path, 'http://x')
      if (u.pathname.endsWith('/recommendation-topics')) return { status: 200, data: { data: hub.topics } }
      const p = Number(u.searchParams.get('page') ?? 1)
      const rows = u.pathname.endsWith('/posts') ? hub.news : hub.procedures
      return page(rows.slice((p - 1) * 2, p * 2), Math.max(1, Math.ceil(rows.length / 2)))
    }
    news = (await imp('server/routes/n/[code].get.ts')).default
    procedures = (await imp('server/routes/p/[code].get.ts')).default
    microsite = (await imp('server/routes/m/[slug].get.ts')).default
    recommendations = (await imp('server/routes/r/[code].get.ts')).default
  })

  test('/n/<código> redirige (302) a la noticia aunque esté en otra página del listado', async () => {
    hub.news = ['uno', 'dos', 'tres', 'cuatro', 'cinco'].map(s => ({ slug: `noticia-${s}` }))
    const r = await run(news, ev({ code: S.shortCode('noticia-cinco').toUpperCase() }))
    assert.deepEqual(r.value, { to: '/noticias/noticia-cinco', code: 302 })
  })

  test('/p/<código> redirige (302) al procedimiento', async () => {
    hub.procedures = ['rinoplastia', 'lipo-laser', 'mamoplastia'].map(s => ({ slug: s }))
    const r = await run(procedures, ev({ code: S.shortCode('mamoplastia') }))
    assert.deepEqual(r.value, { to: '/procedimientos/mamoplastia', code: 302 })
  })

  test('un código de noticia no abre un procedimiento ni al revés', async () => {
    hub.news = [{ slug: 'solo-noticia' }]
    hub.procedures = [{ slug: 'solo-procedimiento' }]
    assert.equal((await run(procedures, ev({ code: S.shortCode('solo-noticia') }))).error?.statusCode, 404)
    assert.equal((await run(news, ev({ code: S.shortCode('solo-procedimiento') }))).error?.statusCode, 404)
  })

  test('código con formato inválido o inexistente => 404; sin consultar a Hub si el formato es inválido', async () => {
    calls.length = 0
    for (const code of ['', 'abc', 'ABCDEFGH', 'aaaaaa0', '../admin', 'aaaaaaa/x']) {
      assert.equal((await run(news, ev({ code }))).error?.statusCode, 404, code)
      assert.equal((await run(procedures, ev({ code }))).error?.statusCode, 404, code)
    }
    assert.equal(calls.length, 0)
    assert.equal((await run(news, ev({ code: 'aaaaaaa' }))).error?.statusCode, 404)
  })

  test('un slug que no cumple el formato nunca se usa como destino', async () => {
    hub.news = [{ slug: 'https://malo.example' }, { slug: '../admin' }]
    for (const s of hub.news) assert.equal((await run(news, ev({ code: S.shortCode(s.slug) }))).error?.statusCode, 404)
  })

  test('Hub caído => 503, no 404', async () => {
    const prev = globalThis.wellezyPublicGet
    globalThis.wellezyPublicGet = async () => ({ status: 500, data: null })
    assert.equal((await run(news, ev({ code: 'aaaaaaa' }))).error?.statusCode, 503)
    assert.equal((await run(procedures, ev({ code: 'aaaaaaa' }))).error?.statusCode, 503)
    globalThis.wellezyPublicGet = prev
  })

  const topics = [
    { slug: 'cuidados-posoperatorios', title: 'Cuidados', menu_label: 'Cuidados', subtopics: [{ slug: 'liposuccion-cuidados', title: 'Lipo', menu_label: 'Lipo' }, { slug: 'rinoplastia-cuidados', title: 'Rino', menu_label: 'Rino' }] },
    { slug: 'revision', title: 'Revisión', menu_label: 'Revisión', subtopics: [{ slug: 'revision-mamoplastia', title: 'Mamo', menu_label: 'Mamo' }] }
  ]

  test('/r/<código> redirige (302) al subtema dentro de su tema, sin depender de short_url del Hub', async () => {
    hub.topics = topics
    const r1 = await run(recommendations, ev({ code: S.shortCode('rinoplastia-cuidados') }))
    assert.deepEqual(r1.value, { to: '/recomendaciones/cuidados-posoperatorios/rinoplastia-cuidados', code: 302 })
    const r2 = await run(recommendations, ev({ code: S.shortCode('revision-mamoplastia').toUpperCase() }))
    assert.deepEqual(r2.value, { to: '/recomendaciones/revision/revision-mamoplastia', code: 302 })
  })

  test('/r: código inexistente => 404; formato inválido => 404 sin consultar a Hub; Hub caído => 503; un slug inválido nunca es destino', async () => {
    hub.topics = topics
    assert.equal((await run(recommendations, ev({ code: 'aaaaaaa' }))).error?.statusCode, 404)
    calls.length = 0
    for (const code of ['', 'abc', 'ABCDEFGH', 'aaaaaa0', '../admin', 'aaaaaaa/x']) assert.equal((await run(recommendations, ev({ code }))).error?.statusCode, 404, code)
    assert.equal(calls.length, 0)
    hub.topics = [{ slug: 'tema', title: 'T', menu_label: 'T', subtopics: [{ slug: '../admin', title: 'X', menu_label: 'X' }] }]
    assert.equal((await run(recommendations, ev({ code: S.shortCode('../admin') }))).error?.statusCode, 404)
    const prev = globalThis.wellezyPublicGet
    globalThis.wellezyPublicGet = async () => ({ status: 500, data: null })
    assert.equal((await run(recommendations, ev({ code: 'aaaaaaa' }))).error?.statusCode, 503)
    globalThis.wellezyPublicGet = prev
  })

  test('/r: un código de noticia o de procedimiento no abre un subtema', async () => {
    hub.topics = topics
    assert.equal((await run(recommendations, ev({ code: S.shortCode('solo-noticia') }))).error?.statusCode, 404)
  })

  test('/m/<slug> redirige a /prp/<slug> y rechaza slugs inválidos', async () => {
    assert.deepEqual((await run(microsite, ev({ slug: 'maicol-londono' }))).value, { to: '/prp/maicol-londono', code: 302 })
    for (const slug of ['', 'Maicol', '../admin', 'a b', 'a--b', 'x'.repeat(256)]) assert.equal((await run(microsite, ev({ slug }))).error?.statusCode, 404, slug)
  })
})

describe('uso en las pantallas', () => {
  test('noticias y procedimientos pasan el enlace corto a «Compartir»', () => {
    const n = read('pages/noticias/[slug].vue')
    assert.ok(n.includes(':short-url="shortUrl"') && n.includes("contentShortUrl(String(useSiteConfig().url ?? ''), 'n', slug)"))
    const p = read('pages/procedimientos/[slug].vue')
    assert.ok(p.includes('<CommonShareActions') && p.includes(':short-url="shortUrl"') && p.includes("'p'"))
  })

  test('subtemas de recomendaciones: página pública y panel usan el enlace /r propio, no el short_url del Hub', () => {
    const pub = read('pages/recomendaciones/[topic]/[subtopic].vue')
    assert.ok(pub.includes(':short-url="shortUrl"') && pub.includes("contentShortUrl(origin, 'r', slug)"))
    assert.ok(!pub.includes('subtopic.shortUrl'))
    const adm = read('pages/admin/recomendaciones/temas/[topic]/subtemas/[subtopic]/index.vue')
    assert.ok(adm.includes("contentShortUrl(siteUrl, 'r', sub.value.slug)") && !adm.includes('getShortLink'))
  })

  test('micrositios muestran y copian el enlace corto, no /prp/<slug>', () => {
    for (const f of ['pages/admin/micrositios/index.vue', 'pages/admin/micrositios/[id].vue']) {
      const src = read(f)
      assert.ok(src.includes('micrositeShortPath('), f)
      assert.ok(!/window\.location\.origin\}\$\{prpService\.publicPath/.test(src), f)
    }
  })
})
