<template>
  <!-- Vista en maqueta: aún no hay contenido ni funcionalidad. La página no se indexa hasta que tenga contenido definitivo. -->
  <SitePageShell :title="CREDIT_CARD_LABEL" subtitle="Estamos preparando esta sección." wide>
    <section aria-labelledby="tc-proximamente" class="bg-white border border-[#e5e2e1] px-6 py-12 md:px-12 md:py-16 text-center" data-testid="credit-card-coming-soon">
      <span class="mx-auto inline-flex items-center justify-center w-14 h-14 rounded-full border-[1.5px] border-[#D3A76A] text-[#0C2619]" aria-hidden="true">
        <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
      </span>
      <h2 id="tc-proximamente" class="mt-6 font-serif text-[28px] md:text-[34px] font-medium leading-tight text-[#0C2619] uppercase">Próximamente</h2>
      <p class="mt-4 max-w-xl mx-auto text-gray-600 font-light text-lg leading-relaxed">
        Muy pronto podrás conocer y solicitar tu tarjeta de crédito desde aquí.
      </p>
      <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
        <NuxtLink :to="`${FINANCING_PATH}#calculadora`" class="inline-flex items-center justify-center min-h-[48px] bg-[#0C2619] hover:bg-[#153a28] text-white px-8 py-4 text-xs font-bold tracking-[0.15em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D3A76A]" data-testid="credit-card-back">
          Simula tu financiación
        </NuxtLink>
      </div>
    </section>
  </SitePageShell>
</template>

<script setup lang="ts">
import { useSeoMeta, useHead, useSiteConfig } from '#imports'
import { CREDIT_CARD_LABEL, CREDIT_CARD_PATH } from '#shared/utils/creditCard'
import { FINANCING_PATH } from '#shared/utils/financingSeo'

const title = `${CREDIT_CARD_LABEL} | Planmed`
useSeoMeta({ title, ogTitle: title, ogType: 'website', robots: 'noindex, follow' })
useHead({ link: [{ rel: 'canonical', href: `${String(useSiteConfig().url ?? '').replace(/\/+$/, '')}${CREDIT_CARD_PATH}` }] })
</script>
