// La URL oficial de la página de financiación lleva barra final (/financiacion-cirugia-plastica/): es la canónica y a la que redirige la variante sin barra.
// @nuxtjs/sitemap (v8) quita la barra final de todas las URL, también después de sus hooks (`sitemap:resolved`), y excluir la ruta quita además la entrada
// que se agregue desde una fuente dinámica. Por eso la corrección se hace sobre el XML ya generado, solo en las respuestas del sitemap y solo en el
// <loc> exacto de esta página (ver shared/utils/sitemapFinancing.ts). Las URL de las ciudades siguen sin barra final.
import { FINANCING_PATH } from '#shared/utils/financingSeo'
import { isSitemapXmlPath, withTrailingSlashLoc } from '#shared/utils/sitemapFinancing'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('beforeResponse', (event, response) => {
    if (!isSitemapXmlPath(event.path.split('?')[0] ?? '')) return
    if (typeof response.body !== 'string') return
    response.body = withTrailingSlashLoc(response.body, FINANCING_PATH)
  })
})
