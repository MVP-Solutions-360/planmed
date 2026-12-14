<template>
  <!-- La aplicación real es la del Bono PRP (bono.arqpreco.com), incrustada tal cual: esta página no recrea sus campos ni procesa sus datos. -->
  <SitePageShell :title="BONO_PRP_TITLE" wide>
    <section aria-label="Aplicación Bono PRP" class="bono-wrap" data-testid="bono-prp-section">
      <iframe
        id="iframeView"
        :src="BONO_PRP_APP_URL"
        title="Bono PRP - Planmed"
        class="bono-frame"
        data-testid="bono-prp-iframe"
        loading="eager"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>
      <!-- Respaldo por si el navegador o una extensión impide mostrar la aplicación incrustada. -->
      <p class="mt-4 text-center text-sm text-gray-500 font-light">
        ¿No ves la aplicación?
        <a :href="BONO_PRP_APP_URL" target="_blank" rel="noopener noreferrer" class="font-medium text-[#0C2619] underline underline-offset-4 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D3A76A]" data-testid="bono-prp-open">Ábrela en una pestaña nueva</a>.
      </p>
    </section>
  </SitePageShell>
</template>

<script setup lang="ts">
import { useSeoMeta, useHead, useSiteConfig } from '#imports'
import { BONO_PRP_APP_URL, BONO_PRP_PATH, BONO_PRP_TITLE } from '#shared/utils/bonoPrp'

const title = `${BONO_PRP_TITLE} | Planmed`
useSeoMeta({ title, ogTitle: title, ogType: 'website' })
useHead({ link: [{ rel: 'canonical', href: `${String(useSiteConfig().url ?? '').replace(/\/+$/, '')}${BONO_PRP_PATH}` }] })
</script>

<style scoped>
/* El iframe usa todo el ancho de su contenedor, sin borde. La aplicación es de otro origen: no se puede medir su contenido ni
   hay comunicación acordada entre ventanas con ella, así que la altura es fija (1120px) y la propia aplicación hace scroll interno si la supera. */
.bono-wrap { margin: 0 -1.5rem; }
@media (min-width: 768px) { .bono-wrap { margin: 0; } }
.bono-frame { display: block; width: 100%; height: 1120px; border: 0; background: #fff; }
</style>
