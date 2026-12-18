// SEO de la página «Financiación de cirugías plásticas». Módulo PURO (sin imports): lo usan la página y las pruebas.
//
// Solo se declara lo que la página YA muestra: su título, su descripción y sus preguntas frecuentes visibles (shared/utils/financingContent.ts).
// No se incluyen tasas, plazos, cuotas, teléfonos, direcciones ni valoraciones: nada que no esté respaldado por el contenido visible.

export const FINANCING_TITLE = 'Financiación de cirugías plásticas'
export const FINANCING_SEO_TITLE = `${FINANCING_TITLE} hasta el 100 % | Planmed`
export const FINANCING_DESCRIPTION = 'Financiación de cirugías plásticas con Planmed: hasta el 100 % del valor, sujeto a estudio. Conoce requisitos, proceso y preguntas frecuentes y simula tu cuota.'
export const FINANCING_SUBTITLE = 'Conoce cómo funciona la financiación de cirugías plásticas con Planmed: hasta el 100 % del valor del procedimiento, requisitos y proceso, sujeto a estudio y aprobación.'
export const FINANCING_PATH = '/financiacion-cirugia-plastica/'

const plain = (v: unknown) => (typeof v === 'string' ? v.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : '')

/** Datos estructurados (WebPage + FAQPage con las preguntas visibles) serializados de forma segura para un <script type="application/ld+json">. */
export function financingStructuredData(origin: string, faqs: Array<{ question: string, answer: string }>): string {
  const base = origin.replace(/\/+$/, '')
  const url = `${base}${FINANCING_PATH}`
  const questions = faqs
    .map(f => ({ q: plain(f.question), a: plain(f.answer) }))
    .filter(f => f.q && f.a)
    .map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))

  const graph: Record<string, unknown>[] = [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: FINANCING_SEO_TITLE, description: FINANCING_DESCRIPTION, inLanguage: 'es-CO', isPartOf: { '@type': 'WebSite', url: `${base}/`, name: 'Planmed' } }
  ]
  if (questions.length) graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, url, mainEntity: questions })

  // `<` se escapa para que ningún texto pueda cerrar la etiqueta <script>.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}
