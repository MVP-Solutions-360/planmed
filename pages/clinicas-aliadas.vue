<template>
  <!-- Decisión de negocio: no se publican nombres de clínicas/IPS aliadas (evita que el paciente las contacte por fuera del proceso de Planmed).
       Contenido general fijo. El listado administrable (SiteClinicsList, /admin/paginas/clinicas-aliadas) y sus datos se conservan, pero esta página no los muestra. -->
  <SitePageShell title="Red de IPS aliadas" subtitle="Los procedimientos financiados con Planmed se realizan en instituciones prestadoras de salud (IPS) aliadas.">
    <div class="space-y-6 text-lg font-light leading-relaxed" data-testid="aliadas-general">
      <p>Planmed trabaja con una red de IPS aliadas, donde se realizan los procedimientos médicos y estéticos que financiamos.</p>
      <p>
        Cuando solicitas tu financiación, tu asesor te acompaña durante todo el proceso: el estudio financiero, la valoración médica y el desembolso a la IPS.
        Es él quien te orienta sobre las opciones disponibles para tu caso.
      </p>
      <p>
        Conoce <NuxtLink to="/financiacion-cirugia-plastica/" class="underline underline-offset-4 text-[#0C2619]">cómo funciona la financiación</NuxtLink>
        o consulta el <NuxtLink to="/procedimientos" class="underline underline-offset-4 text-[#0C2619]">catálogo de procedimientos</NuxtLink>.
      </p>
    </div>
  </SitePageShell>
</template>

<script setup lang="ts">
import { useSeoMeta } from '#imports'

// Sigue accesible, pero no debe aparecer en buscadores: noindex, follow. No se bloquea en robots.txt para que Google pueda leer la etiqueta.
const title = 'Red de IPS aliadas | Planmed'
const description = 'Planmed trabaja con una red de IPS aliadas donde se realizan los procedimientos financiados. Tu asesor te orienta durante todo el proceso.'
usePublicSeo({ title, description, path: '/clinicas-aliadas' })
useSeoMeta({ robots: 'noindex, follow' })
</script>
