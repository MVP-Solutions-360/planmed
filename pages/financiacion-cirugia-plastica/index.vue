<template>
  <div>
    <SitePageShell :title="FINANCING_TITLE" :subtitle="FINANCING_SUBTITLE" wide bare>
      <!-- Botón directo al simulador (ancla de esta misma página) -->
      <template #actions>
        <a href="#calculadora" data-testid="go-to-simulator" class="inline-flex items-center gap-3 bg-[#D3A76A] hover:bg-[#e0b97f] text-[#0C2619] px-8 py-4 text-xs font-bold tracking-[0.15em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          Simula tu financiación
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
        </a>
      </template>

      <!-- Secciones de ancho completo que alternan fondo (blanco / verde corporativo) para marcar el paso de una a otra.
           El contenido sale de shared/utils/financingContent.ts (mismo origen que los datos estructurados). -->

      <!-- A · Qué es la financiación de cirugías plásticas con Planmed — blanco -->
      <section aria-labelledby="fin-que-es" class="band bg-white" data-testid="fin-intro">
        <div class="inner grid lg:grid-cols-5 gap-10 lg:gap-14 items-start">
          <div class="lg:col-span-3">
            <h2 id="fin-que-es" class="h2 uppercase">¿Qué es la financiación de cirugías plásticas con Planmed?</h2>
            <p class="prose-p mt-6">Planmed facilita la financiación de procedimientos médicos y estéticos, entre ellos las cirugías plásticas, que realizan las clínicas aliadas (IPS). Planmed no es una clínica ni un prestador médico: acompaña tu solicitud y tu estudio de crédito y, cuando se cumplen las condiciones, el desembolso se hace a la IPS encargada de tu procedimiento.</p>
            <p class="prose-p mt-4">La financiación de cirugías plásticas te permite pagar el procedimiento en cuotas en lugar de reunir todo su valor de una sola vez. Puedes financiar hasta el {{ FINANCING_MAX_PERCENT }} % del valor total del procedimiento, sujeto a estudio y aprobación.</p>
            <a href="#calculadora" class="cta">Estima tu cuota<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg></a>
          </div>
          <ul class="lg:col-span-2 grid gap-6">
            <li v-for="h in highlights" :key="h.title" class="highlight">
              <p class="h3 uppercase !mt-0">{{ h.title }}</p>
              <p class="prose-p text-sm mt-1">{{ h.text }}</p>
            </li>
          </ul>
        </div>
      </section>

      <!-- B · Qué porcentaje puedo financiar — verde -->
      <section aria-labelledby="fin-porcentaje" class="band band-dark bg-[#0C2619]" data-testid="fin-percent">
        <div class="inner grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <h2 id="fin-porcentaje" class="h2 uppercase">¿Qué porcentaje de la cirugía puedo financiar?</h2>
            <p class="prose-p mt-6">Planmed puede financiar hasta el {{ FINANCING_MAX_PERCENT }} % del valor total del procedimiento. Es un máximo, no un monto asegurado: el porcentaje y el monto definitivos se fijan después del estudio y la aprobación.</p>
            <p class="prose-p mt-4">La cuota inicial y el monto definitivo dependen de las condiciones aplicables a cada caso. Para estimar una cuota, usa el simulador.</p>
          </div>
          <div>
            <p class="h3 uppercase mb-3">Ejemplo del límite</p>
            <div class="example" role="group" aria-label="Ejemplo del límite máximo de financiación">
              <div><p class="label">Valor del procedimiento</p><p class="amount">{{ FINANCING_EXAMPLE_PRICE_LABEL }}</p></div>
              <div><p class="label">Monto máximo de financiación ({{ FINANCING_MAX_PERCENT }} %)</p><p class="amount">{{ FINANCING_EXAMPLE_MAX_LABEL }}</p></div>
            </div>
            <p class="fine mt-3">Es solo una referencia del límite máximo; no representa una oferta ni una aprobación.</p>
          </div>
        </div>
      </section>

      <!-- C y D · Personas reportadas y cuota inicial — blanco -->
      <section aria-label="Personas reportadas y cuota inicial" class="band bg-white">
        <div class="inner grid lg:grid-cols-2 gap-8 lg:gap-10">
          <article aria-labelledby="fin-reportado" class="card" data-testid="fin-reported">
            <h2 id="fin-reportado" class="h2 uppercase !text-2xl">¿Puedo solicitar financiación si estoy reportado?</h2>
            <p class="prose-p mt-5">Estar reportado en centrales de riesgo no es, por sí solo, un motivo de rechazo automático. Puedes presentar tu solicitud: se estudia de forma individual y la decisión depende de que cumplas las condiciones del estudio de crédito y de su resultado.</p>
            <p class="prose-p mt-4">Presentar la solicitud no garantiza la aprobación.</p>
          </article>
          <article aria-labelledby="fin-cuota-inicial" class="card" data-testid="fin-down-payment">
            <h2 id="fin-cuota-inicial" class="h2 uppercase !text-2xl">¿Qué pasa si no tengo todo el dinero de la cuota inicial?</h2>
            <p class="prose-p mt-5">Tu asesor puede ofrecerte una alternativa: un estudio de crédito adicional para evaluar si es posible otorgarte una tarjeta de crédito destinada al pago de la cuota inicial.</p>
            <ul class="checks">
              <li>Es voluntaria: solo se realiza si tú estás de acuerdo.</li>
              <li>Requiere un estudio adicional y está sujeta a aprobación.</li>
              <li>No garantiza que la tarjeta se otorgue: no es automática.</li>
            </ul>
          </article>
        </div>
      </section>

      <!-- E · Quiénes pueden solicitar financiación — verde -->
      <section aria-labelledby="fin-quienes" class="band band-dark bg-[#0C2619]" data-testid="fin-who">
        <div class="inner max-w-3xl">
          <h2 id="fin-quienes" class="h2 text-center uppercase">¿Quiénes pueden solicitar financiación?</h2>
          <p class="prose-p mt-6 text-center">Si quieres financiar un procedimiento de los que realizan las clínicas aliadas de Planmed, puedes presentar tu solicitud. También se estudian las solicitudes de personas reportadas en centrales de riesgo.</p>
          <p class="prose-p mt-4 text-center">Cada solicitud se evalúa de forma individual, con base en la documentación que entregues y en el resultado del estudio de crédito. Los requisitos publicados en esta página corresponden a empleados; si tu situación laboral es otra, tu asesor te indica qué documentos aplican a tu caso.</p>
        </div>
      </section>

      <!-- F · Requisitos para solicitar financiación (documentos y condiciones de aprobación) — blanco -->
      <section aria-labelledby="fin-requisitos" class="band bg-white" data-testid="fin-requirements">
        <div class="inner">
          <h2 id="fin-requisitos" class="h2 text-center uppercase">Requisitos para solicitar financiación</h2>
          <h3 class="h3 uppercase text-center mt-8">Documentos para todos los solicitantes</h3>
          <ul class="mt-6 grid gap-8 max-w-xl mx-auto">
            <li v-for="n in docsAll" :key="n.title" class="text-center flex flex-col items-center">
              <h4 class="h3 uppercase">{{ n.title }}</h4>
              <span class="icon" aria-hidden="true"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" :d="n.icon" /></svg></span>
              <p class="prose-p mt-4">{{ n.text }}</p>
            </li>
          </ul>
          <h3 class="h3 uppercase text-center mt-12">Si eres empleado, además</h3>
          <ul class="mt-6 grid md:grid-cols-2 gap-8 lg:gap-10 max-w-4xl mx-auto" data-testid="fin-docs-employees">
            <li v-for="n in docsEmployees" :key="n.title" class="text-center flex flex-col items-center">
              <h4 class="h3 uppercase">{{ n.title }}</h4>
              <span class="icon" aria-hidden="true"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" :d="n.icon" /></svg></span>
              <p class="prose-p mt-4">{{ n.text }}</p>
              <ul v-if="n.notes" class="prose-p mt-4 list-disc list-inside text-left">
                <li v-for="note in n.notes" :key="note">{{ note }}</li>
              </ul>
            </li>
          </ul>
          <p class="prose-p text-center mt-8 max-w-3xl mx-auto" data-testid="fin-docs-other">{{ FINANCING_OTHER_PROFILES_NOTE }}</p>
          <div class="card mt-12 max-w-3xl mx-auto">
            <h3 class="h3 uppercase !mt-0">Condiciones de aprobación</h3>
            <ul class="checks">
              <li v-for="c in conditions" :key="c">{{ c }}</li>
            </ul>
            <p class="fine mt-4">La preaprobación no es la aprobación definitiva, y ninguna etapa garantiza la financiación antes de completarse; cumplir los requisitos no la garantiza.</p>
          </div>
        </div>
      </section>

      <!-- G · Cómo funciona el proceso (6 etapas) — verde -->
      <section aria-labelledby="fin-como" class="band band-dark bg-[#0C2619]" data-testid="fin-process">
        <div class="inner">
          <h2 id="fin-como" class="h2 text-center uppercase">¿Cómo funciona el proceso?</h2>
          <ol class="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-8">
            <li v-for="(s, i) in steps" :key="s.title" class="text-center flex flex-col items-center">
              <span class="step-n" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
              <h3 class="h3 uppercase">{{ s.title }}</h3>
              <span class="icon" aria-hidden="true"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" :d="s.icon" /></svg></span>
              <p class="prose-p mt-4">{{ s.text }}</p>
            </li>
          </ol>
          <p class="fine text-center mt-10">La preaprobación no es la aprobación definitiva. Los tiempos de cada etapa dependen de cada caso; no se garantizan plazos de respuesta ni desembolsos inmediatos.</p>
        </div>
      </section>

      <!-- 3 · ¿Cómo financiamos? (video) — blanco -->
      <section aria-labelledby="fin-video" class="band bg-white">
        <div class="inner">
          <h2 id="fin-video" class="h2 text-center uppercase">¿Cómo financiamos?</h2>
          <div class="video mt-8">
            <iframe :src="aboutYoutubeEmbedUrl('NnAkWAmmK4A')" title="Planmed: requisitos de financiación" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe>
          </div>
        </div>
      </section>

      <!-- 4 · Simula tu financiación — verde (título y ventajas). El ancla #calculadora está en este contenedor, que se dibuja en el servidor:
           así /financiacion-cirugia-plastica/#calculadora funciona aunque el simulador (solo navegador) cargue después. -->
      <section id="calculadora" aria-labelledby="fin-simulador" class="band band-dark bg-[#0C2619] scroll-mt-20 !pb-12 md:!pb-16" data-testid="financing-simulator">
        <div class="inner">
          <h2 id="fin-simulador" class="h2 text-center uppercase">Simula tu financiación</h2>
          <p class="prose-p text-center mt-3">Explora opciones de financiación flexibles y encuentra el plan que se adapta a ti.</p>
          <ul class="mt-8 grid sm:grid-cols-3 gap-6 text-center">
            <li v-for="b in benefits" :key="b.title">
              <h3 class="h3 uppercase">{{ b.title }}</h3>
              <p class="prose-p text-sm mt-1">{{ b.text }}</p>
            </li>
          </ul>
        </div>
      </section>

      <!-- El simulador, tal como estaba — blanco -->
      <section aria-label="Simulador de cuota" class="band bg-white">
        <div class="inner">
          <ClientOnly>
            <SimulatorPanel />
            <template #fallback>
              <div class="h-96 bg-white border border-[#e5e2e1] animate-pulse" aria-hidden="true"></div>
            </template>
          </ClientOnly>
        </div>
      </section>

      <!-- Ciudades con clínicas aliadas (enlaces a las páginas por ciudad; sin nombrar clínicas) -->
      <SeoCitiesBlock title="¿Dónde se realizan los procedimientos?" heading-id="fin-ciudades" :intro="FINANCING_CITIES_INTRO" />

      <!-- H · Preguntas frecuentes propias de la página (shared/utils/financingContent.ts) — verde, con el acordeón sobre tarjeta blanca -->
      <section aria-labelledby="fin-faq" class="band band-dark bg-[#0C2619]" data-testid="fin-faq">
        <div class="inner max-w-3xl">
          <h2 id="fin-faq" class="h2 text-center mb-8 md:mb-10 uppercase">Preguntas frecuentes sobre la financiación de cirugías plásticas</h2>
          <div class="bg-white px-5 md:px-8 py-2">
            <AboutFaqAccordion :faqs="faqs" id-prefix="fin-faq" />
          </div>
          <p class="text-center mt-8">
            <NuxtLink to="/procedimientos" class="text-[#D3A76A] underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Ver procedimientos</NuxtLink>
          </p>
        </div>
      </section>
    </SitePageShell>

    <!-- Contacto: los mismos datos de /nosotros -->
    <AboutContactSection :contact="content.contact" />
  </div>
</template>

<script setup lang="ts">
// Página «Financiación de cirugías plásticas»: contenido propio (shared/utils/financingContent.ts), video entregado por Planmed y el simulador de cuota
// (sin cambios). El contacto se comparte con /nosotros. Las preguntas frecuentes ya NO vienen de /admin/nosotros: son propias de esta página para que
// el texto visible y los datos estructurados coincidan y respeten las reglas comerciales (hasta 80 %, sin promesas de aprobación ni de tiempos).
import { computed } from 'vue'
import { useFetch, useHead, useSiteConfig } from '#imports'
import { aboutDefaultContent, aboutPublicView, aboutYoutubeEmbedUrl, type AboutContent } from '#shared/utils/aboutContent'
import { FINANCING_DESCRIPTION, FINANCING_PATH, FINANCING_SEO_TITLE, FINANCING_SUBTITLE, FINANCING_TITLE, financingStructuredData } from '#shared/utils/financingSeo'
import {
  FINANCING_CITIES_INTRO, FINANCING_CONDITIONS, FINANCING_DOCUMENTS, FINANCING_EXAMPLE_MAX_LABEL, FINANCING_EXAMPLE_PRICE_LABEL,
  FINANCING_FAQS, FINANCING_HIGHLIGHTS, FINANCING_MAX_PERCENT, FINANCING_OTHER_PROFILES_NOTE, FINANCING_STEPS
} from '#shared/utils/financingContent'

const steps = FINANCING_STEPS
const docsAll = FINANCING_DOCUMENTS.filter(d => d.audience === 'todos')
const docsEmployees = FINANCING_DOCUMENTS.filter(d => d.audience === 'empleados')
const conditions = FINANCING_CONDITIONS
const highlights = FINANCING_HIGHLIGHTS
const faqs = FINANCING_FAQS

const benefits = [
  { title: 'Planes flexibles', text: 'Elige el plazo que mejor se ajuste a ti.' },
  { title: 'Seguro y confiable', text: 'Tus datos están protegidos.' },
  { title: 'Asesor personal', text: 'Un asesor te acompaña en cada paso.' }
]

const { data } = await useFetch<AboutContent>('/api/public/about', { key: 'about-page', default: () => aboutPublicView(aboutDefaultContent()) })
const content = computed<AboutContent>(() => data.value ?? aboutPublicView(aboutDefaultContent()))

// SEO: frase objetivo «Financiación de cirugías plásticas» en título, H1, introducción y preguntas; canonical/og:url con el origen del sitio configurado
// (mismo criterio que el resto de páginas) y datos estructurados solo con lo que la página muestra (ver shared/utils/financingSeo.ts).
const origin = String(useSiteConfig().url ?? '').replace(/\/+$/, '')
usePublicSeo({ title: FINANCING_SEO_TITLE, description: FINANCING_DESCRIPTION, path: FINANCING_PATH })
useHead({
  script: [{ type: 'application/ld+json', innerHTML: financingStructuredData(origin, faqs) }]
})
</script>

<style scoped>
/* Secciones de ancho completo con fondo alterno */
.band { padding: 4rem 1.5rem; }
@media (min-width: 768px) { .band { padding: 6rem 3rem; } }
.inner { max-width: 1200px; margin: 0 auto; }
.h2 { font-family: var(--font-serif, serif); font-size: 1.75rem; line-height: 1.2; font-weight: 500; color: #0C2619; }
.h3 { font-size: .875rem; font-weight: 700; letter-spacing: .12em; color: #4c4546; margin-top: .25rem; }
.step-n { font-size: 10px; font-weight: 700; letter-spacing: .2em; color: #D3A76A; margin-bottom: .5rem; }
.icon { display: inline-flex; align-items: center; justify-content: center; width: 3rem; height: 3rem; margin-top: 1rem; border: 1.5px solid #D3A76A; border-radius: 9999px; color: #0C2619; }
.prose-p { color: #4b5563; font-weight: 300; font-size: 1rem; line-height: 1.7; }
.video { position: relative; width: 100%; aspect-ratio: 16 / 9; background: #000; overflow: hidden; box-shadow: 0 0 0 1px rgb(211 167 106 / .3); }
.video iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }

/* Variante sobre verde corporativo */
.band-dark .h2, .band-dark .h3 { color: #fff; }
.band-dark .prose-p { color: rgb(255 255 255 / .8); }
.band-dark .icon { color: #D3A76A; }

/* Tarjetas de contenido (sobre blanco) y datos destacados */
.card { background: #fcf9f8; border: 1px solid #e5e2e1; padding: 1.75rem; }
.band-dark .card { background: #fff; border-color: transparent; }
.band-dark .card .h3, .band-dark .card .prose-p { color: #0C2619; }
.band-dark .card .prose-p { color: #4b5563; }
.highlight { border-left: 3px solid #D3A76A; padding: .25rem 0 .25rem 1rem; }
.example { display: grid; gap: 1px; background: rgb(211 167 106 / .5); border: 1px solid rgb(211 167 106 / .5); }
.example > div { background: #fff; padding: 1.25rem 1.5rem; }
.example .label { font-size: .75rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #4c4546; }
.example .amount { font-family: var(--font-serif, serif); font-size: 2rem; line-height: 1.2; color: #0C2619; }
.checks { list-style: none; padding: 0; margin: 1rem 0 0; display: grid; gap: .6rem; }
.checks li { position: relative; padding-left: 1.6rem; color: #4b5563; font-weight: 300; line-height: 1.6; }
.checks li::before { content: ''; position: absolute; left: 0; top: .55rem; width: .6rem; height: .6rem; border-radius: 9999px; background: #D3A76A; }
.cta { display: inline-flex; align-items: center; gap: .75rem; margin-top: 2rem; padding: 1rem 2rem; background: #D3A76A; color: #0C2619; font-size: .75rem; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; transition: background-color .2s; }
.cta:hover { background: #e0b97f; }
.cta:focus-visible { outline: 2px solid #0C2619; outline-offset: 4px; }
.band-dark .cta:focus-visible { outline-color: #fff; }
.fine { font-size: .875rem; line-height: 1.6; color: #6b7280; font-weight: 300; }
.band-dark .fine { color: rgb(255 255 255 / .7); }
</style>
