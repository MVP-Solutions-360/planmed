// Páginas «Financiación de cirugía plástica en <ciudad>». Módulo PURO (sin imports): datos y generadores compartidos por la página,
// el sitemap y las pruebas. Cada ciudad solo afirma lo que Planmed ya publica en su web (clínicas aliadas, proceso, requisitos).
//
// `indexable: false` => la página existe, pero lleva noindex y no entra al sitemap hasta que el negocio confirme sus clínicas aliadas:
// una página por ciudad sin contenido propio es contenido delgado y perjudica el posicionamiento de las demás.

// @ts-expect-error TS5097: la extensión .ts solo se permite con allowImportingTsExtensions (las pruebas de Node y el bundler la resuelven).
import { SITE_NAME, ldJson, organizationId } from './seoSite.ts'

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
  /** Clínicas aliadas que Planmed ya publica para la ciudad (vacío = no se nombra ninguna). */
  clinics: string[]
  clinicsNote: string
  faqs: CityFaq[]
}

/** Pasos y requisitos que Planmed ya publica en /financiacion (mismos textos, resumidos). */
export const CITY_STEPS = [
  { title: 'Asesoría', text: 'Diligencias el formulario y un asesor te contacta con la información y los documentos para iniciar la valoración con especialista y el estudio de crédito.' },
  { title: 'Estudio', text: 'Con la documentación completa se hace el estudio crediticio: evaluación en centrales de riesgo y capacidad de pago.' },
  { title: 'Pre aprobación', text: 'Si el estudio es favorable, se fijan las fechas de las valoraciones con el especialista.' },
  { title: 'Desembolso', text: 'Cumplidas las etapas anteriores, el desembolso se realiza a la IPS encargada de tu procedimiento.' }
] as const

export const CITY_REQUIREMENTS = [
  'Cédula de ciudadanía.',
  'Carta laboral que evidencie salario y tiempo de labor (mínimo 1 año de antigüedad), expedida hace menos de 1 mes.',
  'Las 3 últimas colillas de pago.'
] as const

export const CITY_LEGAL_NOTE = 'El crédito está sujeto a estudio y aprobación; no hay aprobación automática. Planmed otorga créditos con recursos propios, no es una IPS y no garantiza resultados médicos. Lee la información precontractual antes de decidir.'

const sharedFaqs = (city: string): CityFaq[] => [
  { question: `¿Planmed es una clínica en ${city}?`, answer: 'No. Planmed financia tu procedimiento; la cirugía la realiza el especialista en la clínica aliada que elijas entre las disponibles.' },
  { question: '¿Qué documentos necesito para el estudio de crédito?', answer: CITY_REQUIREMENTS.join(' ') },
  { question: '¿La aprobación es inmediata?', answer: 'No. Con la documentación completa se hace el estudio crediticio (centrales de riesgo y capacidad de pago) y el resultado depende de ese análisis.' },
  { question: '¿En cuántos meses puedo pagar?', answer: 'El simulador de Planmed ofrece plazos de hasta 72 meses. El plazo y la cuota definitivos se confirman en el estudio de capacidad de pago.' },
  { question: '¿Cómo calculo mi cuota?', answer: 'Puedes usar el simulador de cuota de Planmed en la página de financiación; el valor final se confirma en el estudio de crédito.' }
]

export const CITY_PAGES: CityPage[] = [
  {
    slug: 'medellin',
    name: 'Medellín',
    indexable: true,
    title: 'Financiación de cirugía plástica en Medellín | Planmed',
    description: 'Financia tu cirugía plástica en Medellín con Planmed: asesoría, estudio de crédito y desembolso a la clínica aliada. Conoce requisitos, clínicas y procedimientos.',
    h1: 'Financiación de cirugía plástica en Medellín',
    intro: [
      'Planmed te ayuda a financiar tu cirugía plástica o procedimiento estético en Medellín sin necesidad de tener todo el dinero hoy. Un asesor te acompaña desde la primera consulta hasta el desembolso.',
      'Trabajamos con clínicas aliadas en Medellín, de modo que el pago del procedimiento se hace directamente a la IPS que lo realiza. Antes de decidir puedes simular tu cuota y revisar los procedimientos que financiamos.'
    ],
    clinics: ['Clínica Especialistas del Poblado', 'Clínica Láser', 'Pielis Institute'],
    clinicsNote: 'Clínicas aliadas de Planmed en Medellín.',
    faqs: [
      { question: '¿Puedo financiar mi cirugía plástica en Medellín con Planmed?', answer: 'Sí. Planmed financia procedimientos que se realizan en sus clínicas aliadas de Medellín, sujeto al estudio de crédito.' },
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
      'Simula tu cuota, revisa los requisitos y consulta con un asesor la disponibilidad de la clínica aliada en Cali para el procedimiento que quieres.'
    ],
    clinics: ['Clínica Láser'],
    clinicsNote: 'Clínica aliada de Planmed en Cali.',
    faqs: [
      { question: '¿Puedo financiar mi cirugía plástica en Cali con Planmed?', answer: 'Sí, en la clínica aliada de Cali, sujeto al estudio de crédito. Un asesor te confirma la disponibilidad para tu procedimiento.' },
      ...sharedFaqs('Cali')
    ]
  },
  {
    slug: 'barranquilla',
    name: 'Barranquilla',
    indexable: false,
    title: 'Financiación de cirugía plástica en Barranquilla | Planmed',
    description: 'Consulta con Planmed la financiación de tu cirugía plástica en Barranquilla: asesoría, estudio de crédito y requisitos.',
    h1: 'Financiación de cirugía plástica en Barranquilla',
    intro: [
      'Planmed financia procedimientos médicos y estéticos con estudio de crédito y desembolso a la IPS que los realiza. Un asesor te confirma qué clínicas aliadas están disponibles en Barranquilla para tu procedimiento.'
    ],
    clinics: [],
    clinicsNote: '',
    faqs: sharedFaqs('Barranquilla')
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
        { '@type': 'ListItem', position: 2, name: 'Financiación', item: `${b}/financiacion` },
        { '@type': 'ListItem', position: 3, name: city.name, item: url }
      ]
    },
    { '@type': 'FAQPage', '@id': `${url}#faq`, url, mainEntity: city.faqs.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }
  ]
  return ldJson(graph)
}
