# SEO local (Medellín, Cali, Barranquilla) y migración desde el WordPress de planmed.com.co

**Fecha:** 2026-12-15. **Dominio a posicionar:** `planmed.com.co` (confirmado por el responsable). Revisión del WordPress en solo lectura; no se modificó producción.

## 1. Hallazgos del WordPress anterior
- SEO con All in One SEO (gratuito); Yoast instalado pero inactivo. Organización mal definida («FINANCIACION CIRUGIA PLASTICA»), sin logo, teléfono ni correo; SEO local sin activar.
- 314 páginas (297 publicadas): la gran mayoría son variantes de «Agenda tu cita de valoración» con títulos repetidos y puntaje SEO 37/100. No se migran.
- Sitio comprometido (ver diagnóstico 19): `test2`, enlace oculto a casinotest2.com, ~200 entradas de casino en el sitemap de entradas. Limpiar ANTES de activar redirecciones o cambiar el DNS.
- Medición rota: ExactMetrics reporta 0 sesiones (token inválido), Site Kit pide reautenticar y Google Analytics avisa que no registra datos.
- Contador de visitas del plugin «Visitor Traffic» (incluye robots; es orientativo): ~2.960 visitantes en 30 días; 104.338 visitantes en total; Google es el origen casi total del tráfico de buscadores. Páginas más vistas: inicio, Lipotransferencia, «Cuidado retiro de biopolímeros», Mamoplastia de aumento, Financiación, Clínicas aliadas, Servicios, «Pide el crédito para tu cirugía», Mastopexia.
- Consultas reales registradas: «dónde prestar dinero para una cirugía plástica», «cirugías plásticas a crédito en cali», «financiación de liposucción medellín», «créditos para cirugías plásticas», «en qué clínicas hacen cirugías a plazos de pago».
- 14 artículos legítimos del blog sobre financiación (p. ej. «cómo financiar una cirugía plástica en Colombia», «crédito para cirugía plástica sin bancos tradicionales», «quiénes pueden financiar…»). Son el contenido con mayor valor SEO y **aún no existen en esta web**.

## 2. Implementado en planmed-web
- `shared/utils/seoSite.ts`: JSON-LD Organization + WebSite (sin dirección, valoraciones ni porcentajes). Portada con título SEO obligatorio (doc 15), canonical y datos estructurados.
- `shared/utils/seoCities.ts` + `pages/financiacion-cirugia-plastica/[ciudad].vue`: páginas de Medellín, Cali y Barranquilla (indexables, con contenido propio por ciudad). Son páginas nuevas, sin enlaces desde el menú: no se modificó el contenido existente de la web.
- **Decisión de negocio (2026-12-15):** NO se nombra ninguna clínica aliada en las páginas de SEO ni en `llms.txt` (el paciente podría ir directo a la clínica y se perdería la financiación). Lo verifica `tests/seo`.
- `server/api/__sitemap__/urls.ts`: procedimientos, noticias y ciudades en el sitemap.
- `shared/utils/legacyRedirects.ts` + `server/middleware/legacy-redirects.ts`: 301 de las URL antiguas con destino equivalente. Lo que no tiene destino claro NO se redirige a la portada (error 404 suave).
- `public/llms.txt`: resumen de la entidad para asistentes de IA.
- Pruebas: `tests/seo/seo.test.ts`.

## 3. Pendiente de decisión o dato (no inventado)
1. **«Sin cuota inicial» vs. máximo 100 %:** la regla comercial vigente (desde 2026-12-18; antes 80 %) permite comunicar «hasta el 100 % del valor total del procedimiento, sujeto a estudio y aprobación» (constante `FINANCING_MAX_PERCENT` en `shared/utils/financingContent.ts`; es solo comunicación: el simulador y el formulario no aplican una restricción interna, ver `documentacion/business_rules.md`); «sin cuota inicial» no se publica hasta confirmarlo. La portada y el pie de página (`components/layout/Footer.vue`) decían «desde el 50 % hasta el 100 %»: la meta de la portada ya no lo dice; el pie de página sigue igual, pendiente de decisión.
2. Plazos de hasta 72 meses: respaldado por el simulador (`FINANCING_TERMS`). Publicado como «plazos de hasta 72 meses en el simulador».
3. Alcance de la regla de título obligatorio (doc 15, decisión 1): solo la portada usa el valor exacto; las demás páginas conservan su título propio. El texto del doc dice «sin tildes» y «34 caracteres», pero el valor actual lleva tildes y «- MEDELLÍN».
4. Razón social: «PLANMED S.A.S.» (texto precontractual) vs «PLAN MEDICO Y QUIRURGICO S A S» (App Store). Dirección: el WordPress lista «Av. El Poblado #5A 113, Edificio One Plaza, Medellín»; la ficha de la App Store muestra otra. Sin confirmar no se publica dirección ni tipo FinancialService/LocalBusiness.
5. Correo y WhatsApp: el WordPress muestra +57 318 8043382 en texto y un enlace a otro número (315 785 7783). La web usa 318 804 3382 (`contact.ts`).
6. La portada y `/clinicas-aliadas` (contenido existente) sí nombran clínicas aliadas: se dejaron sin cambios; decidir si se mantienen públicas.
7. Migrar los 14 artículos del blog (a `/noticias/<slug>`) y luego añadir sus redirecciones.
8. Variantes «agenda tu cita», «registra tus datos» y «prp-<asesora>»: decidir por cada una (¿ruta `/prp/<slug>`? ¿410?) con datos de Search Console, que no están disponibles.
9. Google Business Profile (Maps) en Medellín, GA4 y Search Console para `planmed.com.co`: acciones del dueño del dominio.

## 4. Verificación
Pruebas de Node: 14 nuevas pasan. El build hecho por el responsable (2026-12-15) se sirvió con `node .output/server/index.mjs` y se comprobó: título y canonical de la portada, JSON-LD, 301 (`/liposuccion/` y `/Cuidado-Retiro-de-Biopolimeros`), 404 en ciudad inexistente y las ciudades en `/sitemap.xml`. Tras este último ajuste hay que repetir `npm run build`. El repo ya tenía 11 pruebas fallando antes de estos cambios; ahora fallan 10, ninguna relacionada con SEO.
