# 21 · Despliegue con Docker en PD (producción)

Imagen única (`Dockerfile`): compila dentro de Docker (`npm ci` + `npm run build`), corre como usuario `node` y NO contiene secretos. La configuración llega en ejecución por `.env` (`NUXT_*`).

## Archivos
- `Dockerfile` / `Dockerfile.dockerignore`: imagen. El contexto excluye `.env*`, `docker.env*`, `.git`, `.data`, `tests`, `documentacion`.
- `compose.yml`: servicio `planmed` (puerto 3000, healthcheck, `restart: unless-stopped`, volumen `./contenido` → `/app/.data/planmed-content`).
- `.env.production.example`: plantilla del `.env` de PD (copiar a `.env` en el servidor; nunca se versiona).

## Regla permanente
`NUXT_WELLEZY_API_BASE_URL` en PD = `https://wellezyhub.com/api`. Jamás `http://localhost:8000/api`. Lo cubre `tests/docker/docker-config.test.ts` (sobre la plantilla) y se verifica a mano en el `.env` real antes de levantar.

## Pasos en el servidor de PD
1. `git pull origin main` (rama `main`).
2. `cp .env.production.example .env` (solo la primera vez) y completar: `NUXT_SESSION_PASSWORD` (≥32 aleatorios), `NUXT_MAIL_*`, `NUXT_CRM_FORM_URL`, `NUXT_GOOGLE_MAPS_API_KEY`, `NUXT_HUB_INTEGRATION_KEY_ID/SECRET`, destinatarios `NUXT_*_TO`.
3. Verificar: `grep NUXT_WELLEZY_API_BASE_URL .env` → `https://wellezyhub.com/api`.
4. Asegurar la carpeta `./contenido` (contenido editable: Nosotros, clínicas, tasa, páginas). Si no existe en el servidor, copiarla desde el entorno vigente antes de levantar; el volumen la monta sobre la de la imagen.
5. `docker compose build && docker compose up -d`.
6. Comprobar: `docker compose ps` (healthy), `curl -I http://127.0.0.1:3000/`, `/robots.txt`, `/sitemap.xml`, `/comentarios` (302).
7. Si hay un proxy (Nginx Proxy Manager) delante, recién entonces evaluar `NUXT_TRUSTED_PROXY_HOPS=1`.

## Reversa
Etiquetar la imagen previa antes de reconstruir (`docker tag planmed-web:latest planmed-web:previa`) para volver con `docker compose up -d` tras cambiar `image:`.

## Estado de verificación
No se pudo construir la imagen en el entorno de Claude (sin Docker). Validado: configuración estática y pruebas `tests/docker`; el `package-lock.json` incluye los binarios linux-x64-gnu necesarios para `npm ci` en la imagen. La primera construcción real ocurre en la máquina del administrador.
