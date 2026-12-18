// Páginas «Financiación de cirugía plástica en <ciudad>». Módulo PURO (sin imports): datos y generadores compartidos por la página,
// el sitemap y las pruebas. Cada ciudad solo afirma lo que Planmed ya publica en su web (proceso, requisitos, plazos).
//
// DECISIÓN DE NEGOCIO: aquí NO se nombra ninguna clínica aliada (ni se enlaza a /clinicas-aliadas): el paciente podría contactar a la clínica
// directamente y se perdería la financiación. Las pruebas (tests/seo) lo verifican.
//
// `indexable: false` => la página lleva noindex y no entra al sitemap (para ciudades sin contenido propio suficiente).

// @ts-expect-error TS5097: la extensión .ts solo se permite con allowImportingTsExtensions (las pruebas de Node y el bundler la resuelven).
import { SITE_NAME, ldJson, organizationId } from './seoSite.ts'
// @ts-expect-error TS5097: la extensión .ts solo se permite con allowImportingTsExtensions (las pruebas de Node y el build la requieren)
import { FINANCING_DOCUMENTS_FAQ_ANSWER } from './financingContent.ts'

export const CITY_PAGE_BASE = '/financiacion-cirugia-plastica'

export interface CityFaq { question: string, answer: string }
export interface CityPage {
  slug: string
  name: string
  indexable: boolean
  title: string
  description: string
  h1: string
  intro: string[]
  faqs: CityFaq[]
}

/** Pasos y requisitos que Planmed ya publica en /financiacion-cirugia-plastica (mismos textos, resumidos). */
export const CITY_STEPS = [
  { title: 'Solicitud y asesoría', text: 'Solicitas la financiación de un procedimiento al diligenciar el formulario. Un asesor se comunica contigo y te indica la documentación que se requiere.' },
  { title: 'Estudio financiero y preaprobación', text: 'Planmed realiza el estudio financiero: evaluación en centrales de riesgo y de la capacidad crediticia. Si cumples las condiciones, emite una preaprobación para el procedimiento solicitado; no es la aprobación definitiva.' },
  { title: 'Valoración médica', text: 'Con la preaprobación, realizas la valoración médica con el especialista.' },
  { title: 'Indicación del médico', text: 'El médico determina cuál es el procedimiento adecuado para ti. Planmed no decide ni aprueba médicamente qué cirugía debe realizarse.' },
  { title: 'Aprobación definitiva', text: 'Se confirma considerando el resultado de la valoración. Si el procedimiento indicado coincide con el preaprobado, se mantiene la evaluación inicial; si el médico indica otro, las condiciones de financiación pueden cambiar y se revisan antes de confirmar la aprobación. Confirmada la aprobación, se reúne la documentación necesaria para el desembolso.' },
  { title: 'Desembolso a la IPS', text: 'Cumplidas las condiciones y confirmada la aprobación, se realiza el desembolso a la IPS correspondiente.' }
] as const

export const CITY_LEGAL_NOTE = 'El crédito está sujeto a estudio y aprobación; no hay aprobación automática. Planmed otorga créditos con recursos propios, no es una IPS y no garantiza resultados médicos. Lee la información precontractual antes de decidir.'

const sharedFaqs = (city: string): CityFaq[] => [
  { question: `¿Planmed es una clínica en ${city}?`, answer: 'No. Planmed financia tu procedimiento; la cirugía la realiza el especialista en la clínica aliada que elijas entre las disponibles.' },
  { question: '¿Qué documentos necesito?', answer: FINANCING_DOCUMENTS_FAQ_ANSWER },
  { question: '¿La aprobación es inmediata?', answer: 'No. Se hace el estudio crediticio (centrales de riesgo y capacidad de pago) y el resultado depende de ese análisis.' },
  { question: '¿En cuántos meses puedo pagar?', answer: 'El simulador de Planmed ofrece plazos de hasta 72 meses. El plazo y la cuota definitivos se confirman en el estudio de capacidad de pago.' },
  { question: '¿Cómo calculo mi cuota?', answer: 'Puedes usar el simulador de cuota de Planmed en la página de financiación; el valor final se confirma en el estudio de crédito.' }
]

export const CITY_PAGES: CityPage[] = [
  {
    slug: 'medellin',
    name: 'Medellín',
    indexable: true,
    title: 'Financiación de cirugía plástica en Medellín | Planmed',
    description: 'Financia tu cirugía plástica en Medellín con Planmed: asesoría, estudio de crédito y desembolso a la clínica aliada. Conoce requisitos y procedimientos.',
    h1: 'Financiación de cirugía plástica en Medellín',
    intro: [
      'Planmed te ayuda a financiar tu cirugía plástica o procedimiento estético en Medellín sin necesidad de tener todo el dinero hoy. Un asesor te acompaña desde la primera consulta hasta el desembolso.',
      'Trabajamos con clínicas aliadas en Medellín: el desembolso se hace directamente a la IPS que realiza tu procedimiento. Antes de decidir puedes simular tu cuota y revisar los procedimientos que financiamos.'
    ],
    faqs: [
      { question: '¿Puedo financiar mi cirugía plástica en Medellín con Planmed?', answer: 'Sí. Planmed financia procedimientos que se realizan con sus clínicas aliadas en Medellín, sujeto al estudio de crédito. Un asesor te orienta en el proceso.' },
      ...sharedFaqs('Medellín')
    ]
  },
  {
    slug: 'cali',
    name: 'Cali',
    indexable: true,
    title: 'Financiación de cirugía plástica en Cali | Planmed',
    description: 'Financia tu cirugía plástica en Cali con Planmed: asesoría, estudio de crédito y desembolso a la clínica aliada. Conoce requisitos y procedimientos.',
    h1: 'Financiación de cirugía plástica en Cali',
    intro: [
      'Si buscas cirugía plástica a crédito en Cali, Planmed te acompaña con un plan de financiación: asesoría personalizada, estudio de crédito y desembolso a la clínica aliada que realiza tu procedimiento.',
      'Simula tu cuota, revisa los requisitos y consulta con un asesor la disponibilidad en Cali para el procedimiento que quieres.'
    ],
    faqs: [
      { question: '¿Puedo financiar mi cirugía plástica en Cali con Planmed?', answer: 'Sí, con las clínicas aliadas de Cali, sujeto al estudio de crédito. Un asesor te confirma la disponibilidad para tu procedimiento.' },
      ...sharedFaqs('Cali')
    ]
  },
  {
    slug: 'barranquilla',
    name: 'Barranquilla',
    indexable: true,
    title: 'Financiación de cirugía plástica en Barranquilla | Planmed',
    description: 'Financia tu cirugía plástica en Barranquilla con Planmed: asesoría, estudio de capacidad de pago y desembolso a la clínica. Conoce los requisitos y simula tu cuota.',
    h1: 'Financiación de cirugía plástica en Barranquilla',
    intro: [
      'Si quieres financiar una cirugía plástica en Barranquilla, Planmed te ofrece un plan de pago con asesoría personalizada, estudio de capacidad de pago y desembolso a la IPS que realiza tu procedimiento.',
      'Simula tu cuota, revisa los documentos que necesitas y habla con un asesor para confirmar la disponibilidad en Barranquilla del procedimiento que te interesa.'
    ],
    faqs: [
      { question: '¿Puedo financiar mi cirugía plástica en Barranquilla con Planmed?', answer: 'Sí, sujeto al estudio de crédito. Un asesor te confirma la disponibilidad en Barranquilla para el procedimiento que quieres.' },
      ...sharedFaqs('Barranquilla')
    ]
  }
]

export const cityBySlug = (slug: unknown): CityPage | undefined => CITY_PAGES.find(c => c.slug === slug)
export const cityPath = (slug: string) => `${CITY_PAGE_BASE}/${slug}`
export const indexableCityPaths = (): string[] => CITY_PAGES.filter(c => c.indexable).map(c => cityPath(c.slug))

/** WebPage + Service + FAQPage + BreadcrumbList de una ciudad (solo con el contenido que la página muestra). */
export function cityStructuredData(city: CityPage, origin: string): string {
  const b = origin.replace(/\/+$/, '')
  const url = `${b}${cityPath(city.slug)}`
  const graph: Record<string, unknown>[] = [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: city.title, description: city.description, inLanguage: 'es-CO', isPartOf: { '@id': `${b}/#website` } },
    { '@type': 'Service', '@id': `${url}#service`, name: `Financiación de cirugía plástica en ${city.name}`, serviceType: 'Financiación de cirugía plástica', provider: { '@id': organizationId(b) }, areaServed: { '@type': 'City', name: city.name }, url },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${b}/` },
        { '@type': 'ListItem', position: 2, name: 'Financiación', item: `${b}/financiacion-cirugia-plastica/` },
        { '@type': 'ListItem', position: 3, name: city.name, item: url }
      ]
    },
    { '@type': 'FAQPage', '@id': `${url}#faq`, url, mainEntity: city.faqs.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() } })) }
  ]
  return ldJson(graph)
}
