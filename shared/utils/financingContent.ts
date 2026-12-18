// Contenido de la página «Financiación de cirugías plásticas» (/financiacion-cirugia-plastica). Módulo PURO (sin imports): lo usan la página, los datos
// estructurados y las pruebas, de modo que el texto visible y el JSON-LD salen siempre de la misma fuente.
//
// Reglas comerciales que este contenido respeta (no cambiarlas sin validación del negocio):
//  · Planmed financia HASTA el 100 % del valor total del procedimiento, sujeto a estudio y aprobación. Nunca se comunica otro porcentaje.
//  · Estar reportado en centrales de riesgo no es un bloqueo automático. El negocio garantiza la aprobación de más del 50 % del valor del procedimiento (decisión comercial 2026-12-18).
//  · La alternativa para la cuota inicial es VOLUNTARIA, con estudio adicional y no garantizada.
//  · Clínicas aliadas en Medellín, Cali y Barranquilla (sin nombrar clínicas ni ampliar la cobertura más allá de esas tres ciudades).
//  · Planmed facilita la financiación; los procedimientos los realizan las IPS. No se publican tasas, plazos, cuotas ni tiempos de respuesta.

export const FINANCING_MAX_PERCENT = 100

const cop = (n: number): string => `$${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`

/** Ejemplo del límite: se calcula a partir del porcentaje máximo para que no se desalinee. */
export const FINANCING_EXAMPLE_PRICE = 10_000_000
export const FINANCING_EXAMPLE_MAX = (FINANCING_EXAMPLE_PRICE * FINANCING_MAX_PERCENT) / 100
export const FINANCING_EXAMPLE_PRICE_LABEL = cop(FINANCING_EXAMPLE_PRICE)
export const FINANCING_EXAMPLE_MAX_LABEL = cop(FINANCING_EXAMPLE_MAX)

export interface FinancingFaq { id: string, question: string, answer: string }

const CITY_LINKS = '<a href="/financiacion-cirugia-plastica/medellin">Medellín</a>, <a href="/financiacion-cirugia-plastica/cali">Cali</a> y <a href="/financiacion-cirugia-plastica/barranquilla">Barranquilla</a>'

export interface FinancingDocumentProfile { id: 'empleado' | 'independiente' | 'pensionado', profile: string, documents: string[] }

/**
 * Documentos por situación laboral, según los definió el negocio (2026-12-18).
 * Para cualquier otra situación laboral decide el asesor (FINANCING_OTHER_PROFILES_NOTE); no se afirman requisitos adicionales.
 */
export const FINANCING_DOCUMENT_PROFILES: FinancingDocumentProfile[] = [
  {
    id: 'empleado',
    profile: 'Empleado',
    documents: [
      'Carta laboral donde se evidencie el salario y el tiempo de labor (mínimo 1 año de antigüedad), no expedida con más de 1 mes.',
      'Últimas 3 colillas de pago, donde se evidencie efectivamente el pago del monto por concepto de salario de la carta laboral.',
      'Extractos bancarios del último trimestre.',
      'Fotocopia de la cédula de ciudadanía.'
    ]
  },
  {
    id: 'independiente',
    profile: 'Independiente',
    documents: ['RUT o cámara de comercio.', 'Extractos bancarios.', 'Fotocopia de la cédula de ciudadanía al 150 %.']
  },
  {
    id: 'pensionado',
    profile: 'Pensionado',
    documents: ['Certificado pensional.', 'Últimas 3 colillas de pago.', 'Extractos bancarios.', 'Fotocopia de la cédula de ciudadanía al 150 %.']
  }
]

/** Solo se afirma lo documentado: para otra situación laboral, el asesor indica qué documentos aplican. */
export const FINANCING_OTHER_PROFILES_NOTE = 'Si tu situación laboral es otra, tu asesor te indica qué documentos aplican a tu caso.'

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Respuesta de la FAQ «¿Qué documentos necesito?» (HTML sencillo: negrilla por perfil y lista de documentos). Igual en la página y en las ciudades. */
export const FINANCING_DOCUMENTS_FAQ_ANSWER = '<p>Para el estudio de crédito, únicamente la cédula. Se pueden solicitar los siguientes documentos, dependiendo de tu situación laboral.</p>'
  + FINANCING_DOCUMENT_PROFILES.map(p => `<p><strong>${p.profile}:</strong></p><ul>${p.documents.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`).join('')
  + `<p>${esc(FINANCING_OTHER_PROFILES_NOTE)}</p>`

/** Preguntas frecuentes propias de la página. Las respuestas admiten solo enlaces internos y negritas (pasan por el sanitizador de contenido). */
export const FINANCING_FAQS: FinancingFaq[] = [
  {
    id: 'fin-faq-puedo-financiar',
    question: '¿Puedo financiar una cirugía plástica con Planmed?',
    answer: 'Sí. Planmed facilita la financiación de cirugías plásticas y de otros procedimientos médicos y estéticos que realizan las clínicas aliadas. Cada solicitud se evalúa de forma individual y está sujeta a estudio y aprobación.'
  },
  {
    id: 'fin-faq-porcentaje',
    question: '¿Qué porcentaje del procedimiento puedo financiar?',
    answer: `Hasta el ${FINANCING_MAX_PERCENT} % del valor total del procedimiento, sujeto a estudio y aprobación.`
  },
  {
    id: 'fin-faq-reportado',
    question: '¿Puedo solicitar financiación si estoy reportado?',
    answer: 'Puedes presentar tu solicitud: estar reportado en centrales de riesgo no es un bloqueo automático. Tu caso se estudia de forma individual. Se garantiza la aprobación de más del 50 % del valor del procedimiento.'
  },
  {
    id: 'fin-faq-cuota-inicial',
    question: '¿Qué pasa si no tengo todo el dinero de la cuota inicial?',
    answer: 'Tu asesor puede ofrecerte, de forma voluntaria, un estudio de crédito adicional para evaluar si es posible otorgarte una alternativa destinada al pago de la cuota inicial. Solo se realiza si estás de acuerdo, está sujeto a aprobación y no garantiza que se otorgue.'
  },
  {
    id: 'fin-faq-garantizada',
    question: '¿La financiación está garantizada?',
    answer: 'Sí, garantizamos financiar a todas las personas, más del 50 % del valor del procedimiento.'
  },
  {
    id: 'fin-faq-documentos',
    question: '¿Qué documentos necesito?',
    answer: FINANCING_DOCUMENTS_FAQ_ANSWER
  },
  {
    id: 'fin-faq-estudio',
    question: '¿Cómo funciona el estudio de crédito?',
    answer: 'El primer paso para financiar tu cirugía plástica es agendar una cita de valoración, en esta el cirujano te revisa y determina si el procedimiento que quieres es el ideal para tu cuerpo, de acuerdo a este diagnóstico se hace la cotización y el estudio del crédito.'
  },
  {
    id: 'fin-faq-preaprobacion',
    question: '¿Qué ocurre después de la preaprobación?',
    answer: 'Se confirma la aprobación definitiva de la financiación. Una vez confirmada, se reúne la documentación necesaria para el desembolso y se realiza el desembolso a la IPS correspondiente.'
  },
  {
    id: 'fin-faq-preaprobacion-definitiva',
    question: '¿La preaprobación es la aprobación definitiva?',
    answer: 'Sí, financiamos a todas las personas siempre.'
  },
  {
    id: 'fin-faq-cambio-procedimiento',
    question: '¿Qué pasa si el médico indica un procedimiento distinto al que solicité?',
    answer: 'El médico determina cuál es el procedimiento adecuado para ti, y la cotización y el estudio de crédito se hacen sobre ese procedimiento. Planmed no determina médicamente qué cirugía debe realizarse: esa indicación es del médico.'
  },
  {
    id: 'fin-faq-ciudades',
    question: '¿En qué ciudades tienen clínicas aliadas?',
    answer: `Planmed cuenta con clínicas aliadas en ${CITY_LINKS}. Tu asesor te confirma la disponibilidad según el procedimiento que te interesa.`
  },
  {
    id: 'fin-faq-procedimientos',
    question: '¿Qué procedimientos puedo financiar?',
    answer: 'Procedimientos médicos y estéticos que realizan las clínicas aliadas, como las cirugías plásticas. Consulta el <a href="/procedimientos">catálogo de procedimientos</a>; tu asesor te confirma si el que te interesa puede financiarse.'
  },
  {
    id: 'fin-faq-informacion',
    question: '¿Puedo solicitar información antes de iniciar el proceso?',
    answer: 'Sí. Puedes estimar tu cuota en el <a href="/financiacion-cirugia-plastica/#calculadora">simulador</a> y escribirle a un asesor para resolver tus dudas antes de iniciar la solicitud.'
  }
]

export interface FinancingStep { title: string, icon: string, text: string }

/**
 * Las seis etapas del proceso, en el orden comercial confirmado el 2026-12-18: solicitud → valoración médica (el cirujano determina el procedimiento y se
 * hace la cotización) → estudio de crédito → preaprobación → aprobación definitiva (y documentación para el desembolso) → desembolso. La preaprobación no
 * es la aprobación definitiva. Sin tiempos prometidos.
 */
export const FINANCING_STEPS: FinancingStep[] = [
  { title: 'Solicitud y asesoría', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z', text: 'Solicitas la financiación de un procedimiento al diligenciar nuestro formulario. Un asesor se comunica contigo y te indica la documentación que se requiere.' },
  { title: 'Valoración médica', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z', text: 'Agendas tu cita de valoración: el cirujano te revisa y determina cuál es el procedimiento adecuado para ti. Planmed no decide ni aprueba médicamente qué cirugía debe realizarse: esa indicación es del médico. Con ese diagnóstico se hace la cotización.' },
  { title: 'Estudio de crédito', icon: 'M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13', text: 'Planmed realiza el estudio de crédito: evaluación en centrales de riesgo y de la capacidad crediticia.' },
  { title: 'Preaprobación', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', text: 'Si cumples las condiciones, se emite la preaprobación para el procedimiento indicado por el médico. La preaprobación no es la aprobación definitiva.' },
  { title: 'Aprobación definitiva', icon: 'M5 13l4 4L19 7', text: 'Se confirma la aprobación definitiva de la financiación. Confirmada la aprobación, se reúne la documentación necesaria para el desembolso.' },
  { title: 'Desembolso a la IPS', icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z', text: 'Cumplidas las condiciones y confirmada la aprobación, se realiza el desembolso a la IPS correspondiente.' }
]

/** Condiciones que se evalúan para aprobar (distintas de los documentos). */
export const FINANCING_CONDITIONS: string[] = [
  'Valoración médica: el cirujano determina el procedimiento adecuado y, con ese diagnóstico, se hace la cotización.',
  'Estudio de crédito: evaluación en centrales de riesgo y de la capacidad crediticia. Si cumples las condiciones, se emite la preaprobación.',
  'Aprobación definitiva: se confirma después de la preaprobación.',
  'Documentación completa y vigente para el desembolso, una vez confirmada la aprobación definitiva.'
]

export const FINANCING_HIGHLIGHTS: Array<{ title: string, text: string }> = [
  { title: `Hasta el ${FINANCING_MAX_PERCENT} %`, text: 'Del valor total del procedimiento, sujeto a estudio y aprobación.' },
  { title: 'Estudio individual', text: 'Cada solicitud se evalúa por separado; también se estudian personas reportadas.' },
  { title: 'Pago a la IPS', text: 'Cuando se cumplen las condiciones, el desembolso se hace a la IPS que realiza tu procedimiento.' }
]

export const FINANCING_CITIES_INTRO = 'Planmed tiene clínicas aliadas en Medellín, Cali y Barranquilla. Elige una ciudad para ver cómo funciona la financiación allí; tu asesor te confirma la disponibilidad según el procedimiento que te interesa.'
