// @ts-nocheck -- pruebas ejecutadas con Node (node:test); fuera del alcance del typecheck de Nuxt.
// «Solicita tu tarjeta de crédito»: opción en el desplegable PLANMED, vista en maqueta y sección promocional en Financiación.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from '../recommendations/harness.ts'

const read = rel => readFileSync(join(ROOT, rel), 'utf8')
const K = await import(pathToFileURL(join(ROOT, 'shared/utils/creditCard.ts')).href)

describe('Solicita tu tarjeta de crédito (maqueta)', () => {
  test('ruta y texto oficiales', () => {
    assert.equal(K.CREDIT_CARD_PATH, '/solicitud-tarjeta')
    assert.equal(K.CREDIT_CARD_LABEL, 'Solicita tu tarjeta de crédito')
  })

  test('la opción está en el desplegable PLANMED (escritorio y móvil comparten planmedItems) y la vista existe', () => {
    const nav = read('components/layout/Navbar.vue')
    const items = nav.slice(nav.indexOf('const planmedItems = ['), nav.indexOf(']', nav.indexOf('const planmedItems = [')))
    assert.ok(items.includes('to: CREDIT_CARD_PATH, label: CREDIT_CARD_LABEL'))
    assert.ok(nav.includes("from '#shared/utils/creditCard'"))
    assert.ok(existsSync(join(ROOT, 'pages/solicitud-tarjeta.vue')))
  })

  test('la vista incrusta el formulario real del CRM, sin recrear campos ni endpoints', () => {
    assert.equal(K.CREDIT_CARD_FORM_URL, 'https://crm.pdtclientsolutions.com/credit-card/planmed')
    const page = read('pages/solicitud-tarjeta.vue')
    assert.ok(page.includes(':src="CREDIT_CARD_FORM_URL"') && page.includes('data-testid="credit-card-iframe"'))
    assert.ok(!/<form|<input|<select|<textarea|fetch\(|\$fetch|useFetch|v-html|sandbox/.test(page), 'sin formularios paralelos, llamadas a API ni sandbox que rompa el envío')
    assert.ok(/title="[^"]+"/.test(page.slice(page.indexOf('<iframe'))), 'iframe con título accesible')
    assert.ok(!page.includes('Próximamente'), 'ya no es una maqueta')
    assert.match(page, /rel: 'canonical'/)
    assert.ok(!/noindex/.test(page))
  })

  test('el iframe ocupa el ancho disponible, sin borde, con altura por ancho de pantalla', () => {
    const page = read('pages/solicitud-tarjeta.vue')
    const css = page.slice(page.indexOf('<style'))
    assert.match(css, /\.card-frame \{[^}]*width: 100%;[^}]*border: 0;/)
    assert.match(css, /min-width: 640px[^}]*height: 1250px/)
    assert.match(css, /min-width: 1024px[^}]*height: 1120px/)
  })

  test('Financiación promociona el servicio con un enlace a la vista, dentro de la página que contiene #calculadora', () => {
    const fin = read('pages/financiacion.vue')
    assert.ok(fin.includes('id="calculadora"'))
    const promo = fin.slice(fin.indexOf('data-testid="credit-card-promo"'))
    assert.ok(promo.includes(':to="CREDIT_CARD_PATH"') && promo.includes('data-testid="go-to-credit-card"'))
    assert.ok(fin.indexOf('data-testid="credit-card-promo"') > fin.indexOf('<SimulatorPanel />'), 'después del simulador')
  })

  test('la guía del panel lista la vista como contenido fijo', async () => {
    const G = await import(pathToFileURL(join(ROOT, 'utils/adminGuide.ts')).href)
    assert.ok(G.GUIDE_FIXED_PAGES.some(p => p.route === '/solicitud-tarjeta'))
  })
})
