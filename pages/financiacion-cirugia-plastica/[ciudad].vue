<template>
  <div class="bg-[#fcf9f8] text-[#1c1b1b] font-sans">
    <section class="bg-[#0C2619] text-white px-6 py-16 md:py-24">
      <div class="max-w-[1000px] mx-auto">
        <nav aria-label="Ruta de navegación" class="text-xs tracking-wider uppercase text-white/70 mb-6">
          <NuxtLink to="/">Inicio</NuxtLink> / <NuxtLink to="/financiacion">Financiación</NuxtLink> / {{ city.name }}
        </nav>
        <h1 class="font-serif text-4xl md:text-6xl font-semibold leading-tight mb-8">{{ city.h1 }}</h1>
        <p v-for="(p, i) in city.intro" :key="i" class="text-lg text-white/90 leading-relaxed mb-4 max-w-[760px]">{{ p }}</p>
        <div class="flex flex-wrap gap-4 mt-8">
          <NuxtLink to="/financiacion#calculadora" class="bg-white text-[#0C2619] px-8 py-4 font-bold text-xs tracking-[0.1em] uppercase hover:bg-[#D3A76A] transition-colors">Simular financiación</NuxtLink>
          <a :href="whatsappLink" target="_blank" rel="noopener" class="border border-white px-8 py-4 font-bold text-xs tracking-[0.1em] uppercase hover:bg-white hover:text-[#0C2619] transition-colors">Hablar con un asesor</a>
        </div>
      </div>
    </section>

    <section class="px-6 py-16 max-w-[1000px] mx-auto">
      <h2 class="font-serif text-3xl text-[#0C2619] mb-8">Cómo funciona la financiación en {{ city.name }}</h2>
      <ol class="grid gap-6 md:grid-cols-2">
        <li v-for="(step, i) in steps" :key="step.title" class="bg-white border border-[#e5e2e1] p-6">
          <p class="text-[#D3A76A] font-bold text-sm mb-1">Paso {{ i + 1 }}</p>
          <h3 class="font-serif text-xl text-[#0C2619] mb-2">{{ step.title }}</h3>
          <p class="leading-relaxed">{{ step.text }}</p>
        </li>
      </ol>
      <p class="mt-6 leading-relaxed">Los plazos disponibles en el simulador llegan hasta 72 meses; el plazo y la cuota definitivos se confirman en el estudio de capacidad de pago.</p>
    </section>

    <section class="px-6 pb-16 max-w-[1000px] mx-auto">
      <h2 class="font-serif text-3xl text-[#0C2619] mb-6">Documentos que necesitas</h2>
      <ul class="list-disc pl-6 space-y-2 leading-relaxed">
        <li v-for="r in requirements" :key="r">{{ r }}</li>
      </ul>
    </section>

    <section v-if="city.clinics.length" class="px-6 pb-16 max-w-[1000px] mx-auto">
      <h2 class="font-serif text-3xl text-[#0C2619] mb-4">Clínicas aliadas en {{ city.name }}</h2>
      <p class="mb-4">{{ city.clinicsNote }}</p>
      <ul class="list-disc pl-6 space-y-1 mb-4"><li v-for="c in city.clinics" :key="c">{{ c }}</li></ul>
      <NuxtLink to="/clinicas-aliadas" class="underline text-[#0C2619]">Ver todas las clínicas aliadas</NuxtLink>
    </section>

    <section class="px-6 pb-16 max-w-[1000px] mx-auto">
      <h2 class="font-serif text-3xl text-[#0C2619] mb-6">Procedimientos que puedes financiar</h2>
      <ul class="grid gap-3 sm:grid-cols-2">
        <li v-for="p in procedures" :key="p.slug"><NuxtLink :to="`/procedimientos/${p.slug}`" class="block bg-white border border-[#e5e2e1] p-4 hover:border-[#0C2619]">{{ p.name }}</NuxtLink></li>
      </ul>
      <NuxtLink to="/procedimientos" class="inline-block mt-4 underline text-[#0C2619]">Ver todos los procedimientos</NuxtLink>
    </section>

    <section class="px-6 pb-16 max-w-[1000px] mx-auto">
      <h2 class="font-serif text-3xl text-[#0C2619] mb-6">Preguntas frecuentes</h2>
      <div class="space-y-3">
        <details v-for="f in city.faqs" :key="f.question" class="bg-white border border-[#e5e2e1] p-4">
          <summary class="font-semibold cursor-pointer">{{ f.question }}</summary>
          <p class="mt-3 leading-relaxed">{{ f.answer }}</p>
        </details>
      </div>
    </section>

    <section class="px-6 pb-20 max-w-[1000px] mx-auto">
      <p class="text-sm text-[#444] leading-relaxed">{{ legalNote }} <NuxtLink to="/informacion-precontractual" class="underline">Información precontractual</NuxtLink>.</p>
      <p class="text-sm mt-4">Otras ciudades: <template v-for="(c, i) in otherCities" :key="c.slug"><NuxtLink :to="cityPath(c.slug)" class="underline">{{ c.name }}</NuxtLink><span v-if="i < otherCities.length - 1">, </span></template></p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { createError, useSeoMeta, useHead, useSiteConfig } from '#imports'
import { CITY_PAGES, CITY_STEPS, CITY_REQUIREMENTS, CITY_LEGAL_NOTE, cityBySlug, cityPath, cityStructuredData } from '#shared/utils/seoCities'
import { whatsappUrlWithText } from '#shared/utils/contact'

const route = useRoute()
const found = cityBySlug(route.params.ciudad)
if (!found) throw createError({ statusCode: 404, statusMessage: 'Página no encontrada', fatal: true })
const city = found

const steps = CITY_STEPS
const requirements = CITY_REQUIREMENTS
const legalNote = CITY_LEGAL_NOTE
const otherCities = computed(() => CITY_PAGES.filter(c => c.slug !== city.slug && c.indexable))
// Mismos cuatro procedimientos que Planmed publica en /procedimientos.
const procedures = [
  { slug: 'liposuccion', name: 'Liposucción' },
  { slug: 'lipotransferencia', name: 'Lipotransferencia' },
  { slug: 'mamoplastia', name: 'Mamoplastia de aumento' },
  { slug: 'pexia-mamaria', name: 'Pexia mamaria' }
]
const whatsappLink = whatsappUrlWithText(`Hola, quiero información sobre financiar una cirugía plástica en ${city.name}.`)

const origin = String(useSiteConfig().url ?? '').replace(/\/+$/, '')
const canonical = `${origin}${cityPath(city.slug)}`
useSeoMeta({
  title: city.title, ogTitle: city.title, description: city.description, ogDescription: city.description,
  ogType: 'website', ogUrl: canonical, ogLocale: 'es_CO', ogSiteName: 'Planmed',
  robots: city.indexable ? 'index, follow' : 'noindex, follow'
})
useHead({
  link: [{ rel: 'canonical', href: canonical }],
  script: [{ type: 'application/ld+json', innerHTML: cityStructuredData(city, origin) }]
})
</script>
