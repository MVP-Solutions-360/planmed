// Corrección del sitemap para la URL oficial de financiación (con barra final). Módulo PURO (sin imports): lo usa el plugin de Nitro y las pruebas.
// @nuxtjs/sitemap normaliza todas las URL sin barra final; la canónica de esta página SÍ lleva barra (las páginas de ciudad no), así que su <loc>
// se corrige sobre el XML ya generado.

/** Respuestas XML del sitemap: /sitemap.xml, /sitemap_index.xml y /__sitemap__/<nombre>.xml. Nada más. */
export const isSitemapXmlPath = (path: string): boolean => /^\/(?:sitemap(?:_index)?\.xml|__sitemap__\/[^/]+\.xml)$/.test(path)

/**
 * Pone la barra final al <loc> EXACTO de la página (`https://<origen>/<ruta>`). No toca rutas más largas (p. ej. `/<ruta>/medellin`), rutas con el mismo
 * final bajo otro segmento (`/otra/<ruta>`) ni ninguna otra entrada. Es idempotente.
 */
export function withTrailingSlashLoc(xml: string, path: string): string {
  const bare = path.replace(/\/+$/, '')
  const escaped = bare.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')
  return xml.replace(new RegExp(`(<loc>\\s*https?://[^/<\\s]+${escaped})(\\s*</loc>)`, 'g'), '$1/$2')
}
