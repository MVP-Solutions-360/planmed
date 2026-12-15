// SEO del sitio completo: datos estructurados de la organización y del sitio. Módulo PURO (sin imports): lo usan la portada, las páginas por
// ciudad y las pruebas. Los datos de contacto se reciben por parámetro (la única fuente es shared/utils/contact.ts).
//
// Solo se declara lo que Planmed ya publica. No hay dirección, valoraciones, tasas ni porcentajes: la dirección física se agregará cuando el
// negocio confirme la oficina que atiende al público (hasta entonces el tipo es Organization, no un negocio local).

export const SITE_NAME = 'Planmed'
export const SERVED_CITIES = ['Medellín', 'Cali', 'Barranquilla'] as const

/** Serializa para un <script type="application/ld+json">; `<` se escapa para que ningún texto cierre la etiqueta. */
export const ldJson = (graph: Record<string, unknown>[]): string =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')

const base = (origin: string) => origin.replace(/\/+$/, '')
export const organizationId = (origin: string) => `${base(origin)}/#organization`

export interface OrganizationInput { origin: string, telephone: string, sameAs: string[], logoPath?: string }

export function organizationNode({ origin, telephone, sameAs, logoPath }: OrganizationInput): Record<string, unknown> {
  const b = base(origin)
  return {
    '@type': 'Organization',
    '@id': organizationId(b),
    name: SITE_NAME,
    url: `${b}/`,
    ...(logoPath ? { logo: `${b}${logoPath}` } : {}),
    description: 'Planmed financia cirugías plásticas y procedimientos médicos y estéticos en Colombia, con clínicas aliadas en Medellín, Cali y Barranquilla.',
    telephone,
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer service', telephone, areaServed: 'CO', availableLanguage: 'es' }],
    areaServed: SERVED_CITIES.map(name => ({ '@type': 'City', name })),
    knowsAbout: ['Financiación de cirugía plástica', 'Crédito para procedimientos estéticos', 'Cirugía plástica en Colombia'],
    sameAs
  }
}

export function websiteNode(origin: string): Record<string, unknown> {
  const b = base(origin)
  return { '@type': 'WebSite', '@id': `${b}/#website`, url: `${b}/`, name: SITE_NAME, inLanguage: 'es-CO', publisher: { '@id': organizationId(b) } }
}

/** Portada: Organization + WebSite. */
export const homeStructuredData = (input: OrganizationInput): string => ldJson([organizationNode(input), websiteNode(input.origin)])

// Título SEO obligatorio (documentacion/documentacion-maestra-planmed/15-regla-seo-titulo-obligatorio.md): valor exacto, sin marca ni sufijos.
export const HOME_SEO_TITLE = 'FINANCIACIÓN DE CIRUGÍAS PLÁSTICAS - MEDELLÍN | PLANMED'
export const HOME_SEO_DESCRIPTION = 'Planmed financia tu cirugía plástica en Medellín, Cali y Barranquilla: asesoría, estudio de crédito y desembolso a la clínica aliada. Conoce procedimientos y requisitos.'
