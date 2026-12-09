# Docker de Planmed: producción (PD) y entorno local

- **Fecha:** 2026-12-01.
- **Repositorio:** `planmed-web`, rama `feat/planmed-google-reviews`, HEAD `380d26f` (integración de Google Reviews y archivos Docker locales **sin commit**).
- **Alcance:** describe el Docker que usa PD según los archivos que entregó el usuario y el entorno Docker local preparado en esta fase. No se accedió a PD ni se desplegó nada.
- **Etiquetas de evidencia:** **[LOCAL]** comprobado en esta máquina; **[PD-ARCHIVOS]** observado en los archivos descargados de PD (`compose.yml`, `Dockerfile`, `.dockerignore`, `start-planmed.sh`), sin ejecutar nada en PD; **[MANUAL]** requiere que el usuario lo valide.
- **Estado de la validación con Docker real: NO REALIZADA.** En el equipo hay Docker Desktop instalado, pero estaba cerrado y el asistente no tiene un terminal desde el que ejecutar `docker` (la shell que usa es una máquina virtual Linux sin Docker, y los terminales de Windows no admiten escritura remota). Las comprobaciones de la sección 8 las debe ejecutar el usuario.

## 1. Docker en PD [PD-ARCHIVOS]

| Elemento | Valor observado |
|---|---|
| Servicio / contenedor | `planmed` / `planmed-web` |
| Imagen | `node:22.23.3-bookworm-slim`; **no compila**: copia `.output/` ya generado a `/app/.output/` |
| Arranque | `sh -c "unset NUXT_CRM_CLIENT_URL; exec node .output/server/index.mjs"` |
| Variables de la imagen | `NODE_ENV=production`, `HOST=0.0.0.0`, `PORT=3000`, `NITRO_HOST=0.0.0.0`, `NITRO_PORT=3000` |
| Compose | `restart: unless-stopped`, `init: true`, `expose: 3000` (sin `ports`: no se publica en el anfitrión), `env_file: .env.uat`, `NUXT_PLANMED_CONTENT_DIR=/app/.data/planmed-content`, volumen `./.data:/app/.data`, red externa `npm_default` (Nginx Proxy Manager) |
| Healthcheck | `node -e "fetch('http://127.0.0.1:3000/').then(r => process.exit(r.ok ? 0 : 1))..."`, cada 30 s, 10 s de espera, 3 reintentos, 40 s de arranque |
| `.dockerignore` | `.env`, `.env.*` (salvo `.env.production.example`), `.data`, `node_modules`, `.git`, `.gitignore`, `*.log` |
| `start-planmed.sh` | Carga `/var/www/planmed-web-next/.env.uat`, elimina `NUXT_CRM_VALUATION_URL` y ejecuta `node .output/server/index.mjs` |

### Observaciones

1. **El artefacto se compila fuera de Docker.** El historial del repositorio conserva paquetes `planmed-*.tar.gz` que contienen solo `.output/`, y `documentacion/despliegue-uat-planmed.md` describe ese flujo (paquete de `.output/`, sin `git pull` ni `npm install` en el servidor). Cómo se genera y sube el paquete en cada despliegue de PD **no está registrado**: [MANUAL].
2. **`start-planmed.sh` no forma parte del contenedor.** El `Dockerfile` no lo copia ni lo invoca; `compose.yml` tampoco. Es un lanzador de la etapa anterior con PM2 (la documentación del repositorio menciona un script equivalente, `start-uat-r4.sh`, y PM2 `planmed-web-next`). Si PD ya no usa PM2, está en desuso; **no se verificó** que no siga en uso: [MANUAL] (`pm2 list` y buscar quién invoca el script). No se modificó ni se unificó.
3. **Las dos variables eliminadas son heredadas.** `NUXT_CRM_CLIENT_URL` (Dockerfile) y `NUXT_CRM_VALUATION_URL` (script) pertenecen a integraciones anteriores del CRM: el historial muestra que el commit `3478639` las sustituyó por `NUXT_CRM_FORM_URL`, que es la que lee el código actual (`runtimeConfig.crmFormUrl`). Ninguna de las dos aparece hoy en el código de la aplicación (solo en documentación y en una prueba que comprueba su ausencia). Eliminarlas es una salvaguarda, sin efecto si no están definidas. **Ninguna de las dos elimina `NUXT_CRM_FORM_URL`.**
4. **Riesgo en el healthcheck de PD [LOCAL + PD-ARCHIVOS].** Exige `r.ok` (estado 2xx). Probado con un servidor que responde 503: el comando de PD sale con código 1 (no saludable). Con el Hub no disponible la página `/testimonios` respondió 503 en el servidor compilado (se observó en `/testimonios`; `/` no se probó). Si `/` se comporta igual, una caída del Hub marcaría el contenedor como `unhealthy` aunque el proceso esté vivo. `unless-stopped` no reinicia contenedores solo por estar `unhealthy`, pero cualquier herramienta que use ese estado sí reaccionaría. [MANUAL] decidir si se mantiene.
5. **Volumen.** PD usa un bind mount `./.data` y la imagen no define usuario (corre como `root`). Todo lo que Planmed guarda en `.data` (contenido de «Nosotros» y sus imágenes) cae en ese volumen.

## 2. Cómo se construye Planmed [LOCAL]

- `npm run build` ejecuta `nuxt build` y genera `.output/` (preset Node de Nitro). Se arranca con `node .output/server/index.mjs`.
- **El build no necesita variables de entorno.** No hay `process.env` ni `import.meta.env` en el código de la aplicación; toda la configuración se lee con `useRuntimeConfig()` en ejecución, mediante variables `NUXT_*`. Por eso ningún secreto entra en la imagen.
- La clave de Google, el Hub, el CRM y el correo son **solo servidor**. Se comprobó que `.output/public` no contiene `sessionPassword`, `mailPassword`, `crmFormUrl`, `wellezyApiBaseUrl` ni `googleMapsApiKey`. Lo único que sí es público por diseño es `crmPrpFormUrl` (el navegador envía directamente el formulario público del programa PRP).
- Un build limpio (`npm ci` + `npm run build`) terminó bien el 2026-12-01 en Linux con Node 22.23.5. El `.output/` que hay hoy en el repositorio es **anterior** (2026-11-26) y no contiene Google Reviews: no usarlo para desplegar esta integración.

## 3. Decisión para el entorno local

Dockerfile **multietapa** (`Dockerfile.local`): una etapa compila con `npm ci && npm run build` y la etapa final es equivalente a la de PD (misma versión de Node, mismas variables, mismo `CMD`).

Justificación: ejecuta exactamente el artefacto generado desde el código que hay en el repositorio, no depende de que `.output/` exista en el disco ni de una versión antigua, y no necesita Node en el anfitrión. Diferencia deliberada con PD, que no compila.

No se cambió ningún archivo de PD ni se renombró nada: los archivos locales se llaman `Dockerfile.local`, `Dockerfile.local.dockerignore`, `compose.local.yml` y `docker.env.example`, para no colisionar con los de PD si algún día se copian al repositorio.

## 4. Entorno local: archivos y diferencias con PD

| Aspecto | PD | Local (`compose.local.yml`) |
|---|---|---|
| Imagen | Copia `.output/` ya generado | Compila dentro de Docker (`Dockerfile.local`, 2 etapas) |
| Usuario del proceso | `root` (no se define) | `node` (sin privilegios) |
| Red | Externa `npm_default` (Nginx Proxy Manager) | Red propia del proyecto Compose; sin proxy |
| Acceso | `expose` 3000 (solo desde la red del proxy) | `localhost:3010` → 3000 (`PLANMED_LOCAL_PORT` lo cambia) |
| Variables | `env_file: .env.uat` | `docker.env` opcional (copia de `docker.env.example`); no se usa `.env.uat` ni se toca `.env` |
| `.data` | Bind mount `./.data` | Volumen con nombre `planmed_local_data`, independiente de `.data/` del repositorio |
| `NUXT_TRUSTED_PROXY_HOPS` | `0` en `.env.uat` (observado) | `0` fijo en el compose |
| Healthcheck | Responde 2xx | Cualquier respuesta HTTP; falla solo si no hay respuesta |
| Contenedor | `planmed-web` | `planmed-web-local` (proyecto `planmed-local`) |
| `start_period` | 40 s | 40 s |

**Puerto 3010:** se evitó el 3000 (servidor de desarrollo de Nuxt), el 8000 (Hub local, que la documentación usa como `localhost:8000`) y los puertos de PD citados en la documentación (3001, 3003, 3004). Si hay otro proyecto Docker en 3010, definir `PLANMED_LOCAL_PORT`.

**Healthcheck local.** `[LOCAL]` comprobado el comando con un servidor que responde 503 (sale con 0) y sin servidor (sale con 1). Se diferencia del de PD a propósito: en local el Hub suele estar sin configurar y `/` puede dar 503 sin que el contenedor esté caído.

**Persistencia.** El código guarda el contenido editable en `NUXT_PLANMED_CONTENT_DIR` (`/app/.data/planmed-content`, con `about.json`, su copia `about.prev.json` y `media/`). La imagen crea esa carpeta con propietario `node`; un volumen nuevo hereda ese propietario. El volumen sobrevive a `down` (no usar `down -v`, que lo borra). No se copiaron datos de PD ni se tocó la carpeta `.data/` local.

## 5. Variables de entorno

Se configuran en `docker.env` (copia de `docker.env.example`; está en `.gitignore` y en el `.dockerignore`). Todas son de **ejecución**, ninguna lleva prefijo `NUXT_PUBLIC_` y ninguna se necesita para compilar.

| Variable | Uso | Si falta |
|---|---|---|
| `NUXT_SESSION_PASSWORD` | Cookie de sesión del panel (≥ 32 caracteres) | Requerida; el efecto exacto de dejarla vacía en el contenedor **no se probó** |
| `NUXT_WELLEZY_API_BASE_URL`, `NUXT_WELLEZY_COMPANY_SLUG`, `NUXT_WELLEZY_LINE_SLUG` | Hub (se lee solo en `server/utils/wellezy.ts`, es decir, en el servidor) | Las secciones que dependen del Hub responden con error controlado |
| `NUXT_GOOGLE_MAPS_API_KEY` | Clave privada de Places API (New) | `/api/public/google-reviews` → 503 `not_configured` y la sección muestra un aviso |
| `NUXT_CRM_FORM_URL` | Formulario de valoración → CRM | Sin ella no se envía nada (503): evita crear pacientes reales |
| `NUXT_MAIL_*` | Correo de los formularios | Esos formularios responden 503 |
| `NUXT_TRUSTED_PROXY_HOPS` | Ver sección 7 | `0` |

## 6. Integración con Wellezy Hub

- Hub y Planmed están en infraestructuras distintas: **no** se asume red Docker compartida ni nombres de contenedor. La URL del Hub la define `NUXT_WELLEZY_API_BASE_URL`.
- El navegador nunca llama al Hub: llama a rutas de Planmed (`/api/...`) y es el servidor Nitro quien llama al Hub.
- Un Hub que corre en el anfitrión (por ejemplo `localhost:8000`) se alcanza desde el contenedor como `http://host.docker.internal:8000/api` (el compose añade `host.docker.internal:host-gateway`). `localhost` dentro del contenedor es el propio contenedor.
- No hay URLs del Hub escritas en el código de ejecución salvo valores por defecto y comentarios de `nuxt.config.ts`; `utils/adminGuide.ts` solo cita `https://wellezyhub.com` como texto de ayuda.
- No se probó contra un Hub real desde Docker: [MANUAL].

## 7. Proxy y dirección IP del visitante

El código resuelve la IP con `shared/utils/clientIp.ts` y la usan los límites de peticiones (formularios, programa PRP y Google Reviews):

- Con `NUXT_TRUSTED_PROXY_HOPS=0` se **ignora** `X-Forwarded-For` y se usa la dirección del socket.
- Con N > 0 se toma la N-ésima entrada **contando desde el final** (las anteriores las puede inventar el cliente).
- **Local sin proxy:** `0` es lo correcto; el socket es el navegador (en Docker Desktop puede verse la IP de la pasarela de Docker, igual para todos).
- **PD detrás de Nginx Proxy Manager:** con `0` todos los visitantes comparten la IP del proxy, así que los límites pasan a ser **globales** (por ejemplo, 30 consultas a Google cada 10 minutos en total para todo el sitio). Subir a `1` solo es correcto si hay **un** proxy que añade la IP real al final de `X-Forwarded-For` y la aplicación no es alcanzable sin pasar por él. El compose de PD solo usa `expose` (sin publicar puerto), lo que apunta a eso, pero no lo demuestra: otros contenedores de la red `npm_default` también alcanzarían el puerto.
- [MANUAL] antes del despliegue: confirmar el valor actual en `.env.uat`, la configuración de NPM (que añada `X-Forwarded-For`) y que el puerto 3000 no esté publicado.

## 8. Validaciones

### 8.1 Realizadas [LOCAL]

- Sintaxis de `compose.local.yml` válida; nombre, puerto, `init`, reinicio, volumen y healthcheck leídos correctamente.
- Comando del healthcheck local y el de PD probados contra un servidor 503 y contra un puerto sin servidor.
- `unset NUXT_CRM_CLIENT_URL` del `CMD` funciona.
- Los directorios que el `.dockerignore` local excluye (`docs`, `documentacion`, `tests`, `scripts`, `scratch`, `*.md`) no son importados por el código de la aplicación (se buscó).
- Build de producción, endpoint de Google Reviews sin clave (503 `not_configured`) y con clave ficticia sin salida a Google (503 `unavailable`, sin la clave en los registros), ausencia de claves en el código público y lectura SSR de `/testimonios`: ver `14-estandar-integracion-google-maps-reviews.md`, sección 19 (ejecutados con el mismo código, fuera de Docker).

### 8.1 bis Ejecutadas por el usuario en su equipo (2026-12-01, salida pegada en el chat)

- `docker compose -f compose.local.yml config`: válido; proyecto `planmed-local`, puerto publicado 3010 → 3000, volumen `planmed_local_data`, `init`, `restart: unless-stopped`, healthcheck con `start_period` de 40 s. Las variables vacías de `docker.env` llegan al contenedor como cadenas vacías (equivale al valor por defecto de `nuxt.config.ts`).
- `docker compose -f compose.local.yml build`: **terminó bien en 211 s**. `npm ci && npm run build` se ejecutaron dentro de Docker con `node:22.23.3-bookworm-slim` (contexto de 44,39 MB) y la imagen `planmed-web-local:dev` quedó creada con las dos etapas.

Quedan por ejecutar el arranque y las comprobaciones siguientes.

### 8.2 Pendientes: ejecutar en PowerShell, en la carpeta del repositorio [MANUAL]

```powershell
cd C:\Users\pdtco\Desktop\planmed\planmed-web
Copy-Item docker.env.example docker.env          # completar a mano; opcional para un arranque sin Hub ni clave
docker compose -f compose.local.yml config       # valida el compose
docker compose -f compose.local.yml build        # compila dentro de Docker (varios minutos la primera vez)
docker compose -f compose.local.yml up -d
docker compose -f compose.local.yml ps           # esperado: planmed (healthy) tras ~40 s, 0.0.0.0:3010->3000
docker compose -f compose.local.yml logs --tail 50 planmed
curl.exe -i http://localhost:3010/api/public/google-reviews    # sin clave: 503 y "not_configured"; Content-Type application/json
# Abrir http://localhost:3010/testimonios en el navegador
docker compose -f compose.local.yml restart planmed             # el contenedor vuelve a quedar healthy
# Persistencia:
docker exec planmed-web-local sh -c "echo prueba > /app/.data/planmed-content/prueba.txt"
docker compose -f compose.local.yml down                        # SIN -v
docker compose -f compose.local.yml up -d
docker exec planmed-web-local cat /app/.data/planmed-content/prueba.txt   # esperado: prueba
docker exec planmed-web-local rm /app/.data/planmed-content/prueba.txt
# Que no haya claves en la imagen:
docker run --rm planmed-web-local:dev sh -c "grep -rIl AIza /app/.output || echo 'sin clave'"
docker run --rm planmed-web-local:dev id                         # esperado: uid=1000(node)
```

Con una clave de **pruebas** (nunca la de producción) en `docker.env`: `docker compose -f compose.local.yml up -d --force-recreate` y repetir el `curl.exe`; esperado 200 con calificación, total y hasta 5 reseñas.

## 9. Procedimiento de actualización y rollback propuesto para PD

**Propuesto a partir de los archivos de PD; ninguno de estos pasos se ha ejecutado ni verificado en PD.** El asistente no accede a PD. Revisar cada comando antes de usarlo.

### Preparación (en local)

1. Confirmar la rama y el commit que se despliegan (la integración de Google Reviews hoy **no está confirmada**; confirmar primero, sin incluir los demás cambios que hay sin confirmar en el repositorio).
2. `npm ci` y `npm run build`. Comprobar que `.output/server/index.mjs` existe y que `.output/public` no contiene `AIza`.
3. Empaquetar **solo** `.output/` (como los paquetes `planmed-*.tar.gz` anteriores) y anotar su suma de comprobación.

### En PD (usuario) [MANUAL]

1. **Respaldo.** Guardar el `.output/` actual (renombrarlo con la fecha) y etiquetar la imagen en uso para poder volver: `docker tag "$(docker inspect -f '{{.Image}}' planmed-web)" planmed-web:rollback-AAAAMMDD`.
2. **Variables.** Añadir `NUXT_GOOGLE_MAPS_API_KEY=<clave de producción>` a `.env.uat` **sin** sobrescribir las demás ni escribir la clave en ningún documento. Revisar `NUXT_TRUSTED_PROXY_HOPS` (sección 7).
3. **Actualizar.** Extraer el paquete para que quede `.output/` junto al `Dockerfile`; `docker compose build` y `docker compose up -d`. Un `restart` no basta: `env_file` solo se lee al **crear** el contenedor.
4. **Verificar:**
   - `docker compose ps`: `planmed-web` en `healthy`.
   - `docker compose logs --tail 100 planmed`: sin errores; las líneas `[google-reviews]` solo deben aparecer ante fallos.
   - `GET https://<dominio>/api/public/google-reviews`: 200, `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`, calificación y total coherentes con la ficha de Google, ≤ 5 reseñas.
   - `/testimonios` en el navegador: sección visible, fotos y enlaces correctos.
   - En Google Cloud: primeras consultas facturadas y sin errores 403 ni 429.
5. **Rollback.** Si algo falla: restaurar el `.output/` guardado y `docker compose build && docker compose up -d`, o arrancar con la imagen `planmed-web:rollback-AAAAMMDD`. Sin la clave la sección muestra un aviso y el resto de la web sigue funcionando.

## 10. Pendientes

| # | Pendiente | Tipo |
|---|---|---|
| 1 | Ejecutar las validaciones Docker de 8.2 y registrar el resultado | Validación del usuario |
| 2 | Confirmar cómo se genera y entrega `.output/` en PD | Dato de PD |
| 3 | Confirmar si `start-planmed.sh` y PM2 siguen en uso en PD | Dato de PD |
| 4 | Decidir si el healthcheck de PD debe tolerar un 503 del Hub | Decisión |
| 5 | Confirmar `NUXT_TRUSTED_PROXY_HOPS`, NPM y que el puerto no esté publicado | Seguridad en PD |
| 6 | Efecto de `NUXT_SESSION_PASSWORD` vacío en el contenedor | Prueba local |
| 7 | Configuración de Google Cloud (ver `14-…`, sección 19.5) | Usuario |
