<template>
  <!-- El formulario real es el del CRM (PDT Client Solutions), incrustado tal cual: esta página no recrea sus campos ni procesa sus datos. -->
  <SitePageShell :title="CREDIT_CARD_LABEL" subtitle="Completa el formulario para solicitar tu tarjeta de crédito." wide>
    <section aria-label="Formulario de solicitud de tarjeta de crédito" class="card-form" data-testid="credit-card-form">
      <iframe
        :src="CREDIT_CARD_FORM_URL"
        title="Formulario de solicitud de tarjeta de crédito Planmed"
        class="card-frame"
        data-testid="credit-card-iframe"
        loading="eager"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>
      <!-- Respaldo por si el navegador o una extensión impide mostrar el formulario incrustado. -->
      <p class="mt-4 text-center text-sm text-gray-500 font-light">
        ¿No ves el formulario?
        <a :href="CREDIT_CARD_FORM_URL" target="_blank" rel="noopener noreferrer" class="font-medium text-[#0C2619] underline underline-offset-4 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D3A76A]" data-testid="credit-card-open">Ábrelo en una pestaña nueva</a>.
      </p>
    </section>
  </SitePageShell>
</template>

<script setup lang="ts">
import { useSeoMeta, useHead, useSiteConfig } from '#imports'
import { CREDIT_CARD_FORM_URL, CREDIT_CARD_LABEL, CREDIT_CARD_PATH } from '#shared/utils/creditCard'

const title = `${CREDIT_CARD_LABEL} | Planmed`
useSeoMeta({ title, ogTitle: title, ogType: 'website' })
useHead({ link: [{ rel: 'canonical', href: `${String(useSiteConfig().url ?? '').replace(/\/+$/, '')}${CREDIT_CARD_PATH}` }] })
</script>

<style scoped>
/* El iframe usa todo el ancho de su contenedor, sin borde ni caja con scroll propio. El CRM es de otro origen: no se puede medir su contenido,
   así que la altura se fija por ancho de pantalla (más angosto => formulario más largo) y se confirma con pruebas manuales. */
.card-form { margin: 0 -1.5rem; }
@media (min-width: 768px) { .card-form { margin: 0; } }
.card-frame { display: block; width: 100%; height: 1500px; border: 0; background: #fff; }
@media (min-width: 640px) { .card-frame { height: 1250px; } }
@media (min-width: 1024px) { .card-frame { height: 1120px; } }
</style>
