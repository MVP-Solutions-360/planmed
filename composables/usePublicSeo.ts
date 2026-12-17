// SEO común de las páginas públicas: canonical absoluto con el dominio oficial (site.url), Open Graph/Twitter coherentes y descripción.
// Una sola implementación para no repetir el mismo bloque en cada página. NO decide el contenido: título, descripción y ruta los define la página.
import { useSeoMeta, useHead, useSiteConfig } from '#imports'
import { SEO_DEFAULT_OG_IMAGE, absoluteUrl } from '#shared/utils/seoSite'

export interface PublicSeoInput {
  title: string
  /** Título para redes si debe diferir del <title> (p. ej. sin el sufijo de la marca). */
  ogTitle?: string
  description?: string
  /** Ruta canónica de la página (p. ej. `/noticias/mi-articulo`), sin dominio ni parámetros. */
  path: string
  /** Imagen representativa (ruta o URL). Por defecto, el logo. */
  image?: string | null
  type?: 'website' | 'article'
}

export function usePublicSeo(input: PublicSeoInput) {
  const origin = String(useSiteConfig().url ?? '').replace(/\/+$/, '')
  const url = absoluteUrl(origin, input.path)
  const hasOwnImage = Boolean(input.image)
  const image = absoluteUrl(origin, input.image || SEO_DEFAULT_OG_IMAGE)
  useSeoMeta({
    title: input.title,
    ogTitle: input.ogTitle ?? input.title,
    description: input.description,
    ogDescription: input.description,
    ogType: input.type ?? 'website',
    ogUrl: url,
    ogLocale: 'es_CO',
    ogSiteName: 'Planmed',
    ogImage: image,
    twitterCard: hasOwnImage ? 'summary_large_image' : 'summary',
    twitterImage: image
  })
  useHead({ link: [{ rel: 'canonical', href: url }] })
  return { origin, url }
}
