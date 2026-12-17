<template>
  <!-- Decisión de negocio: la home NO publica nombres, imágenes ni enlaces individuales de las IPS aliadas (el paciente podría contactarlas por fuera del proceso de Planmed).
       Contenido general fijo. El catálogo administrable (/admin/paginas/clinicas-aliadas) y sus datos se conservan para uso interno; esta sección no los consulta. -->
  <section class="py-24 md:py-32 px-6 bg-[#fcf9f8] border-t border-[#e5e2e1]" data-testid="home-clinics-section" aria-labelledby="home-red-aliada">
    <div class="max-w-[1200px] mx-auto">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
        <div class="max-w-2xl">
          <p class="text-[11px] font-bold tracking-[0.15em] text-[#848484] uppercase mb-6">INSTITUCIONES Y PROFESIONALES</p>
          <h2 id="home-red-aliada" class="font-serif text-[40px] md:text-[56px] font-medium leading-[1.05] tracking-[-0.02em] text-black uppercase">
            RED MÉDICA ALIADA
          </h2>
          <div class="w-12 h-[1px] bg-[#0C2619] mt-8"></div>
        </div>
        <div class="lg:w-1/2 lg:pb-4">
          <p class="text-[14px] text-[#4c4546] font-normal leading-[1.6]">
            Planmed trabaja con una red de IPS aliadas donde se realizan los procedimientos que financiamos. Tu asesor te acompaña en todo el proceso, desde la solicitud hasta el desembolso a la IPS.
          </p>
          <NuxtLink
            to="/financiacion-cirugia-plastica/"
            class="inline-block mt-6 bg-[#0C2619] text-white px-8 py-4 font-bold text-[12px] tracking-[0.1em] uppercase hover:bg-black transition-colors rounded-[4px]"
            data-testid="home-clinics-cta"
          >
            Conoce cómo financiar tu procedimiento
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
