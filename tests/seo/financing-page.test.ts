// @ts-nocheck -- pruebas ejecutadas con Node (node:test); fuera del alcance del typecheck de Nuxt.
// Página /financiacion-cirugia-plastica: SEO, datos estructurados y reglas comerciales (hasta 100 %, reportados, tarjeta para la cuota inicial, cobertura).
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from '../recommendations/harness.ts'

const imp = rel => import(pathToFileURL(join(ROOT, rel)).href)
const src = rel => readFileSync(join(ROOT, rel), 'utf8')
const F = await imp('shared/utils/financingSeo.ts')
const K = await imp('shared/utils/financingContent.ts')
const M = await imp('shared/utils/sitemapFinancing.ts')
const origin = 'https://planmed.com.co'

const page = src('pages/financiacion-cirugia-plastica/index.vue')
const content = src('shared/utils/financingContent.ts')
const seo = src('shared/utils/financingSeo.ts')
// Todo el texto público de la página: plantilla + módulo de contenido + SEO.
const publicText = [page.slice(0, page.indexOf('<script')), content, seo].join('\n')

describe('SEO de /financiacion-cirugia-plastica', () => {
  test('H1 único: la página no declara <h1> propio y el encabezado común (CommonPageHero) emite uno solo con la frase objetivo', () => {
    assert.ok(!/<h1[\s>]/.test(page))
    assert.equal((src('components/common/PageHero.vue').match(/<h1[\s>]/g) ?? []).length, 1)
    assert.equal(F.FINANCING_TITLE, 'Financiación de cirugías plásticas')
    assert.ok(page.includes(':title="FINANCING_TITLE"'))
  })
  test('title y description con la frase objetivo y longitud razonable', () => {
    assert.ok(F.FINANCING_SEO_TITLE.startsWith('Financiación de cirugías plásticas'))
    assert.ok(F.FINANCING_SEO_TITLE.length <= 65, String(F.FINANCING_SEO_TITLE.length))
    assert.ok(/financiación de cirugías plásticas/i.test(F.FINANCING_DESCRIPTION))
    assert.ok(F.FINANCING_DESCRIPTION.length <= 160, String(F.FINANCING_DESCRIPTION.length))
  })
  test('canonical y Open Graph salen de usePublicSeo con la ruta /financiacion-cirugia-plastica', () => {
    assert.ok(/usePublicSeo\(\{[^}]*path: FINANCING_PATH/.test(page))
    assert.equal(F.FINANCING_PATH, '/financiacion-cirugia-plastica/')
    assert.equal(`https://planmed.com.co${F.FINANCING_PATH}`, 'https://planmed.com.co/financiacion-cirugia-plastica/')
  })
  test('JSON-LD: WebPage + FAQPage con exactamente las preguntas visibles; sin tasas, teléfonos ni valoraciones; escapa «<»', () => {
    const raw = F.financingStructuredData(origin, K.FINANCING_FAQS)
    assert.ok(!raw.includes('</script>') && !raw.includes('<'))
    const j = JSON.parse(raw)
    assert.deepEqual(j['@graph'].map(n => n['@type']), ['WebPage', 'FAQPage'])
    const faq = j['@graph'][1]
    assert.equal(faq.url, `${origin}/financiacion-cirugia-plastica/`)
    assert.equal(j['@graph'][0].url, `${origin}/financiacion-cirugia-plastica/`)
    assert.deepEqual(faq.mainEntity.map(q => q.name), K.FINANCING_FAQS.map(f => f.question))
    for (const q of faq.mainEntity) assert.ok(q.acceptedAnswer.text.length > 20 && !q.acceptedAnswer.text.includes('<'))
    assert.ok(!/aggregateRating|telephone|"address"|priceRange|interestRate/.test(raw))
    assert.ok(page.includes('financingStructuredData(origin, faqs)') && page.includes(':faqs="faqs"'))
  })
  test('URL oficial con barra final: canonical, Open Graph y JSON-LD usan https://planmed.com.co/financiacion-cirugia-plastica/', () => {
    assert.equal(F.FINANCING_PATH, '/financiacion-cirugia-plastica/')
    assert.ok(readFileSync(join(ROOT, 'composables/usePublicSeo.ts'), 'utf8').includes("rel: 'canonical', href: url"))
  })
  test('la variante sin barra y /financiacion redirigen (301) directamente a la URL oficial; el sitemap la publica con barra', () => {
    const mw = src('server/middleware/legacy-redirects.ts')
    assert.ok(mw.includes("pathname === '/financiacion-cirugia-plastica'") && mw.includes('301'))
    const plugin = src('server/plugins/sitemap-financing-slash.ts')
    assert.ok(plugin.includes('FINANCING_PATH') && plugin.includes('beforeResponse') && plugin.includes("typeof response.body !== 'string'"))
  })
  test('sin referencias obsoletas: ningún enlace del sitio apunta a /financiacion (solo la tabla de redirecciones la nombra)', () => {
    const files = ['components/layout/Navbar.vue', 'components/layout/Footer.vue', 'components/common/CtaSection.vue', 'pages/index.vue', 'pages/procedimientos/[slug].vue', 'pages/procedimientos/index.vue', 'pages/financiacion-cirugia-plastica/[ciudad].vue', 'components/testimonials/TestimonialsSocial.vue', 'composables/useSimulator.ts', 'shared/utils/seoCities.ts', 'utils/adminGuide.ts']
    for (const f of files) assert.ok(!/\/financiacion(?![-\w])/.test(src(f)), f)
    assert.ok(/'\/simulador': \{ redirect: \{ to: '\/financiacion-cirugia-plastica\/'/.test(src('nuxt.config.ts')))
  })
  test('el contenido principal se dibuja en el servidor: solo el simulador va dentro de <ClientOnly>', () => {
    const t = page.slice(0, page.indexOf('<script'))
    assert.equal((t.match(/<ClientOnly>/g) ?? []).length, 1)
    const inner = t.slice(t.indexOf('<ClientOnly>'), t.indexOf('</ClientOnly>'))
    assert.ok(inner.includes('<SimulatorPanel') && !/<h2|<p /.test(inner.replace(/<template #fallback>[\s\S]*/, '')))
  })
  test('enlaces internos: simulador, procedimientos, las tres ciudades; el simulador y el video siguen en la página', () => {
    assert.ok(page.includes('href="#calculadora"') && page.includes('id="calculadora"') && page.includes('<SimulatorPanel') && page.includes('NnAkWAmmK4A'))
    assert.ok(page.includes('to="/procedimientos"'))
    for (const c of ['medellin', 'cali', 'barranquilla']) assert.ok(content.includes(`/financiacion-cirugia-plastica/${c}`), c)
    assert.ok(page.includes('<SeoCitiesBlock'))
  })
})

describe('reglas comerciales de /financiacion-cirugia-plastica', () => {
  test('el único porcentaje comunicado es 100 %, sujeto a estudio y aprobación: nunca 80 % ni rangos desde 50 %', () => {
    const found = [...publicText.replace(/c[ée]dula de ciudadan[ií]a al 150 %/g, '').matchAll(/(\d{1,3})\s?(%|por ciento)/g)].map(m => Number(m[1]))
    assert.ok(found.length > 0)
    for (const n of found) assert.equal(n, 100, `porcentaje distinto de 100: ${n}`)
    assert.ok(!/50\s?%?\s*(hasta|a|al|-)\s*(el\s*)?100|80\s?%|financiaci[oó]n total|financiamos todo|aprobaci[oó]n garantizada|100\s?%\s*(garantizad|aprobad|seguro)/i.test(publicText))
    assert.ok(/hasta el 100 %/.test(publicText) && /sujeto a estudio y aprobaci[oó]n/.test(publicText))
    assert.equal(K.FINANCING_MAX_PERCENT, 100)
  })
  test('el ejemplo es el pedido: $10.000.000 → máximo $10.000.000 (100 %), y no inventa cuota inicial, tasas ni plazos', () => {
    assert.equal(K.FINANCING_EXAMPLE_PRICE_LABEL, '$10.000.000')
    assert.equal(K.FINANCING_EXAMPLE_MAX_LABEL, '$10.000.000')
    assert.equal(K.FINANCING_EXAMPLE_MAX, K.FINANCING_EXAMPLE_PRICE)
    assert.ok(!/tasa de|interés|\d+\s?(meses|cuotas)|cuota mensual de|\$\s?\d{1,3}(\.\d{3})*\s*(al|por) mes/i.test(publicText))
  })
  test('personas reportadas: no es un bloqueo automático, se estudia el caso y no se promete aprobación', () => {
    const t = page + content
    assert.ok(/no es, por sí solo, un motivo de rechazo automático/.test(t))
    assert.ok(/no garantiza la aprobación/.test(t))
    assert.ok(!/aprobaci[oó]n garantizada|sin importar (tu|su) historial|cr[eé]dito para todos|aprobaci[oó]n autom[aá]tica|sin estudio/i.test(publicText))
  })
  test('alternativa para la cuota inicial: voluntaria, con estudio adicional, sujeta a aprobación y sin garantía', () => {
    const faq = K.FINANCING_FAQS.find(f => f.id === 'fin-faq-cuota-inicial').answer
    for (const s of ['voluntar', 'estudio de crédito adicional', 'sujeto a aprobación', 'no garantiza']) assert.ok(faq.includes(s), s)
    for (const s of ['voluntaria', 'estudio adicional', 'sujeta a aprobación']) assert.ok(page.includes(s), s)
    assert.ok(!/tarjeta/i.test(faq), 'sin «tarjeta» en la respuesta de la cuota inicial')
    assert.ok(!/(tarjeta|cuota inicial)[^.]{0,80}(autom[aá]tic[ao]s?|incluid[ao] en tu)(?![^.]*no )/i.test(content.replace(/no es automática|no es un beneficio/gi, '')))
  })
  test('cobertura: Medellín, Cali y Barranquilla; no «todas las ciudades», ni «solo residentes», ni explicaciones operativas sobre otras ciudades o países', () => {
    for (const c of ['Medellín', 'Cali', 'Barranquilla']) assert.ok(K.FINANCING_CITIES_INTRO.includes(c))
    assert.ok(!/todas las ciudades|todo el pa[ií]s|en toda colombia|solo (para )?(residentes|personas que vivan)|otros pa[ií]ses|extranjer|desde cualquier parte|fuera de (estas|las) ciudades/i.test(publicText))
  })
  test('naturaleza del servicio: Planmed facilita la financiación; los procedimientos los hacen las IPS', () => {
    assert.ok(/no es una clínica ni un prestador médico/.test(page))
    assert.ok(/IPS/.test(page))
  })
  test('no se prometen tiempos ni aprobación inmediata; no se nombran clínicas ni se enlaza a /clinicas-aliadas', () => {
    assert.ok(!/(24|48|72) ?horas|en minutos|aprobaci[oó]n inmediata|respuesta inmediata/i.test(publicText))
    assert.ok(!/clinicas-aliadas|Láser|Laser|Poblado|Pielis|Especialistas/.test(publicText))
  })
  test('requisitos por situación laboral: empleado, independiente y pensionado; otro perfil lo indica el asesor', () => {
    const P = Object.fromEntries(K.FINANCING_DOCUMENT_PROFILES.map(x => [x.id, x.documents.join(' ')]))
    assert.deepEqual(K.FINANCING_DOCUMENT_PROFILES.map(x => x.id), ['empleado', 'independiente', 'pensionado'])
    for (const s of ['Carta laboral', 'mínimo 1 año', 'no expedida con más de 1 mes', 'Últimas 3 colillas', 'Extractos bancarios del último trimestre', 'Fotocopia de la cédula de ciudadanía.']) assert.ok(P.empleado.includes(s), s)
    for (const s of ['RUT o cámara de comercio', 'Extractos bancarios', 'cédula de ciudadanía al 150 %']) assert.ok(P.independiente.includes(s), s)
    for (const s of ['Certificado pensional', 'Últimas 3 colillas', 'Extractos bancarios', 'cédula de ciudadanía al 150 %']) assert.ok(P.pensionado.includes(s), s)
    assert.ok(/tu asesor/i.test(K.FINANCING_OTHER_PROFILES_NOTE) && /otra/i.test(K.FINANCING_OTHER_PROFILES_NOTE))
    assert.ok(page.includes('data-testid="fin-docs-profiles"') && page.includes('data-testid="fin-docs-other"'))
  })
  test('la FAQ de documentos (página y ciudades) trae los tres perfiles completos', async () => {
    const faq = K.FINANCING_FAQS.find(f => f.id === 'fin-faq-documentos').answer
    for (const s of ['Empleado:', 'Independiente:', 'Pensionado:', 'Certificado pensional', 'RUT o cámara de comercio', 'Carta laboral']) assert.ok(faq.includes(s), s)
    assert.equal(faq, K.FINANCING_DOCUMENTS_FAQ_ANSWER)
    const C = await imp('shared/utils/seoCities.ts')
    for (const c of ['medellin', 'cali', 'barranquilla']) {
      const f = C.cityBySlug(c).faqs.find(x => x.question === '¿Qué documentos necesito?')
      assert.equal(f.answer, K.FINANCING_DOCUMENTS_FAQ_ANSWER, c)
    }
  })
  test('extranjeros: no se afirma que se reciban ni que tengan los mismos requisitos (pendiente de validación comercial)', () => {
    assert.ok(!/mismos requisitos|mismos documentos/i.test(publicText))
    assert.ok(!/personas empleadas e independientes/i.test(publicText))
  })
  test('secuencia comercial: preaprobación → valoración médica → indicación del médico → aprobación definitiva → desembolso', () => {
    const st = K.FINANCING_STEPS
    assert.equal(st.length, 6)
    const idx = re => st.findIndex(x => re.test(x.title))
    const [sol, pre, val, med, apr, des] = [/Solicitud/, /preaprobación/i, /Valoración médica/, /Indicación del médico/, /Aprobación definitiva/, /Desembolso/].map(idx)
    assert.deepEqual([sol, pre, val, med, apr, des], [0, 1, 2, 3, 4, 5])
    assert.ok(/emite una preaprobación para el procedimiento solicitado/.test(st[1].text))
    assert.ok(/Con la preaprobación, realizas la valoración médica/.test(st[2].text))
    assert.ok(/Planmed no decide ni aprueba médicamente/.test(st[3].text) && /esa indicación es del médico/.test(st[3].text))
    assert.ok(/coincide con el preaprobado, se mantiene la evaluación inicial/.test(st[4].text) && /condiciones de financiación pueden cambiar y se revisan antes de confirmarla/.test(st[4].text))
    assert.ok(/confirmada la aprobación, se realiza el desembolso a la IPS correspondiente/.test(st[5].text))
  })
  test('la valoración médica no es un requisito previo a la preaprobación y la preaprobación no se presenta como aprobación definitiva', () => {
    const all = JSON.stringify([K.FINANCING_STEPS, K.FINANCING_CONDITIONS, K.FINANCING_FAQS.map(f => f.answer)])
    assert.ok(!/antes de la preaprobaci|previa a la preaprobaci|requisito (previo|para la preaprobaci)|preaprobaci[oó]n (es|=) (la )?aprobaci[oó]n definitiva/i.test(all))
    assert.ok(/Valoración médica posterior a la preaprobación/.test(K.FINANCING_CONDITIONS.join(' ')))
    assert.ok(K.FINANCING_CONDITIONS.some(c => /distinto al preaprobado/.test(c) && /se revisan antes de confirmarla/.test(c)))
    const faq = id => K.FINANCING_FAQS.find(f => f.id === id).answer
    assert.ok(/^No\. /.test(faq('fin-faq-preaprobacion-definitiva')) && /después de la valoración médica/.test(faq('fin-faq-preaprobacion-definitiva')))
    assert.ok(/Si el médico determina que debe realizarse uno diferente, las condiciones de financiación pueden cambiar/.test(faq('fin-faq-cambio-procedimiento')))
    assert.ok(/La preaprobación no es la aprobación definitiva/.test(page))
  })
  test('etapas: sin tiempos ni pasos, políticas o garantías inventados', () => {
    const t = JSON.stringify(K.FINANCING_STEPS)
    assert.ok(!/contrato|\bfirma(r|s)?\b|pagaré|biometr|visita|entrevista|\d+\s?(horas|días|semanas)/i.test(t))
  })
  test('el JSON-LD FAQPage coincide con las preguntas y respuestas visibles (misma fuente)', () => {
    const j = JSON.parse(F.financingStructuredData(origin, K.FINANCING_FAQS))
    const faq = j['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity
    assert.equal(faq.length, K.FINANCING_FAQS.length)
    faq.forEach((q, i) => {
      assert.equal(q.name, K.FINANCING_FAQS[i].question)
      assert.equal(q.acceptedAnswer.text, K.FINANCING_FAQS[i].answer.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim())
    })
  })
  test('analítica del simulador: SIMULATOR_CALC registra la ruta nueva; solo cambió esa referencia', () => {
    const u = src('composables/useSimulator.ts')
    assert.ok(u.includes("trackingService.track('SIMULATOR_CALC', '/financiacion-cirugia-plastica/', {"))
    assert.ok(!/SIMULATOR_CALC', '\/financiacion'/.test(u))
  })
  test('seis etapas del proceso y trece preguntas frecuentes sin respuestas repetidas', () => {
    assert.equal(K.FINANCING_STEPS.length, 6)
    assert.equal(K.FINANCING_FAQS.length, 13)
    assert.equal(new Set(K.FINANCING_FAQS.map(f => f.answer)).size, 13)
    assert.equal(new Set(K.FINANCING_FAQS.map(f => f.id)).size, 13)
  })
  test('la página no cambia el simulador ni su lógica: sigue usando <SimulatorPanel /> sin props ni cálculos propios', () => {
    assert.ok(/<SimulatorPanel \/>/.test(page))
    assert.ok(!/cuota\s*=|tasa|plazo\s*=|calcul/i.test(page.slice(page.indexOf('<script'), page.indexOf('</script>'))))
  })
})

describe('sitemap: corrección de la barra final de la página de financiación', () => {
  const o = 'https://planmed.com.co'
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`
    + `<url><loc>${o}/</loc></url><url><loc>${o}/financiacion-cirugia-plastica</loc></url>`
    + ['medellin', 'cali', 'barranquilla'].map(c => `<url><loc>${o}/financiacion-cirugia-plastica/${c}</loc></url>`).join('')
    + `<url><loc>${o}/otra/financiacion-cirugia-plastica</loc></url><url><loc>${o}/financiacion-cirugia-plastica-extra</loc></url>`
    + `<url><loc>${o}/procedimientos/liposuccion</loc></url></urlset>`
  const out = M.withTrailingSlashLoc(xml, F.FINANCING_PATH)
  const locs = s => [...s.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1])

  test('la URL oficial aparece exactamente una vez con barra, y la variante sin barra desaparece', () => {
    const l = locs(out)
    assert.equal(l.filter(x => x === `${o}/financiacion-cirugia-plastica/`).length, 1)
    assert.equal(l.filter(x => x === `${o}/financiacion-cirugia-plastica`).length, 0)
  })
  test('ninguna otra entrada cambia: ciudades sin barra, rutas parecidas intactas, XML igual salvo ese <loc>', () => {
    const a = locs(xml), b = locs(out)
    assert.equal(a.length, b.length)
    const changed = a.map((x, i) => [x, b[i]]).filter(([x, y]) => x !== y)
    assert.deepEqual(changed, [[`${o}/financiacion-cirugia-plastica`, `${o}/financiacion-cirugia-plastica/`]])
    for (const c of ['medellin', 'cali', 'barranquilla']) assert.ok(b.includes(`${o}/financiacion-cirugia-plastica/${c}`))
    assert.ok(b.includes(`${o}/otra/financiacion-cirugia-plastica`) && b.includes(`${o}/financiacion-cirugia-plastica-extra`))
    assert.equal(out.replace(/financiacion-cirugia-plastica\/<\/loc>/, 'financiacion-cirugia-plastica</loc>'), xml)
  })
  test('es idempotente y no cierra ni rompe el XML', () => {
    assert.equal(M.withTrailingSlashLoc(out, F.FINANCING_PATH), out)
    assert.equal((out.match(/<url>/g) ?? []).length, (out.match(/<\/url>/g) ?? []).length)
    assert.ok(out.startsWith('<?xml') && out.endsWith('</urlset>'))
  })
  test('solo interviene en las respuestas XML del sitemap', () => {
    for (const p of ['/sitemap.xml', '/sitemap_index.xml', '/__sitemap__/default.xml']) assert.ok(M.isSitemapXmlPath(p), p)
    for (const p of ['/', '/financiacion-cirugia-plastica/', '/api/public/news', '/mi-sitemap.xml', '/sitemap.xml.bak', '/robots.txt', '/__sitemap__/a/b.xml']) assert.ok(!M.isSitemapXmlPath(p), p)
  })
})

describe('límite del 100 %: es comunicación, no una validación nueva', () => {
  const src = rel => readFileSync(join(ROOT, rel), 'utf8')
  test('el ejemplo de la home es coherente: $10M a financiar, sin cifras del 80 % anterior', () => {
    const idx = src('pages/index.vue')
    assert.ok(/MONTO A FINANCIAR<\/p>\s*<p[^>]*>\$10M<\/p>/.test(idx))
    assert.ok(!/\$8M|\$235,123/.test(idx))
  })
  test('no se agregó ninguna restricción interna al simulador ni al formulario (regla documentada en business_rules.md)', () => {
    for (const f of ['composables/useSimulator.ts', 'shared/utils/leadForm.ts', 'components/forms/LeadForm.vue', 'services/QuotationService.ts']) {
      assert.ok(!/MAX_PERCENT|\*\s*0?\.8\b|\*\s*0?\.80\b|80\s?%/.test(src(f)), f)
    }
  })
})

describe('la documentación va después de la aprobación definitiva (paso 5)', () => {
  test('el estudio y la preaprobación no piden documentación; el paso 5 la menciona para el desembolso', async () => {
    const Cc = await import(pathToFileURL(join(ROOT, 'shared/utils/seoCities.ts')).href)
    for (const steps of [K.FINANCING_STEPS, Cc.CITY_STEPS]) {
      assert.ok(!/documentaci[oó]n/i.test(steps[1].text), 'paso 2 sin documentación')
      assert.ok(/documentaci[oó]n necesaria para el desembolso/i.test(steps[4].text), 'paso 5 con documentación para el desembolso')
      assert.ok(steps.indexOf(steps[4]) > steps.findIndex(x => /valoraci[oó]n m[eé]dica/i.test(x.title)))
    }
    const estudio = K.FINANCING_FAQS.find(f => f.id === 'fin-faq-estudio')
    assert.ok(!/documentaci[oó]n completa/i.test(estudio.answer))
  })
})
