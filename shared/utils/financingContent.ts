// Contenido de la página «Financiación de cirugías plásticas» (/financiacion-cirugia-plastica). Módulo PURO (sin imports): lo usan la página, los datos
// estructurados y las pruebas, de modo que el texto visible y el JSON-LD salen siempre de la misma fuente.
//
// Reglas comerciales que este contenido respeta (no cambiarlas sin validación del negocio):
//  · Planmed financia HASTA el 80 % del valor total del procedimiento, sujeto a estudio y aprobación. Nunca se comunica otro porcentaje.
//  · Estar reportado en centrales de riesgo no es un bloqueo automático; tampoco se promete aprobación.
//  · La tarjeta de crédito para la cuota inicial es una alternativa VOLUNTARIA, con estudio adicional y no garantizada.
//  · Clínicas aliadas en Medellín, Cali y Barranquilla (sin nombrar clínicas ni ampliar la cobertura más allá de esas tres ciudades).
//  · Planmed facilita la financiación; los procedimientos los realizan las IPS. No se publican tasas, plazos, cuotas ni tiempos de respuesta.

export const FINANCING_MAX_PERCENT = 80

const cop = (n: number): string => `$${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`

/** Ejemplo del límite: se calcula a partir del porcentaje máximo para que no se desalinee. */
export const FINANCING_EXAMPLE_PRICE = 10_000_000
export const FINANCING_EXAMPLE_MAX = (FINANCING_EXAMPLE_PRICE * FINANCING_MAX_PERCENT) / 100
export const FINANCING_EXAMPLE_PRICE_LABEL = cop(FINANCING_EXAMPLE_PRICE)
export const FINANCING_EXAMPLE_MAX_LABEL = cop(FINANCING_EXAMPLE_MAX)

export interface FinancingFaq { id: string, question: string, answer: string }

const CITY_LINKS = '<a href="/financiacion-cirugia-plastica/medellin">Medellín</a>, <a href="/financiacion-cirugia-plastica/cali">Cali</a> y <a href="/financiacion-cirugia-plastica/barranquilla">Barranquilla</a>'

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
    answer: `Hasta el ${FINANCING_MAX_PERCENT} % del valor total del procedimiento, sujeto a estudio y aprobación. Por ejemplo, en un procedimiento de ${FINANCING_EXAMPLE_PRICE_LABEL} el monto máximo de financiación sería de ${FINANCING_EXAMPLE_MAX_LABEL}. La cuota inicial y el monto definitivo dependen de las condiciones aplicables a tu caso.`
  },
  {
    id: 'fin-faq-reportado',
    question: '¿Puedo solicitar financiación si estoy reportado?',
    answer: 'Puedes presentar tu solicitud: estar reportado en centrales de riesgo no es un bloqueo automático. Tu caso se estudia de forma individual y la decisión depende de que cumplas las condiciones del estudio de crédito y de su resultado. Presentar la solicitud no garantiza la aprobación.'
  },
  {
    id: 'fin-faq-cuota-inicial',
    question: '¿Qué pasa si no tengo todo el dinero de la cuota inicial?',
    answer: 'Tu asesor puede ofrecerte, de forma voluntaria, un estudio de crédito adicional para evaluar si es posible otorgarte una tarjeta de crédito destinada al pago de la cuota inicial. Solo se realiza si estás de acuerdo, está sujeto a aprobación y no garantiza que la tarjeta se otorgue.'
  },
  {
    id: 'fin-faq-garantizada',
    question: '¿La financiación está garantizada?',
    answer: 'No. Toda financiación está sujeta al estudio de crédito y a su aprobación. El resultado no puede asegurarse antes de que el estudio se complete.'
  },
  {
    id: 'fin-faq-documentos',
    question: '¿Qué documentos necesito?',
    answer: 'Cédula de ciudadanía. Si eres empleado, además: carta laboral donde se evidencie el salario y el tiempo de labor (mínimo 1 año de antigüedad; no expedida con más de 1 mes) y las 3 últimas colillas de pago. Si tu situación laboral es otra, los documentos pueden ser distintos: tu asesor te indica cuáles aplican a tu caso.'
  },
  {
    id: 'fin-faq-estudio',
    question: '¿Cómo funciona el estudio de crédito?',
    answer: 'Con la documentación completa, Planmed realiza el estudio financiero: evaluación en centrales de riesgo y de la capacidad crediticia. Si cumples las condiciones, emite una preaprobación para el procedimiento solicitado. El resultado depende de ese análisis y no se prometen tiempos de respuesta.'
  },
  {
    id: 'fin-faq-preaprobacion',
    question: '¿Qué ocurre después de la preaprobación?',
    answer: 'Realizas la valoración médica y el médico determina cuál es el procedimiento adecuado para ti. Con ese resultado se confirma la aprobación definitiva de la financiación. Una vez cumplidas las condiciones y confirmada la aprobación, se realiza el desembolso a la IPS correspondiente.'
  },
  {
    id: 'fin-faq-preaprobacion-definitiva',
    question: '¿La preaprobación es la aprobación definitiva?',
    answer: 'No. La preaprobación la emite Planmed tras el estudio financiero y corresponde al procedimiento solicitado. La aprobación definitiva se confirma después de la valoración médica, considerando su resultado.'
  },
  {
    id: 'fin-faq-cambio-procedimiento',
    question: '¿Qué pasa si el médico indica un procedimiento distinto al que solicité?',
    answer: 'Si el procedimiento indicado por el médico coincide con el preaprobado, se mantiene la evaluación inicial. Si el médico determina que debe realizarse uno diferente, las condiciones de financiación pueden cambiar y se revisan antes de confirmar la aprobación definitiva. Planmed no determina médicamente qué cirugía debe realizarse: esa indicación es del médico.'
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
 * Las seis etapas del proceso, en el orden comercial confirmado: solicitud → estudio financiero y preaprobación → valoración médica → indicación del
 * médico → aprobación definitiva → desembolso. La valoración médica es POSTERIOR a la preaprobación (no un requisito previo) y la preaprobación no es la
 * aprobación definitiva. Sin tiempos prometidos.
 */
export const FINANCING_STEPS: FinancingStep[] = [
  { title: 'Solicitud y asesoría', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z', text: 'Solicitas la financiación de un procedimiento al diligenciar nuestro formulario. Un asesor se comunica contigo y te indica la documentación que se requiere.' },
  { title: 'Estudio financiero y preaprobación', icon: 'M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13', text: 'Con la documentación completa, Planmed realiza el estudio financiero: evaluación en centrales de riesgo y de la capacidad crediticia. Si cumples las condiciones, emite una preaprobación para el procedimiento solicitado.' },
  { title: 'Valoración médica', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z', text: 'Con la preaprobación, realizas la valoración médica con el especialista.' },
  { title: 'Indicación del médico', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', text: 'El médico determina cuál es el procedimiento adecuado para ti. Planmed no decide ni aprueba médicamente qué cirugía debe realizarse: esa indicación es del médico.' },
  { title: 'Aprobación definitiva', icon: 'M5 13l4 4L19 7', text: 'Se confirma la aprobación definitiva de la financiación considerando el resultado de la valoración. Si el procedimiento indicado coincide con el preaprobado, se mantiene la evaluación inicial. Si el médico indica uno diferente, las condiciones de financiación pueden cambiar y se revisan antes de confirmarla.' },
  { title: 'Desembolso a la IPS', icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z', text: 'Cumplidas las condiciones y confirmada la aprobación, se realiza el desembolso a la IPS correspondiente.' }
]

export interface FinancingNeed { title: string, icon: string, text: string, notes?: string[], audience: 'todos' | 'empleados' }

/**
 * Documentos que Planmed publica hoy (texto vigente de la página; no se agregan ni se quitan requisitos).
 * La carta laboral y las colillas de pago solo tienen sentido para quien es EMPLEADO. Los documentos de otros perfiles laborales
 * NO están documentados: PENDIENTE DE VALIDACIÓN COMERCIAL. Hasta entonces la página no afirma que se reciban esas solicitudes
 * ni que tengan requisitos equivalentes: remite al asesor.
 */
export const FINANCING_DOCUMENTS: FinancingNeed[] = [
  { title: 'Cédula de ciudadanía', icon: 'M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2', text: 'Para los trámites de estudio de viabilidad y consulta en centrales de riesgo, agenda de citas y procedimientos.', audience: 'todos' },
  { title: 'Carta laboral', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z', text: 'Donde se evidencie el salario y el tiempo de labor (mínimo 1 año de antigüedad de labor).', notes: ['No expedida con más de 1 mes'], audience: 'empleados' },
  { title: 'Colillas de pago', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', text: '3 últimas colillas de pago, donde se evidencie efectivamente el pago del monto por concepto de salario de la carta laboral.', audience: 'empleados' }
]

/** Condiciones que se evalúan para aprobar (distintas de los documentos). */
/** Solo se afirma lo documentado: los requisitos publicados corresponden a empleados; para cualquier otro perfil decide el asesor. */
export const FINANCING_OTHER_PROFILES_NOTE = 'Si no eres empleado, los documentos que se solicitan pueden ser distintos. Tu asesor te indica cuáles aplican a tu caso y si tu situación laboral puede estudiarse.'

export const FINANCING_CONDITIONS: string[] = [
  'Estudio financiero: evaluación en centrales de riesgo y de la capacidad crediticia. Si cumples las condiciones, se emite la preaprobación.',
  'Documentación completa y vigente para pasar a estudio.',
  'Valoración médica posterior a la preaprobación: el médico determina el procedimiento adecuado.',
  'Aprobación definitiva: si el médico indica un procedimiento distinto al preaprobado, las condiciones de financiación pueden cambiar y se revisan antes de confirmarla.'
]

export const FINANCING_HIGHLIGHTS: Array<{ title: string, text: string }> = [
  { title: `Hasta el ${FINANCING_MAX_PERCENT} %`, text: 'Del valor total del procedimiento, sujeto a estudio y aprobación.' },
  { title: 'Estudio individual', text: 'Cada solicitud se evalúa por separado; también se estudian personas reportadas.' },
  { title: 'Pago a la IPS', text: 'Cuando se cumplen las condiciones, el desembolso se hace a la IPS que realiza tu procedimiento.' }
]

export const FINANCING_CITIES_INTRO = 'Planmed tiene clínicas aliadas en Medellín, Cali y Barranquilla. Elige una ciudad para ver cómo funciona la financiación allí; tu asesor te confirma la disponibilidad según el procedimiento que te interesa.'
