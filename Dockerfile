# syntax=docker/dockerfile:1.7
# Imagen del API de Laia (backend + packages compartidos).
# El browser worker (Playwright) y el computer (Docker Linux) son contenedores aparte.

# ---------- build ----------
FROM node:22-bookworm-slim AS build
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable && corepack prepare pnpm@11.19.0 --activate
WORKDIR /app
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile
# DOCKER_BUILD_WEB_V1 - el API sirve apps/web/dist en el mismo origen
# (app.ts, serveStatic). Sin este build la imagen arranca solo con API y el
# panel da 404, que es peor que un fallo de build visible.
RUN pnpm build:server && pnpm --filter @agente/web build \
    && chmod a+r package.json prod-ca-2021.crt \
    && chmod -R a+rX dist apps/web/dist clientes/_template clientes/maitreya/personas apps/computer/workspace-template

# ---------- runtime ----------
FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates tini \
    && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# app.ts resuelve ../apps/web/dist desde dist/apps/server/src.
COPY --from=build /app/apps/web/dist ./dist/apps/web/dist
COPY --from=build /app/package.json ./package.json
# C8 pins verify vendored SDK bytes at startup; retain archives in runtime.
COPY --from=build /app/vendor ./vendor
COPY --from=build /app/prod-ca-2021.crt ./prod-ca-2021.crt
# PERSONAS_TEMPLATE_IN_IMAGE_V1 (campana 09) - el alta compila las personas de
# la plantilla; sin ella en la imagen no hay Laia/Marcos que instalar.
COPY --from=build /app/clientes/_template ./clientes/_template
# The signup compiler validates the pinned Maitreya actor sources in dist.
COPY --from=build /app/clientes/maitreya/personas ./dist/clientes/maitreya/personas
COPY --from=build /app/apps/computer/workspace-template ./dist/apps/computer/workspace-template
RUN mkdir -p /data && chown -R node:node /data
ENV DATA_DIR=/data
USER node
# Verify the startup certificate and signup assets with the runtime permissions.
RUN test -r /app/prod-ca-2021.crt \
    && test -r /app/dist/clientes/maitreya/personas/laia/actor/identity.json \
    && test -r /app/vendor/agntia-motion-0.0.1-alpha.0.tgz \
    && test -r /app/vendor/agntia-ventas-sales-0.1.0.tgz \
    && test -r /app/dist/vendor/agntia-webstudio-capabilities-0.2.0.tgz
EXPOSE 8787
ENTRYPOINT ["/usr/bin/tini","--"]
CMD ["node","dist/apps/server/src/index.js"]
