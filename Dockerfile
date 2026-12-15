# syntax=docker/dockerfile:1
# Planmed · imagen de la aplicación (PD y pruebas: la MISMA imagen, solo cambia el `.env` que recibe el contenedor). Mismo enfoque que Crediestética: la imagen COMPILA dentro de Docker (`npm ci` + `npm run build`) y la
# etapa final ejecuta exactamente ese artefacto, sin depender de un `.output/` generado a mano en el disco.
#
# El build NO necesita variables de entorno: toda la configuración se lee con `useRuntimeConfig()` en ejecución (NUXT_*). Ningún secreto entra en la
# imagen (ni por ARG/ENV ni por COPY: el contexto excluye `.env*`, ver Dockerfile.dockerignore). Las variables se entregan al contenedor con `env_file`.
# PRODUCCIÓN: partir de `.env.production.example` (NUXT_WELLEZY_API_BASE_URL=https://wellezyhub.com/api, NUNCA localhost). Guía: documentacion/documentacion-maestra-planmed/21-despliegue-docker-pd.md

ARG NODE_IMAGE=node:22.23.3-bookworm-slim

# ── Etapa 1: compilación ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS build
WORKDIR /app
COPY . .
# `npm ci` respeta package-lock.json; su script postinstall (`nuxt prepare`) necesita el código fuente, por eso se copia antes.
RUN npm ci --no-audit --no-fund && npm run build

# ── Etapa 2: ejecución ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS runtime
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /app/.output /app/.output
# Directorio persistente del contenido editable (NUXT_PLANMED_CONTENT_DIR=/app/.data/planmed-content).
RUN mkdir -p /app/.data/planmed-content && chown -R node:node /app/.data
USER node
EXPOSE 3000
# Igual que en PD: se elimina NUXT_CRM_CLIENT_URL (variable heredada de una integración anterior del CRM que el código actual no usa).
CMD ["sh", "-c", "unset NUXT_CRM_CLIENT_URL; exec node .output/server/index.mjs"]
