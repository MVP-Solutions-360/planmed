# Reglas de Negocio - Planmed

Este documento define las reglas operativas, comerciales y de comunicación vigentes para Planmed. Toda la documentación legacy ha sido descartada y no debe aplicarse sobre este proyecto.

## SIMULADOR

1. El simulador es una herramienta **referencial** para que el usuario pueda explorar cuánto podría representar una financiación para su procedimiento.
2. El simulador **NO debe aplicar una restricción interna del 80%**.
3. El usuario puede simular hasta el **100% del valor del procedimiento**.
   - *Estado actual del código (verificado 2026-12-18):* el simulador solo recibe el **monto a financiar** (entre $1.000.000 y $100.000.000, en pasos de $500.000) y el plazo; el formulario de solicitud solo pide el **monto solicitado** (entero > 0 y ≤ $1.000.000.000). **No existe** un campo «valor del procedimiento» ni ninguna validación «monto ≤ valor del procedimiento» en el simulador, el formulario, el backend ni la cotización. Esa validación **no está implementada**; si el negocio la requiere, es un desarrollo aparte.
4. La lógica interna de operación de Planmed que permita estructurar determinados porcentajes de financiación NO debe exponerse en la interfaz ni en el copy comercial.
5. NO mencionar en contenido público:
   - "80% con recursos propios"
   - "20% con tarjeta de crédito"
   - Distribución interna de fuentes de financiación
   - Mecanismos internos utilizados para estructurar la financiación
6. La tasa de interés que usa el simulador es la **tasa de usura mensual configurada en el panel administrativo** (Configuración → Tasa de usura), y se aplica **tal como se digita**, con hasta **cuatro decimales** y punto decimal (p. ej. `2`, `2.12`, `2.0126`). Pueden modificarla el líder de la línea y la diseñadora. En el primer despliegue arranca en **2.0000 % mensual** y ese valor no se vuelve a sobrescribir. Rango técnico permitido: mayor que 0 y hasta 5 % mensual (no es el tope legal de la usura).
7. La cuota resultante es **REFERENCIAL**. Es la cuota fija amortizada exacta de la fórmula (sin redondeo a centenas ni incrementos); solo se redondea al peso para mostrarla. Si la tasa no puede consultarse, el simulador muestra "simulación no disponible" y no presenta ninguna cuota.
8. La interfaz debe informar que la tasa puede variar de acuerdo con la tasa de usura vigente, fijada mensualmente.
9. No presentar el resultado del simulador como una aprobación, oferta definitiva o condición contractual.

*(Nota técnica: Si el código actual en MockQuotationProvider tiene un límite numérico distinto a 2% u otra restricción, debe considerarse como un 'límite técnico actual detectado' pendiente de refactorización y no como regla de negocio).*

## FINANCIACIÓN PÚBLICA

**PORCENTAJE DE FINANCIACIÓN PUBLICABLE**
- Planmed puede financiar desde el **50%** del valor del procedimiento.
- La financiación puede llegar hasta el **100%** del valor del procedimiento.

**COMUNICACIÓN VIGENTE (desde 2026-12-18; antes: «hasta el 80 %»)**
- Texto público: «hasta el 100 % del valor total del procedimiento, sujeto a estudio y aprobación».
- Es un **máximo, no una aprobación**: se mantienen el estudio de capacidad de pago, la evaluación crediticia y las políticas de aprobación. Nunca se presenta el 100 % como aprobación garantizada.
- Es **solo comunicación**: el porcentaje vive en una constante de contenido (`FINANCING_MAX_PERCENT`, `shared/utils/financingContent.ts`) que alimenta la página de financiación, sus FAQ y su JSON-LD. No participa en ningún cálculo ni validación.
- El ejemplo de la portada ($10M de procedimiento, $10M a financiar, 48 meses, cuota referencial $293,904) es ilustrativo: la cuota es proporcional al ejemplo anterior ($8M → $235,123), no una tasa nueva.
- No se publica «sin cuota inicial» ni el rango «desde 50 %» hasta que el negocio lo confirme.

**MECÁNICA INTERNA DE FINANCIACIÓN — NO PUBLICAR**
- NO documentar como contenido público la mecánica interna mediante la cual se alcanza ese porcentaje. Los recursos propios y combinaciones de crédito son estrictamente operativos.

## PROCESO

Actualmente puede comunicarse públicamente que el proceso de Planmed es **100% virtual**. No convertir esto en una afirmación diferente ni agregar condiciones que no hayan sido definidas.

## PERFILES

- Planmed puede estudiar solicitudes de diferentes perfiles.
- También pueden iniciar proceso personas que tengan reportes en centrales de riesgo.
- La comunicación pública NO debe prometer aprobación automática.
- Evitar frases equivalentes a: "Te aprobamos aunque estés reportado." Preferir una comunicación que indique que el caso puede ser estudiado individualmente.

## COBERTURA

- Planmed puede recibir pacientes de cualquier parte del mundo.
- Las clínicas se encuentran en:
  - Medellín
  - Cali
  - Barranquilla

## CONTACTO

Teléfonos autorizados:
- 315 785 7783
- 318 803 4967
- 324 315 8764

*Los correos actualmente autorizados en el proyecto pueden conservarse. No inventar nuevos correos.*

---

## INFORMACIÓN INTERNA — NO PUBLICAR

La siguiente información pertenece al "Core" de la empresa y está estrictamente reservada para uso interno. Bajo ninguna circunstancia debe publicarse, exponerse en copy o detallarse al usuario final:

- Estructura interna de financiación.
- Distribución de porcentajes entre diferentes fuentes.
- Recursos propios como mecanismo operativo.
- Detalles internos de aprobación.
- Arquitectura interna.
- Wellezy Hub.
- APIs internas.
- Endpoints.
- Tenants (ej. 	enantSlug).
- Credenciales.
- Fórmulas internas de implementación.
- Infraestructura.
- Proveedores internos.
- Cualquier mecanismo técnico u operativo no destinado al usuario final.

*(Que una información sea verdadera NO significa que deba publicarse).*

---

## TEXTOS PENDIENTES DE DECISIÓN COMERCIAL (2026-12-18)

Inventario de textos públicos que pueden resultar contradictorios con «hasta el 100 %». **No se han modificado**; requieren decisión del negocio antes de cambiarlos:

1. `pages/financiacion-cirugia-plastica/index.vue` — «La cuota inicial y el monto definitivo dependen de las condiciones aplicables a cada caso» (sección de porcentaje).
2. `pages/financiacion-cirugia-plastica/index.vue` y FAQ `fin-faq-cuota-inicial` — «¿Qué pasa si no tengo todo el dinero de la cuota inicial?» y estudio voluntario de tarjeta de crédito para la cuota inicial.
3. `components/simulator/NextStepsSection.vue` — «¿Te preocupa la cuota inicial?» y «alternativas complementarias».
4. `shared/utils/aboutContent.ts` — FAQ «¿Debo dar cuota inicial?» → «Todo depende del porcentaje final que se te apruebe» (contenido de Nosotros editable en el panel).
5. `pages/testimonios/antes-y-despues.vue` — «cubrir más del 50% del valor total» (rango anterior).
6. `pages/solicitud-tarjeta.vue` — formulario de tarjeta de crédito (ruta no indexada, uso interno).
7. `pages/informacion-precontractual.vue`, `components/common/PrecontractualModal.vue`, `shared/utils/seoCities.ts` (`CITY_LEGAL_NOTE`) y `public/llms.txt` — «créditos con recursos propios» (aviso legal; verificar frente a la regla «recursos propios: no publicar como mecanismo»).
8. Contenido administrable fuera del código (textos de páginas y de Nosotros guardados en el panel/Hub): no auditable desde el repositorio; revisar que no conserve «80 %» ni «50 %».
9. Cobertura: esta regla dice «cualquier parte del mundo»; la web actualmente comunica solo ciudades de Medellín, Cali y Barranquilla y solicitudes desde otras ciudades de Colombia.
