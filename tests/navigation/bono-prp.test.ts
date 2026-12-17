// @ts-nocheck -- pruebas ejecutadas con Node (node:test); fuera del alcance del typecheck de Nuxt.
// «Bono – PRP»: página que incrusta la aplicación externa bono.arqpreco.com, sin recrear su lógica.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from '../recommendations/harness.ts'

const read = rel => readFileSync(join(ROOT, rel), 'utf8')
const K = await import(pathToFileURL(join(ROOT, 'shared/utils/bonoPrp.ts')).href)

describe('Bono – PRP (iframe)', () => {
  test('ruta, título y aplicación externa', () => {
    assert.equal(K.BONO_PRP_PATH, '/bono-prp')
    assert.equal(K.BONO_PRP_TITLE, 'Bono – PRP')
    assert.equal(K.BONO_PRP_APP_URL, 'https://bono.arqpreco.com/')
  })

  test('la página incrusta la aplicación con el layout del sitio y sin lógica propia', () => {
    const page = read('pages/bono-prp.vue')
    assert.ok(page.includes('<SitePageShell'))
    assert.ok(page.includes(':src="BONO_PRP_APP_URL"') && page.includes('id="iframeView"') && page.includes('title="Bono PRP - Planmed"'))
    assert.ok(!/<form|<input|<select|<textarea|fetch\(|\$fetch|useFetch|v-html|postMessage|sandbox/.test(page), 'sin formularios, llamadas a API, v-html, postMessage ni sandbox')
    assert.match(page, /usePublicSeo\(/) // canonical + Open Graph los fija usePublicSeo (composables/usePublicSeo.ts)
    assert.ok(!/noindex/.test(page))
  })

  test('el iframe ocupa el ancho disponible, sin borde, con 1120px de alto', () => {
    const css = read('pages/bono-prp.vue').split('<style')[1]
    assert.match(css, /\.bono-frame \{[^}]*width: 100%;[^}]*height: 1120px;[^}]*border: 0;/)
  })
})
