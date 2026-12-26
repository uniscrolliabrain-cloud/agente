# Vigilancia

Parte del [mapa de Agntia](../MAPA.md). 96 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Cajones: dónde se guarda

- `audit-entries` · [store-store.ts:184](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/audit/store-store.ts#L184) y [admin-routes.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L24): El libro de auditoría.
- `audit-migration` · [store-store.ts:93](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/audit/store-store.ts#L93): Marca de que la auditoría ya se ordenó.
- `bus-audit-observations` · [audit.ts:32](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/consumers/audit.ts#L32): Copia de los avisos importantes.
- `event-publications` · [bus.ts:260](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/bus.ts#L260): Avisos ya publicados.
- `events` · [workspace.ts:434](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/workspace.ts#L434): Avisos.
- `feedback` · [collector.ts:32](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/feedback/collector.ts#L32) y [admin-routes.ts:74](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L74) y [routes.ts:731](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/routes.ts#L731): Tus pulgares arriba y abajo.
- `llm-usage` · [service.ts:2620](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L2620) y [conversation.ts:811](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/conversation.ts#L811) y [model.ts:584](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/model.ts#L584): Gasto de los modelos.
- `maintain-cursor` · [notifications.ts:82](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/consumers/notifications.ts#L82) y [service.ts:2956](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L2956): Por dónde va la limpieza.
- `maintenance` · [service.ts:649](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L649): Tareas de limpieza.
- `metrics` · [collector.ts:21](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/metrics/collector.ts#L21): Medidas.
- `observation-company-snapshots` · [snapshots.ts:40](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/snapshots.ts#L40): Foto de la empresa en un día.
- `observation-provider-usage` · [provider-usage.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/provider-usage.ts#L24): Uso de cada proveedor de IA.
- `observation-reports` · [runs.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/runs.ts#L23) y [routes.ts:141](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L141): Informes diarios.
- `observer-egress-admission` · [egress-policy.ts:44](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observer/egress-policy.ts#L44): Permiso para que el Observador consulte fuera.
- `observer-egress-consent` · [runtime-binding.ts:74](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observer/runtime-binding.ts#L74) y [egress-policy.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observer/egress-policy.ts#L23): Tu consentimiento para ello.
- `observer-history` · [history.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observer/history.ts#L24): Preguntas hechas al Observador.
- `system-events` · [store.ts:36](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/sinks/store.ts#L36) y [bus.ts:205](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/bus.ts#L205) y [storage.ts:122](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/storage.ts#L122): El diario de todo lo que pasa.

## Avisos: qué ha pasado

- `system.error` · [types.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/types.ts#L24): Error del sistema. **A medias.**
- `system.maintenance` · [service.ts:784](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L784): Limpieza hecha.
- `system.startup` · [index.ts:64](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/index.ts#L64): El servidor arranca.

## Rutas: lo que la app pide

### Páginas públicas y estado del servidor

- `GET /` · [app.ts:2106](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2106)
- `GET /api/health` · [app.ts:869](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L869)
- `GET /api/health-deep` · [app.ts:867](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L867)
- `GET /api/health/deep` · [app.ts:868](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L868)
- `GET /legal` · [app.ts:2099](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2099)
- `GET /legal/` · [app.ts:2100](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2100)
- `GET /metrics` · [metrics-exporter.ts:18](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/metrics-exporter.ts#L18)
- `GET /modelos-voz/:name` · [asistente-modelos.ts:85](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/asistente-modelos.ts#L85) **La llaman desde fuera.**
- `GET /portal` · [app.ts:2098](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2098)
- `GET /sitio` · [app.ts:2102](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2102)
- `GET /sitio/legal` · [app.ts:2103](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2103) **La llaman desde fuera.**
- `GET /sitio/legal/` · [app.ts:2104](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2104) **La llaman desde fuera.**

### Analítica

- `GET /api/analytics/overview` · [analytics.ts:96](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/routes/analytics.ts#L96)

### Diario de lo que pasa

- `GET /api/events` · [events-routes.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/events-routes.ts#L23) **Sin pantalla.**
- `GET /api/events/aggregate` · [events-routes.ts:101](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/events-routes.ts#L101) **Sin pantalla.**
- `GET /api/events/replay` · [events-routes.ts:132](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/events-routes.ts#L132) **Sin pantalla.**
- `GET /api/events/schemas` · [events-routes.ts:107](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/events-routes.ts#L107) **Sin pantalla.**
- `GET /api/events/snapshot` · [events-routes.ts:152](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/events-routes.ts#L152) **Sin pantalla.**
- `GET /api/events/stream` · [events-routes.ts:41](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/events-routes.ts#L41) **Sin pantalla.**
- `GET /api/events/timeline` · [events-routes.ts:114](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/events-routes.ts#L114) **Sin pantalla.**

### Informes y estado del sistema

- `GET /api/observation/alerts` · [routes.ts:78](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L78)
- `GET /api/observation/bus` · [routes.ts:111](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L111)
- `GET /api/observation/census` · [routes.ts:69](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L69)
- `GET /api/observation/events/:id/chain` · [routes.ts:112](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L112)
- `GET /api/observation/graph/:id` · [routes.ts:116](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L116)
- `GET /api/observation/jev` · [routes.ts:114](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L114)
- `GET /api/observation/overview` · [routes.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L43)
- `GET /api/observation/reports` · [routes.ts:124](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L124)
- `GET /api/observation/reports/runs` · [routes.ts:139](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L139)
- `GET /api/observation/reports/runs/:runId` · [routes.ts:146](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L146)
- `GET /api/observation/slow/:jobId` · [routes.ts:113](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L113)
- `GET /api/observation/snapshots` · [routes.ts:104](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L104)
- `GET /api/observation/sops` · [routes.ts:90](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L90)
- `GET /api/observation/sops/:id` · [routes.ts:94](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L94)
- `GET /api/observation/thoughts` · [routes.ts:115](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L115)
- `GET /api/observation/turns` · [routes.ts:118](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L118)
- `GET /api/observation/turns/:inputEventId` · [routes.ts:119](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L119)
- `POST /api/observation/reports/:id/runs` · [routes.ts:125](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L125)
- `POST /api/observation/snapshots` · [routes.ts:100](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L100)

### Preguntar al Observador

- `GET /api/observer/inteligencia` · [app.ts:1215](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1215)
- `GET /api/observer/status` · [app.ts:1221](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1221)

## Interruptores y ajustes

### Encienden una función

- `AGENTE_OTEL_ENABLED` · [lifecycle.ts:28](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observability/lifecycle.ts#L28): Medidas a un panel externo. **Enciende algo.**
- `AGENTE_SENTRY_ENABLED` · [lifecycle.ts:45](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observability/lifecycle.ts#L45): Avisos de error a Sentry. **Enciende algo.**
- `OBSERVER_LLM_ENABLED` · [estado.ts:31](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L31): Preguntar al Observador. **Enciende algo.**
- `OBSERVER_SEMANTIC_ENABLED` · [runtime-binding.ts:20](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observer/runtime-binding.ts#L20): El Observador entiende contenido. **Enciende algo.**
- `RECORD_HISTORY_ENABLED` · [config.ts:299](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L299): Hoy no hace nada: lo usa una función sin conectar. **Enciende algo.**

### Vigilancia y auditoría

- `AGENTE_OTEL_ALLOWED_ORIGIN` · [lifecycle.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observability/lifecycle.ts#L29)
- `AGENTE_OTEL_BASIC_AUTH` · [lifecycle.ts:32](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observability/lifecycle.ts#L32)
- `AGENTE_OTEL_BEARER_TOKEN` · [lifecycle.ts:32](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observability/lifecycle.ts#L32)
- `AGENTE_OTEL_METRICS_ENDPOINT` · [lifecycle.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observability/lifecycle.ts#L29)
- `AGENTE_SENTRY_ALLOWED_ORIGIN` · [lifecycle.ts:46](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observability/lifecycle.ts#L46)
- `AGENTE_TELEMETRY_OPERATOR_ACTOR` · [routes.ts:56](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L56)
- `AGENTE_TELEMETRY_OPERATOR_TENANT` · [routes.ts:56](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/routes.ts#L56)
- `AGNTIA_API_URL` · [runtime-client.ts:2](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/observe/lib/runtime-client.ts#L2) **Sin etiqueta.**
- `AGNTIA_CHILDREN_TOKEN` · [repos-hijos.ts:8](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/observe/repos-hijos.ts#L8) **Sin etiqueta.**
- `AGNTIA_OBS_EMAIL` · [runtime-client.ts:2](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/observe/lib/runtime-client.ts#L2) **Sin etiqueta.**
- `AGNTIA_OBS_PASSWORD` · [runtime-client.ts:3](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/observe/lib/runtime-client.ts#L3) **Sin etiqueta.**
- `AGNTIA_OBS_PRIVATE_OUTPUT` · [runtime-informes.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/observe/runtime-informes.ts#L23) **Sin etiqueta.**
- `AGNTIA_OBS_TENANTS` · [runtime-informes.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/observe/runtime-informes.ts#L24) **Sin etiqueta.**
- `AGNTIA_PROBE_AUTOMATIC` · [chat-sonda.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/observe/chat-sonda.ts#L16) **Sin etiqueta.**
- `AUDIT_TRAIL_ENABLED` · [config.ts:298](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L298)
- `GRAFANA_URL` · [overview.ts:94](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/overview.ts#L94)
- `LOG_LEVEL` · [log.ts:100](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/log.ts#L100)
- `LOG_SAMPLE_RATE` · [log.ts:109](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/log.ts#L109)
- `METRICS_ALLOW_LOCAL_ADMIN` · [metrics-exporter.ts:26](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/metrics-exporter.ts#L26) **Sin etiqueta.**
- `METRICS_TOKEN` · [metrics-exporter.ts:20](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/metrics-exporter.ts#L20)
- `OBSERVATION_DAILY_REPORTS` · [estado.ts:81](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L81)
- `OBSERVATION_METRICS_REFRESH_MINUTES` · [index.ts:82](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/index.ts#L82)
- `OBSERVATION_MODEL_PRICES` · [learning.ts:5](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/learning.ts#L5) **Sin etiqueta.**
- `OBSERVER_LLM_API_KEY` · [gemini-provider.ts:9](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observer/gemini-provider.ts#L9) **Sin etiqueta.**
- `OBSERVER_LLM_CAPACITY` · [app.ts:1142](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1142) **Sin etiqueta.**
- `OBSERVER_LLM_DAILY_LIMIT` · [app.ts:1143](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1143) **Sin etiqueta.**
- `OBSERVER_LLM_MODEL` · [gemini-provider.ts:10](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observer/gemini-provider.ts#L10) **Sin etiqueta.**
- `SENTRY_DSN` · [lifecycle.ts:46](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observability/lifecycle.ts#L46)
- `SENTRY_ORG` · [overview.ts:95](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/overview.ts#L95) **Sin etiqueta.**
- `SENTRY_PROJECT` · [overview.ts:95](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/overview.ts#L95) **Sin etiqueta.**
