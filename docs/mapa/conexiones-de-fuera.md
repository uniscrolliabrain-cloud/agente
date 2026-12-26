# Conexiones de fuera

Parte del [mapa de Agntia](../MAPA.md). 40 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Capacidades: lo que saben hacer

- `prepare_event` · [bootstrap.ts:36](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L36): Preparar una cita para aprobar.
- `create_calendar_event` · [bootstrap.ts:188](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L188): Crear una cita aprobada.

## Cajones: dónde se guarda

- `gmb-connection` · [gmb-routes.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gmb-routes.ts#L12): Conexión con Google Business. **A medias.**
- `redes-approved-projections` · [redes-package.ts:125](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/redes-package.ts#L125): Publicaciones de redes aprobadas. **A medias.**
- `social-connections` · [social-routes.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/social-routes.ts#L16): Conexión con redes sociales. **A medias.**
- `stripe-customer-bindings` · [billing-routes.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/billing-routes.ts#L17): Qué cliente es cada uno en Stripe. **A medias.**
- `connections` · [github.ts:85](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/github.ts#L85): Cuentas externas conectadas.
- `pmv-founder-approvals` · [pmv-agentes.ts:190](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/pmv-agentes.ts#L190): Aprobaciones de una prueba antigua.
- `stripe-events` · [billing-routes.ts:66](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/billing-routes.ts#L66): Avisos de Stripe.
- `vertical-slice-installations` · [provision-vertical-slice.ts:131](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/provision-vertical-slice.ts#L131): Instalaciones de una prueba antigua.

## Avisos: qué ha pasado

- `system.google_disconnected` · [service.ts:1177](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L1177): Google se ha desconectado.

## Rutas: lo que la app pide

### Cobros con Stripe

- `GET /api/billing/invoices` · [app.ts:1404](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1404) y [billing-routes.ts:82](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/billing-routes.ts#L82) **Sin pantalla.**
- `POST /api/billing/customer` · [app.ts:1386](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1386) **Sin pantalla.**
- `POST /api/billing/payment-link` · [app.ts:1392](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1392) **Sin pantalla.**
- `POST /api/billing/webhook` · [billing-routes.ts:35](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/billing-routes.ts#L35) **La llaman desde fuera.**

### Citas de Google

- `GET /api/calendar/events` · [app.ts:1746](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1746) **Sin pantalla.**

### Calendarios de Google

- `GET /api/calendars` · [app.ts:1745](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1745) **Sin pantalla.**

### Google Business

- `GET /api/gmb/status` · [gmb-routes.ts:10](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gmb-routes.ts#L10) **Sin pantalla.**
- `POST /api/gmb/connect` · [gmb-routes.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gmb-routes.ts#L16) **Sin pantalla.**
- `POST /api/gmb/publish` · [gmb-routes.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gmb-routes.ts#L24) **Sin pantalla.**

### Conexión con Google

- `GET /api/google/callback` · [app.ts:896](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L896)
- `GET /api/google/status` · [app.ts:1974](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1974)
- `POST /api/google/connect` · [app.ts:1952](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1952)
- `POST /api/google/disconnect` · [app.ts:1968](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1968)

### Redes sociales

- `GET /api/social/status` · [social-routes.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/social-routes.ts#L12) **Sin pantalla.**
- `POST /api/social/:network/connect` · [social-routes.ts:22](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/social-routes.ts#L22) **Sin pantalla.**
- `POST /api/social/:network/publish` · [social-routes.ts:32](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/social-routes.ts#L32) **Sin pantalla.**

## Interruptores y ajustes

### Conexiones de fuera

- `COMPOSIO_API_KEY` · [config.ts:231](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L231)
- `GMB_API_KEY` · [gmb-routes.ts:28](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gmb-routes.ts#L28)
- `GMB_CLIENT_ID` · [gmb-routes.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gmb-routes.ts#L17)
- `GOOGLE_CLIENT_ID` · [config.ts:213](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L213)
- `GOOGLE_CLIENT_SECRET` · [config.ts:214](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L214)
- `GOOGLE_HTTP_MS` · [config.ts:270](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L270)
- `GOOGLE_MAPS_API_KEY` · [leads-routes.ts:53](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/leads-routes.ts#L53)
- `IAMOTION_ASSET_GRANTS` · [final-child-packages.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/final-child-packages.ts#L43) **Sin etiqueta.**
- `SALES_QUOTE_SNAPSHOTS` · [sales-bootstrap.ts:64](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/sales-bootstrap.ts#L64) **Sin etiqueta.**
- `STRIPE_API_KEY` · [config.ts:251](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L251)
- `STRIPE_HTTP_MS` · [config.ts:274](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L274)
- `STRIPE_WEBHOOK_SECRET` · [billing-routes.ts:36](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/billing-routes.ts#L36)
- `VITE_CONNECTION_PILOT` · [CommandPalette.tsx:128](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/components/CommandPalette.tsx#L128) **Sin etiqueta.**
