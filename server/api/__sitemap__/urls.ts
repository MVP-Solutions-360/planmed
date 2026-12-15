// URLs dinámicas del sitemap (procedimientos, noticias y páginas por ciudad). El módulo @nuxtjs/sitemap solo ve las páginas estáticas.
// Si Wellezy Hub no responde, el sitemap se entrega igual con lo que sí se conoce (nunca falla el archivo completo).
import { indexableCityPaths } from '#shared/utils/seoCities'

const slugs = async (url: string): Promise<string[]> => {
  try {
    const rows = await $fetch<any[]>(url)
    return (Array.isArray(rows) ? rows : []).map(r => r?.slug).filter((s): s is string => typeof s === 'string' && /^[a-z0-9-]+$/i.test(s))
  } catch {
    return []
  }
}

export default defineEventHandler(async () => {
  const [procedures, news] = await Promise.all([slugs('/api/public/procedures'), slugs('/api/public/news')])
  return [
    ...indexableCityPaths().map(loc => ({ loc, changefreq: 'monthly', priority: 0.9 })),
    ...procedures.map(s => ({ loc: `/procedimientos/${s}`, changefreq: 'monthly', priority: 0.8 })),
    ...news.map(s => ({ loc: `/noticias/${s}`, changefreq: 'monthly', priority: 0.6 }))
  ]
})
