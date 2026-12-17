<template>
  <!-- Página estática (sin administración en este panel): solo el formulario, que aún es maqueta. -->
  <SitePageShell title="Estudio de créditos" wide>
    <CreditStudyForm class="!mt-0" />
  </SitePageShell>
</template>

<script setup lang="ts">

usePublicSeo({ title: 'Estudio de créditos | Planmed', description: 'Diligencia el formulario de estudio de créditos de Planmed para iniciar el análisis de tu solicitud de financiación.', path: '/estudio-de-creditos' })
</script>
