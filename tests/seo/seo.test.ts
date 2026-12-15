// @ts-nocheck -- pruebas ejecutadas con Node (node:test); fuera del alcance del typecheck de Nuxt.
// SEO: datos estructurados, páginas por ciudad (sin porcentajes ni afirmaciones sin respaldo) y redirecciones de las URL antiguas.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from '../recommendations/harness.ts'

const imp = rel => import(pathToFileURL(join(ROOT, rel)).href)
const S = await imp('shared/utils/seoSite.ts')
const C = await imp('shared/utils/seoCities.ts')
const R = await imp('shared/utils/legacyRedirects.ts')
const origin = 'https://planmed.com.co'

describe('datos estructurados', () => {
  test('portada: Organization + WebSite, sin dirección ni valoraciones', () => {
    const j = JSON.parse(S.homeStructuredData({ origin, telephone: '+573188043382', sameAs: ['https://x.test'] }))
    const types = j['@graph'].map(n => n['@type'])
    assert.deepEqual(types, ['Organization', 'WebSite'])
    const raw = JSON.stringify(j)
    assert.ok(!raw.includes('aggregateRating') && !raw.includes('"address"'))
  })
  test('el título de la portada es el valor exacto de la regla SEO obligatoria', () => {
    assert.equal(S.HOME_SEO_TITLE, 'FINANCIACIÓN DE CIRUGÍAS PLÁSTICAS - MEDELLÍN | PLANMED')
  })
  test('el JSON-LD escapa «<»', () => {
    assert.ok(!S.ldJson([{ name: '</script>' }]).includes('</script>'))
  })
  test('cada ciudad produce Service, FAQPage y BreadcrumbList válidos', () => {
    for (const c of C.CITY_PAGES) {
      const j = JSON.parse(C.cityStructuredData(c, origin))
      const types = j['@graph'].map(n => n['@type']).sort()
      assert.deepEqual(types, ['BreadcrumbList', 'FAQPage', 'Service', 'WebPage'])
    }
  })
})

describe('páginas por ciudad', () => {
  test('Medellín, Cali y Barranquilla son indexables', () => {
    assert.deepEqual(C.indexableCityPaths(), ['/financiacion-cirugia-plastica/medellin', '/financiacion-cirugia-plastica/cali', '/financiacion-cirugia-plastica/barranquilla'])
  })
  test('no se nombra ninguna clínica ni se enlaza a /clinicas-aliadas (decisión de negocio)', () => {
    const all = JSON.stringify(C.CITY_PAGES) + JSON.stringify(C.CITY_STEPS) + C.CITY_LEGAL_NOTE + readFileSync(join(ROOT, 'public/llms.txt'), 'utf8') + readFileSync(join(ROOT, 'pages/financiacion-cirugia-plastica/[ciudad].vue'), 'utf8')
    for (const t of ['Láser', 'Laser', 'Poblado', 'Pielis', 'Especialistas', 'clinicas-aliadas', 'Clínicas aliadas']) assert.ok(!all.includes(t), t)
  })
  test('ninguna ciudad afirma porcentajes de financiación ni «sin cuota inicial»', () => {
    const all = JSON.stringify(C.CITY_PAGES) + JSON.stringify(C.CITY_STEPS) + C.CITY_LEGAL_NOTE
    assert.ok(!/\d+\s?%/.test(all), 'no debe haber porcentajes')
    assert.ok(!/sin cuota inicial/i.test(all))
  })
  test('títulos y descripciones con longitud razonable', () => {
    for (const c of C.CITY_PAGES) {
      assert.ok(c.title.length <= 65, c.title)
      assert.ok(c.description.length <= 170, c.description)
    }
  })
  test('el contenido de las tres ciudades es distinto (no son copias)', () => {
    const intros = C.CITY_PAGES.map(c => c.intro.join(' '))
    assert.equal(new Set(intros).size, 3)
    const titles = C.CITY_PAGES.map(c => c.title)
    assert.equal(new Set(titles).size, 3)
  })
})

describe('redirecciones desde el WordPress anterior', () => {
  test('rutas con «/» final, mayúsculas y dobles barras', () => {
    assert.equal(R.legacyRedirectTarget('/liposuccion/'), '/procedimientos/liposuccion')
    assert.equal(R.legacyRedirectTarget('/Lipotransferencia'), '/procedimientos/lipotransferencia')
    assert.equal(R.legacyRedirectTarget('//cuidado-retiro-de-biopolimeros//'), '/recomendaciones/recomendaciones-cuidados-de-cirugias-2/cuidado-retiro-de-biopolimeros')
  })
  test('rutas actuales y desconocidas no se redirigen', () => {
    for (const p of ['/', '/financiacion', '/procedimientos/liposuccion', '/admin', '/agenda-tu-cita-de-valoracion', '/constructor']) assert.equal(R.legacyRedirectTarget(p), null, p)
  })
  test('ningún destino es la portada ni apunta a sí mismo; no hay cadenas', () => {
    for (const [from, to] of Object.entries(R.LEGACY_REDIRECTS)) {
      assert.notEqual(to, '/', from)
      assert.notEqual(to, from)
      assert.equal(R.legacyRedirectTarget(to), null, `cadena: ${from} -> ${to}`)
    }
  })
})

describe('integración en la web', () => {
  const src = rel => readFileSync(join(ROOT, rel), 'utf8')
  test('la portada ya no declara «50% hasta el 100%» y define canonical', () => {
    const idx = src('pages/index.vue')
    assert.ok(!/50\s?%/.test(idx))
    assert.ok(idx.includes("rel: 'canonical'"))
  })
  test('sitemap con fuente dinámica', () => {
    assert.ok(src('nuxt.config.ts').includes("sources: ['/api/__sitemap__/urls']"))
  })
})
