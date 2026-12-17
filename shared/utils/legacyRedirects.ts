// Redirecciones 301 desde las URL del WordPress anterior de planmed.com.co hacia sus equivalentes en esta web. Módulo PURO (sin imports).
//
// Solo se redirige donde existe una página equivalente. Lo que no tiene destino claro (artículos del blog, páginas por asesora, variantes
// «agenda tu cita») NO se redirige a la portada: Google lo trata como error 404 suave. Ver documentacion/ (migración SEO).

const CUIDADOS = '/recomendaciones/recomendaciones-cuidados-de-cirugias-2'
const REVISION = '/recomendaciones/recomendaciones-para-cita-de-revision'

export const LEGACY_REDIRECTS: Record<string, string> = {
  // Procedimientos
  '/liposuccion': '/procedimientos/liposuccion',
  '/lipotransferencia': '/procedimientos/lipotransferencia',
  '/mamoplastia-de-aumento': '/procedimientos/mamoplastia',
  '/pexia-mamaria': '/procedimientos/pexia-mamaria',
  '/pexia-mamaria/conoce-nuestra-exclusiva-tecnica-de-cunas': '/procedimientos/pexia-mamaria',
  '/rinoplastia': '/procedimientos',
  '/microimplante-capilar': '/procedimientos',
  '/que-es-planmed/abdominoplastia': '/procedimientos',
  '/servicios/catalogo-planmed': '/procedimientos',
  // Cuidados posoperatorios
  '/cuidado-retiro-de-biopolimeros': `${CUIDADOS}/cuidado-retiro-de-biopolimeros`,
  '/cuidado-de-abdominoplastia': `${CUIDADOS}/cuidado-de-abdominoplastia`,
  '/cuidado-de-bichectomia': `${CUIDADOS}/cuidado-de-bichectomia`,
  '/cuidado-de-blefaroplastia': `${CUIDADOS}/cuidado-de-blefaroplastia`,
  '/cuidado-de-ginecomastia': `${CUIDADOS}/cuidado-de-ginecomastia`,
  '/cuidado-de-gluteoplastia': `${CUIDADOS}/cuidado-de-gluteoplastia`,
  '/cuidado-de-mamoplastia': `${CUIDADOS}/cuidado-de-mamoplastia`,
  '/cuidado-de-rinoplastia': `${CUIDADOS}/cuidado-de-rinoplastia`,
  '/recomendaciones-cuidados-de-cirugias/cuidado-de-rinoplastia': `${CUIDADOS}/cuidado-de-rinoplastia`,
  '/cuidado-de-ritidoplastia': `${CUIDADOS}/cuidado-de-ritidoplastia`,
  '/cuidado-de-cierre-de-puntos': `${CUIDADOS}/cuidado-de-cierre-de-puntos`,
  '/cuidado-de-lipotransferencia': '/recomendaciones/cuidados/lipotransferencia',
  '/recomendaciones-cuidados-de-cirugias': CUIDADOS,
  // Revisiones y prequirúrgicas
  '/revision-mamoplastia': `${REVISION}/recomendaciones-para-revision-de-mamoplastia-de-aumento`,
  '/revision-mastopexia': `${REVISION}/revision-mastopexia`,
  '/revision-liposuccion': `${REVISION}/revision-liposuccion`,
  '/revision-abdominoplastia': `${REVISION}/revision-abdominoplastia`,
  '/revision-rinoplastia': `${REVISION}/revision-rinoplastia`,
  '/revision-otoplastia': `${REVISION}/revision-otoplastia`,
  '/revision-blefaroplastia': `${REVISION}/revision-blefaroplastia`,
  '/recomendaciones-prequirurgicas': `${REVISION}/recomendaciones-prequirurgicas`,
  '/recomendaciones-para-cita-de-revision': REVISION,
  // Institucional
  '/nosotros/quienes-somos': '/quienes-somos',
  '/que-es-planmed': '/nosotros',
  '/contacto': '/nosotros',
  // La página «INICIO» (ID 9) del WordPress está comprometida: no se conserva su contenido.
  '/nosotros/credito-prestamo-cirugia-plastica': '/informacion-precontractual',
  '/antes-y-despues': '/testimonios/antes-y-despues',
  '/nuestros-pacientes': '/testimonios',
  '/preaprobado': '/estudio-de-creditos',
  // La página de financiación pasó de /financiacion a /financiacion-cirugia-plastica (frase objetivo de SEO): la URL anterior y la del WordPress redirigen allí.
  '/financiacion': '/financiacion-cirugia-plastica/',
  '/financiacion/paso-a-paso-de-como-solicitar-el-credito-para-la-financiacion': '/financiacion-cirugia-plastica/',
  '/politicas-y-proteccion-de-datos-personales': '/politica-datos-personales',
  '/politica-de-privacidad': '/politica-datos-personales',
  '/programa-de-remision-de-pacientes': '/testimonios/programa-de-referidos',
  '/nosotros/programa-de-remision-de-pacientes-2': '/testimonios/programa-de-referidos'
}

/** Normaliza (minúsculas, sin «/» final ni dobles) y devuelve el destino, o null si la ruta no es una URL antigua. */
export function legacyRedirectTarget(pathname: string): string | null {
  const clean = pathname.toLowerCase().replace(/\/{2,}/g, '/').replace(/\/+$/, '')
  if (!clean) return null
  return Object.prototype.hasOwnProperty.call(LEGACY_REDIRECTS, clean) ? LEGACY_REDIRECTS[clean]! : null
}
