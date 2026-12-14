# 16 · Integración «Bono – PRP» mediante iframe

- **Fecha:** 2026-12-14
- **Alcance:** página `/bono-prp` de Planmed que incrusta la aplicación externa del Bono PRP. Pensada para replicarse en Crediestética.
- **Principio:** esta web **no** reconstruye el formulario, no crea endpoints ni toca el CRM Médico. La aplicación externa contiene la búsqueda de afiliados, los referidos, las citas y la solicitud de bono, con sus propias conexiones.

## 1. Qué se implementó

| Elemento | Valor |
|---|---|
| Ruta | `/bono-prp` (WordPress: `https://planmed.com.co/bono-prp/`) |
| Aplicación externa | `https://bono.arqpreco.com/` (app Vite + React) |
| Página | `pages/bono-prp.vue` |
| Constantes | `shared/utils/bonoPrp.ts` (`BONO_PRP_PATH`, `BONO_PRP_TITLE`, `BONO_PRP_APP_URL`; módulo puro, sin imports) |
| Layout | `SitePageShell` (`components/site/PageShell.vue`), con `wide`: encabezado, navegación y pie del sitio |
| Pruebas | `tests/navigation/bono-prp.test.ts` (3, leen el código fuente) |

Título principal «Bono – PRP» (sin subtítulo, como la página original). No se agregó al menú: la página original tampoco lo traía y no se pidió.

## 2. Código del iframe

```vue
<iframe
  id="iframeView"
  :src="BONO_PRP_APP_URL"
  title="Bono PRP - Planmed"
  class="bono-frame"
  loading="eager"
  referrerpolicy="strict-origin-when-cross-origin"
  allowfullscreen
></iframe>
```

- No se usa `v-html`: el iframe es una plantilla Vue normal.
- No hay `sandbox`: restringirlo puede romper cookies, subidas o envíos de la aplicación.
- Debajo hay un enlace «Ábrela en una pestaña nueva» (`target="_blank"`, `rel="noopener noreferrer"`) por si una extensión o el navegador bloquea el marco.
- La página define título, Open Graph y `canonical` (a partir de `useSiteConfig().url`). No lleva `noindex`.

## 3. Dimensiones y responsive

```css
.bono-wrap { margin: 0 -1.5rem; }                       /* móvil: aprovecha todo el ancho */
@media (min-width: 768px) { .bono-wrap { margin: 0; } }
.bono-frame { display: block; width: 100%; height: 1120px; border: 0; background: #fff; }
```

- Ancho 100 % del contenedor, sin borde.
- Altura fija de **1120 px** en todos los anchos (valor del encargo).
- Medición directa de la aplicación abriéndola sola en el navegador, **sin datos** (solo la pantalla inicial: «Solicitar Bono», «Código de Afiliado», «Buscar», «Nombres», «Teléfono»): 900 px de alto a 375 px y a 1280 px, sin desbordamiento horizontal. 1120 px alcanza para esa pantalla.
- **No medido:** la altura tras buscar un afiliado (lista de referidos, citas), porque requiere un código de prueba autorizado. Si la aplicación supera 1120 px, hace scroll interno dentro del iframe.
- La página no puede medir ni ajustar la altura sola: la aplicación es de otro origen. **No se implementó `postMessage` ni redimensionado automático**, porque no está verificado que la aplicación lo soporte.

## 4. Restricciones de embedding (verificadas)

Cabeceras de `https://bono.arqpreco.com/`, leídas desde el navegador (2026-12-14):

| Cabecera | Valor | Efecto |
|---|---|---|
| `Content-Security-Policy` | ausente (tampoco `<meta http-equiv>`) | No hay `frame-ancestors`: no bloquea ningún dominio |
| `X-Frame-Options` | `ALLOWALL` | Valor que no existe en el estándar (solo `DENY` y `SAMEORIGIN`); los navegadores lo ignoran |
| Consola al abrirla sola | sin mensajes | — |

Conclusión: **no hay bloqueo de CSP ni de X-Frame-Options conocido** para incrustarla desde cualquier dominio. Esto es distinto del CRM de la tarjeta de crédito (`crm.pdtclientsolutions.com`), que sí restringe `frame-ancestors`.

**Fragilidad:** la política depende de una cabecera no estándar. Si el responsable de la aplicación la corrige a `SAMEORIGIN` o añade un `frame-ancestors`, el iframe se bloqueará sin que cambie nada aquí. Los dominios que deben seguir autorizados son los de la web que la incrusta.

## 5. Qué NO está verificado

- Que cargue **dentro** de un iframe servido desde el dominio de Planmed (producción o UAT): se confirma abriendo `/bono-prp` en cada entorno y mirando la consola. Las pruebas automáticas solo leen el código fuente.
- Búsqueda de afiliados, visualización de referidos y consulta de citas: requieren un código de prueba autorizado.
- Peticiones de la aplicación a su API (y su CORS desde el dominio incrustante): son de la aplicación externa; se ven en la pestaña Network al probar.
- No se ejecutó ninguna solicitud de bono ni acción que cree registros en el CRM.

## 6. Cómo replicarlo en Crediestética

1. **Confirmar la aplicación y la configuración comercial.** No asumir que Crediestética usa `https://bono.arqpreco.com/`: pedir al responsable la URL exacta, y si esa aplicación sirve a Crediestética (línea, marca, textos, afiliados) o hay otra instancia.
2. Crear un módulo de constantes (ruta, título, URL) como `shared/utils/bonoPrp.ts`.
3. Copiar `pages/bono-prp.vue`: cambiar el sufijo «| Planmed» del título, el `title` del iframe y adaptar `SitePageShell` al layout de Crediestética.
4. Leer las cabeceras de la aplicación (sección 4) y comprobar que no bloquea el dominio de Crediestética.
5. Probar en el navegador, en el dominio real: que cargue, sin errores de consola, y revisar alturas en móvil, tablet y escritorio.
6. Probar con un código de prueba autorizado (sin crear solicitudes reales).

## 7. Antes de desplegar en otro dominio

- [ ] URL de la aplicación confirmada para la marca.
- [ ] Cabeceras `X-Frame-Options` y `Content-Security-Policy` leídas en ese momento.
- [ ] Iframe carga desde el dominio nuevo (producción y pruebas).
- [ ] Búsqueda y referidos probados con un código autorizado.
- [ ] Alturas revisadas con resultados reales.
- [ ] Decidir si la página va en el menú.

## 8. Punto de partida en Crediestética (revisado, sin modificar nada allí)

El repositorio de Crediestética comparte la estructura de Planmed, así que la integración es una copia con tres ajustes.

| Elemento | En Crediestética (verificado) |
|---|---|
| Contenedor de página | `components/site/PageShell.vue` → `<SitePageShell>` (igual que en Planmed) |
| Constantes compartidas | `shared/utils/` (ya tiene `creditCard.ts` y `creditStudy.ts`; **no** hay `bonoPrp.ts`) |
| Patrón a seguir | `pages/solicitud-tarjeta.vue` (también incrusta un formulario externo por iframe, con título «… Crediestética») |
| Ruta `/bono-prp` | No existe; no choca con `pages/prp/` (micrositios, rutas `/prp/**`) |
| Pruebas | Misma carpeta de pruebas y mismo `harness`: copiar `tests/navigation/bono-prp.test.ts` y ajustar |

Archivos a llevar (de Planmed a Crediestética):

1. `shared/utils/bonoPrp.ts` → cambiar **`BONO_PRP_APP_URL`** por la URL confirmada para Crediestética (sección 6, paso 1) y revisar `BONO_PRP_TITLE`.
2. `pages/bono-prp.vue` → cambiar el sufijo «| Planmed» del título y el `title` del iframe («Bono PRP - Crediestética»).
3. `tests/navigation/bono-prp.test.ts` → ajustar el título del iframe y la URL esperados.
4. Esta guía → renumerarla en la documentación de Crediestética.

Lo único que **no** se copia a ciegas es la URL de la aplicación: si Crediestética usa otra instancia o configuración comercial, las cabeceras de embedding de esa instancia deben leerse de nuevo (sección 4).
