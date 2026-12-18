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
    assert.equal(S.HOME_SEO_TITLE, 'FINANCIACIÓN DE CIRUGÍA PLÁSTICA | PLANMED')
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
    assert.ok(!/\d+\s?%/.test(all.replace(/c[ée]dula de ciudadan[ií]a al 150 %/g, '')), 'no debe haber porcentajes (salvo la cédula al 150 %)')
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
    for (const p of ['/', '/financiacion-cirugia-plastica', '/procedimientos/liposuccion', '/admin', '/agenda-tu-cita-de-valoracion', '/constructor']) assert.equal(R.legacyRedirectTarget(p), null, p)
  })
  test('/financiacion redirige (301, conservando la consulta) a /financiacion-cirugia-plastica; la URL nueva no se redirige', () => {
    assert.equal(R.legacyRedirectTarget('/financiacion'), '/financiacion-cirugia-plastica/')
    assert.equal(R.legacyRedirectTarget('/Financiacion/'), '/financiacion-cirugia-plastica/')
    assert.equal(R.legacyRedirectTarget('/financiacion/paso-a-paso-de-como-solicitar-el-credito-para-la-financiacion'), '/financiacion-cirugia-plastica/')
    assert.equal(R.legacyRedirectTarget('/financiacion-cirugia-plastica'), null)
    assert.equal(R.legacyRedirectTarget('/financiacion-cirugia-plastica/'), null, 'sin bucle: el destino no se redirige a sí mismo')
    assert.ok(/search/.test(readFileSync(join(ROOT, 'server/middleware/legacy-redirects.ts'), 'utf8')))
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
  test('la portada no declara «50% hasta el 100%» y define canonical vía usePublicSeo', () => {
    const idx = src('pages/index.vue')
    assert.ok(!/50\s?%/.test(idx))
    assert.ok(idx.includes('usePublicSeo('))
    assert.ok(/canonical/.test(src('composables/usePublicSeo.ts')))
  })
  test('sitemap con fuente dinámica', () => {
    assert.ok(src('nuxt.config.ts').includes("sources: ['/api/__sitemap__/urls']"))
  })

  test('el límite máximo comunicado es 100%: ningún texto público conserva el 80% anterior ni el rango «desde 50%»', () => {
    for (const f of ['components/layout/Footer.vue', 'pages/index.vue', 'shared/utils/seoSite.ts', 'shared/utils/financingSeo.ts', 'shared/utils/seoCities.ts', 'public/llms.txt']) {
      assert.ok(!/(50|80)\s?%/.test(src(f)), `${f} contiene 50% u 80%`)
    }
    assert.ok(/hasta el 100%/.test(src('components/layout/Footer.vue')))
    assert.ok(/hasta el 100%/.test(S.HOME_SEO_DESCRIPTION))
  })
  test('la descripción de la portada no se limita a Medellín y es de longitud razonable', () => {
    assert.ok(/Colombia/.test(S.HOME_SEO_DESCRIPTION))
    assert.ok(S.HOME_SEO_DESCRIPTION.length <= 170, String(S.HOME_SEO_DESCRIPTION.length))
  })
  test('las tres ciudades tienen enlaces internos desde el pie, la portada y /financiacion-cirugia-plastica', () => {
    assert.ok(/cityPath\(c\.slug\)/.test(src('components/layout/Footer.vue')))
    assert.ok(src('pages/index.vue').includes('<SeoCitiesBlock'))
    assert.ok(src('pages/financiacion-cirugia-plastica/index.vue').includes('<SeoCitiesBlock'))
    assert.ok(/CITY_PAGES\.filter\(c => c\.indexable\)/.test(src('components/seo/CitiesBlock.vue')))
    assert.ok(src('pages/financiacion-cirugia-plastica/[ciudad].vue').includes('to="/financiacion-cirugia-plastica/"'))
  })
  test('el bloque de ciudades no nombra clínicas ni enlaza a /clinicas-aliadas', () => {
    const b = src('components/seo/CitiesBlock.vue')
    assert.ok(!/clinicas-aliadas/.test(b))
    assert.ok(!/clínica laser|clinicalaser/i.test(b))
  })
  test('el sitemap excluye panel, formularios y páginas legales', () => {
    const cfg = src('nuxt.config.ts')
    for (const p of ["'/admin/**'", "'/estudio-de-creditos'", "'/solicitud-tarjeta'", "'/bono-prp'", "'/informacion-precontractual'", "'/politica-datos-personales'", "'/testimonios/programa-de-referidos'"]) assert.ok(cfg.includes(p), p)
  })
  test('las páginas públicas sin canonical propio usan usePublicSeo', () => {
    for (const f of ['pages/noticias/index.vue', 'pages/noticias/[slug].vue', 'pages/procedimientos/[slug].vue', 'pages/testimonios/index.vue', 'pages/recursos/index.vue', 'pages/recursos/[slug].vue', 'pages/informacion-precontractual.vue', 'pages/estudio-de-creditos.vue', 'pages/solicitud-tarjeta.vue', 'pages/bono-prp.vue', 'pages/recomendaciones/[slug].vue', 'pages/financiacion-cirugia-plastica/index.vue', 'pages/financiacion-cirugia-plastica/[ciudad].vue']) {
      assert.ok(src(f).includes('usePublicSeo('), f)
    }
  })
  test('usePublicSeo toma el dominio de site.url y declara og:image', () => {
    const h = src('composables/usePublicSeo.ts')
    assert.ok(h.includes('useSiteConfig().url'))
    assert.ok(/ogImage/.test(h) && /ogUrl/.test(h) && /canonical/.test(h))
    assert.equal(S.absoluteUrl('https://planmed.com.co/', '/x'), 'https://planmed.com.co/x')
    assert.equal(S.absoluteUrl('https://planmed.com.co', 'https://cdn.example/a.jpg'), 'https://cdn.example/a.jpg')
  })
})

describe('correcciones finales previas a integrar en main', () => {
  const src = rel => readFileSync(join(ROOT, rel), 'utf8')
  test('/clinicas-aliadas: sin listado de clínicas, noindex+follow, fuera del menú y del sitemap', () => {
    const page = src('pages/clinicas-aliadas.vue')
    assert.ok(!/<SiteClinicsList|<SiteManagedPage/.test(page), 'la página no debe renderizar el listado de clínicas')
    assert.ok(/robots:\s*'noindex, follow'/.test(page))
    assert.ok(!/clinicas-aliadas/.test(src('components/layout/Navbar.vue')), 'sin enlace en el menú público')
    const cfg = src('nuxt.config.ts')
    assert.ok(/exclude:\s*\[[^\]]*'\/clinicas-aliadas'/s.test(cfg), 'excluida del sitemap')
    assert.ok(!/clinicas-aliadas/.test(src('public/robots.txt')), 'no se bloquea en robots.txt (Google debe leer el noindex)')
  })
  test('«Quiénes somos» no conserva el rango antiguo de financiación', () => {
    const p = src('pages/quienes-somos.vue')
    assert.ok(!/más del 50\s?%/.test(p))
    assert.ok(/hasta el 100 % del valor total del procedimiento, sujeto a estudio y aprobación/.test(p))
  })
  test('FaqAccordion solo exige id, pregunta y respuesta (contrato compartido con las FAQ de financiación)', () => {
    assert.ok(/Pick<AboutFaq, 'id' \| 'question' \| 'answer'>/.test(src('components/about/FaqAccordion.vue')))
  })
  test('.env.production.example se versiona (excepción en .gitignore) y no trae secretos', () => {
    assert.ok(/^!\.env\.production\.example\s*$/m.test(src('.gitignore')))
    const env = src('.env.production.example')
    for (const k of ['NUXT_SESSION_PASSWORD', 'NUXT_MAIL_PASSWORD', 'NUXT_MAIL_USERNAME', 'NUXT_GOOGLE_MAPS_API_KEY', 'NUXT_CRM_FORM_URL']) {
      assert.match(env, new RegExp(`^${k}=\\s*$`, 'm'), `${k} debe ir vacío`)
    }
  })
})
