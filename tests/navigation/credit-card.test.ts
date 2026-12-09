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
    assert.equal(K.CREDIT_CARD_PATH, '/tarjeta-de-credito')
    assert.equal(K.CREDIT_CARD_LABEL, 'Solicita tu tarjeta de crédito')
  })

  test('la opción está en el desplegable PLANMED (escritorio y móvil comparten planmedItems) y la vista existe', () => {
    const nav = read('components/layout/Navbar.vue')
    const items = nav.slice(nav.indexOf('const planmedItems = ['), nav.indexOf(']', nav.indexOf('const planmedItems = [')))
    assert.ok(items.includes('to: CREDIT_CARD_PATH, label: CREDIT_CARD_LABEL'))
    assert.ok(nav.includes("from '#shared/utils/creditCard'"))
    assert.ok(existsSync(join(ROOT, 'pages/tarjeta-de-credito.vue')))
  })

  test('la vista es solo maqueta: sin formularios ni envíos, sin indexar y con canonical', () => {
    const page = read('pages/tarjeta-de-credito.vue')
    assert.ok(page.includes('CREDIT_CARD_LABEL') && page.includes('data-testid="credit-card-coming-soon"'))
    assert.ok(!/<form|<input|fetch\(|\$fetch|useFetch|v-html/.test(page))
    assert.match(page, /robots: 'noindex, follow'/)
    assert.match(page, /rel: 'canonical'/)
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
    assert.ok(G.GUIDE_FIXED_PAGES.some(p => p.route === '/tarjeta-de-credito'))
  })
})
