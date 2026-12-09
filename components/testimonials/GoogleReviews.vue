<template>
  <!-- Opiniones de Google Maps (única sección de opiniones de /testimonios). Se consulta a Google desde el servidor (/api/public/google-reviews) SOLO cuando
       la sección entra en pantalla, para no generar costo por visitas que no llegan hasta aquí. Sin opiniones ficticias en ningún estado. -->
  <section ref="root" class="mb-20" aria-labelledby="google-reviews-title" data-testid="google-reviews">
    <p class="text-[11px] font-bold tracking-[0.15em] text-[#848484] uppercase mb-4">Desde <span translate="no" class="normal-case tracking-normal font-normal text-xs text-[#5E5E5E]">Google Maps</span></p>
    <!-- Título y acciones: en pantallas pequeñas y medianas los botones van debajo del título (apilados en móvil muy estrecho); desde lg, a su derecha. -->
    <div class="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-8 mb-6">
      <h2 id="google-reviews-title" class="font-serif text-3xl md:text-4xl font-medium leading-tight text-black max-w-3xl">Opiniones de nuestros clientes</h2>
      <div class="flex flex-col min-[420px]:flex-row min-[420px]:flex-wrap gap-3 lg:shrink-0" data-testid="google-reviews-actions-top">
        <a :href="GOOGLE_WRITE_REVIEW_URL" target="_blank" rel="noopener noreferrer" data-testid="google-write-review-top"
          class="px-6 py-3 text-center text-[11px] font-bold tracking-[0.15em] uppercase bg-[#0C2619] text-white border border-[#0C2619] hover:bg-[#153a28] transition-colors">Escribir una opinión</a>
        <a v-if="data?.mapsUrl" :href="data.mapsUrl" target="_blank" rel="noopener noreferrer" data-testid="google-view-maps-top"
          class="px-6 py-3 text-center text-[11px] font-bold tracking-[0.15em] uppercase border border-[#0C2619] text-[#0C2619] hover:bg-[#0C2619] hover:text-white transition-colors">Ver en <span translate="no">Google Maps</span></a>
      </div>
    </div>

    <!-- Calificación general (solo con los datos que Google envió) -->
    <div v-if="data && (data.rating || data.total)" class="flex flex-wrap items-center gap-x-4 gap-y-2 mb-8" data-testid="google-reviews-summary">
      <template v-if="data.rating">
        <span class="font-serif text-4xl font-medium text-[#0C2619]" data-testid="google-reviews-rating">{{ ratingLabel }}</span>
        <span class="relative inline-block text-2xl leading-none" role="img" :aria-label="`Calificación ${ratingLabel} de 5`">
          <span aria-hidden="true" class="text-[#e5e2e1]">★★★★★</span>
          <span aria-hidden="true" class="absolute left-0 top-0 overflow-hidden whitespace-nowrap text-[#D3A76A]" :style="{ width: `${(data.rating / 5) * 100}%` }">★★★★★</span>
        </span>
      </template>
      <span v-if="data.total" class="text-gray-600 font-light" data-testid="google-reviews-total">{{ totalLabel }}</span>
      <span class="text-sm text-gray-500 font-light">· Opiniones de <span translate="no" class="font-normal text-[#5E5E5E]">Google Maps</span></span>
    </div>

    <!-- Cargando -->
    <div v-if="state === 'idle' || state === 'loading'" class="grid md:grid-cols-3 gap-6" aria-busy="true" role="status" data-testid="google-reviews-loading">
      <span class="sr-only">Cargando opiniones…</span>
      <div v-for="n in 3" :key="n" class="bg-white border border-[#e5e2e1] p-8 animate-pulse" aria-hidden="true">
        <div class="h-4 w-1/2 bg-[#e5e2e1] mb-4"></div>
        <div class="h-3 w-full bg-[#eeebea] mb-2"></div>
        <div class="h-3 w-5/6 bg-[#eeebea] mb-2"></div>
        <div class="h-3 w-2/3 bg-[#eeebea]"></div>
      </div>
    </div>

    <!-- Opiniones disponibles -->
    <div v-else-if="state === 'ok' && data && data.reviews.length" data-testid="google-reviews-list">
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article v-for="(r, i) in data.reviews" :key="i" class="flex flex-col bg-white border border-[#e5e2e1] border-t-4 border-t-[#D3A76A] p-6 md:p-8" data-testid="google-review">
          <header class="flex items-center gap-3 mb-4">
            <img v-if="r.photoUrl" :src="r.photoUrl" alt="" width="40" height="40" loading="lazy" referrerpolicy="no-referrer" class="w-10 h-10 rounded-full object-cover shrink-0 bg-[#eeebea]" />
            <div class="min-w-0">
              <p v-if="r.authorName" class="font-semibold text-[#0C2619] leading-snug break-words">
                <a v-if="r.authorUrl" :href="r.authorUrl" target="_blank" rel="noopener noreferrer nofollow" class="hover:underline">{{ r.authorName }}</a>
                <template v-else>{{ r.authorName }}</template>
              </p>
              <p v-if="r.relativeTime" class="text-sm text-gray-500 font-light">{{ r.relativeTime }}</p>
            </div>
          </header>
          <p v-if="r.rating" class="mb-3 text-lg leading-none" role="img" :aria-label="`${r.rating} de 5 estrellas`">
            <span aria-hidden="true" class="text-[#D3A76A]">{{ '★'.repeat(r.rating) }}</span><span aria-hidden="true" class="text-[#e5e2e1]">{{ '★'.repeat(5 - r.rating) }}</span>
          </p>
          <p v-if="r.text" class="text-gray-700 font-light leading-relaxed whitespace-pre-line break-words">{{ r.text }}</p>
          <footer class="mt-auto pt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <span translate="no" class="font-normal text-[#5E5E5E]">Google Maps</span>
            <span v-if="r.translated">· Traducida por Google</span>
            <a v-if="r.url" :href="r.url" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2 hover:text-[#0C2619]">Ver reseña</a>
            <a v-if="r.flagUrl" :href="r.flagUrl" target="_blank" rel="noopener noreferrer nofollow" class="underline underline-offset-2 hover:text-[#0C2619]">Reportar</a>
          </footer>
        </article>
      </div>
      <p class="mt-4 text-xs text-gray-500 font-light">Opiniones publicadas por usuarios en <span translate="no" class="font-normal text-[#5E5E5E]">Google Maps</span>. Mostramos hasta 5, ordenadas por relevancia según Google.</p>
    </div>

    <!-- Sin opiniones, respuesta incompleta o errores: mensaje claro, sin contenido ficticio -->
    <div v-else class="bg-white border border-dashed border-gray-300 p-8 text-center text-gray-600 font-light" role="status" :data-testid="`google-reviews-${state}`">
      <p v-if="state === 'config'">Las opiniones de Google no están disponibles por el momento.</p>
      <p v-else-if="state === 'error'">No pudimos cargar las opiniones de Google en este momento.</p>
      <p v-else>Aún no hay opiniones de Google disponibles para mostrar.</p>
      <button v-if="state === 'error'" type="button" class="mt-4 px-6 py-3 text-[11px] font-bold tracking-[0.15em] uppercase border border-[#0C2619] text-[#0C2619] hover:bg-[#0C2619] hover:text-white transition-colors" @click="load()">Reintentar</button>
    </div>

    <!-- Acciones (enlaces fijos: no dependen de que Google responda) -->
    <div class="mt-8 flex flex-col min-[420px]:flex-row min-[420px]:flex-wrap gap-3">
      <a :href="GOOGLE_WRITE_REVIEW_URL" target="_blank" rel="noopener noreferrer" data-testid="google-write-review"
        class="px-6 py-3 text-center text-[11px] font-bold tracking-[0.15em] uppercase bg-[#0C2619] text-white border border-[#0C2619] hover:bg-[#153a28] transition-colors">Escribir una opinión</a>
      <a v-if="data?.mapsUrl" :href="data.mapsUrl" target="_blank" rel="noopener noreferrer" data-testid="google-view-maps"
        class="px-6 py-3 text-center text-[11px] font-bold tracking-[0.15em] uppercase border border-[#0C2619] text-[#0C2619] hover:bg-[#0C2619] hover:text-white transition-colors">Ver en <span translate="no">Google Maps</span></a>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { GOOGLE_WRITE_REVIEW_URL, type GoogleReviewsResult } from '#shared/utils/googleReviews'

type State = 'idle' | 'loading' | 'ok' | 'empty' | 'error' | 'config'

const root = ref<HTMLElement | null>(null)
const state = ref<State>('idle')
const data = ref<GoogleReviewsResult | null>(null)
let observer: IntersectionObserver | null = null
let started = false

const ratingLabel = computed(() => (data.value ? data.value.rating.toFixed(1).replace('.', ',') : ''))
const totalLabel = computed(() => {
  const n = data.value?.total ?? 0
  return `${n.toLocaleString('es-CO')} ${n === 1 ? 'opinión' : 'opiniones'}`
})

async function load() {
  state.value = 'loading'
  try {
    const res = await $fetch<GoogleReviewsResult>('/api/public/google-reviews', { retry: 0 }) // sin reintento automático: cada intento factura una consulta a Google
    data.value = res
    state.value = res.reviews.length ? 'ok' : 'empty'
  } catch (e: any) {
    data.value = null
    const reason = e?.data?.data?.reason ?? e?.data?.reason
    state.value = reason === 'not_configured' || reason === 'config' ? 'config' : 'error'
  }
}

// Una sola consulta por visita, y solo cuando la sección está cerca de verse.
function start() {
  if (started) return
  started = true
  observer?.disconnect()
  load()
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined' || !root.value) return start()
  observer = new IntersectionObserver((entries) => { if (entries.some(e => e.isIntersecting)) start() }, { rootMargin: '200px' })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>
