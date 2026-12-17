<template>
  <section :aria-labelledby="headingId" class="bg-[#fcf9f8] px-6 py-16 md:py-20" data-testid="cities-block">
    <div class="max-w-[1200px] mx-auto">
      <h2 :id="headingId" class="font-serif text-3xl md:text-4xl font-medium text-[#0C2619] uppercase mb-4">{{ title }}</h2>
      <p class="max-w-[760px] text-[#4b5563] leading-relaxed mb-8">{{ intro }}</p>
      <ul class="grid gap-4 sm:grid-cols-3">
        <li v-for="c in cities" :key="c.slug">
          <NuxtLink
            :to="cityPath(c.slug)"
            class="block h-full bg-white border border-[#e5e2e1] p-6 hover:border-[#0C2619] transition-colors"
            :data-testid="`city-link-${c.slug}`"
          >
            <span class="block text-[11px] font-bold tracking-[0.15em] text-[#D3A76A] uppercase mb-2">Clínicas aliadas</span>
            <span class="block font-serif text-xl text-[#0C2619]">Financiación de cirugía plástica en {{ c.name }}</span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { CITY_PAGES, cityPath } from '#shared/utils/seoCities'

withDefaults(defineProps<{ title?: string, headingId?: string, intro?: string }>(), {
  title: 'Ciudades con clínicas aliadas',
  headingId: 'ciudades-con-aliadas',
  // Texto por defecto (el de la portada); cada página puede pasar el suyo.
  intro: 'Recibimos solicitudes de financiación de personas de distintas ciudades de Colombia. Los procedimientos se realizan en las clínicas aliadas de Medellín, Cali y Barranquilla; tu asesor te confirma la disponibilidad según el procedimiento que te interesa.'
})

const cities = CITY_PAGES.filter(c => c.indexable)
</script>
