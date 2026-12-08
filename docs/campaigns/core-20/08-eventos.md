# 08 — Bus, eventos, grafo y propagación transversal
Base core-07 f4994f62fa767408062a71480488b806a0a552da. Rama campaign/core-08-eventos. Base 06/07 pendiente de certificación.
Fuente audit/product-completion-20:docs/audit-product-completion-20/08.md, releída y contrastada con código acumulado.
Estado parcial, no fusionar.

| PS | Hallazgo verificado | Cambio | Commit |
|---|---|---|---|
| 01 | B18/B19: pageTenant omitía sourceId/projectId; recent SQL omitía sinceId y perdía binding de select | filtros antes LIMIT y binding correcto | 594f1711 |
| 02 | B19/B20: SQL consultaba owner plano en vez de tenant:owner | reutilizar key validada de TenantScopedStore fuera del catch, recent y aggregate | 4fff52be, 5a91e731 |
| 03 | B57: SSE owner-only, sin cancel cleanup y cola sin límite | capturar tenant de ALS, denegar sin scope, filtrar owner+tenant, cleanup en abort/cancel/backpressure | 882cde31 |

## Pruebas
tests/core-08/event-filters.test.ts, event-scope.test.ts, event-stream.test.ts. Escritas antes de cambios, commits 03bf9df0, 74bdf99c, 9cf2d0e7. No ejecutadas; rojo/verde no demostrado. PS01 recent previo podía pasar por fallback por binding roto: aislar prueba SQL para demostrar omisión. PS02 test distingue legacy y scoped; añadir dos tenants con mismo owner y conteos distintos. PS03 probar cancelación aun si assertion falla, revocación y consumidor lento. Conector obliga commits separados por archivo.

## Validación
Ejecutar npx tsx --import ./tests/setup.ts --test --test-timeout=120000 --test-force-exit tests/core-08/*.test.ts; repetir contra commits previos al fix y HEAD en worktrees. Typecheck npx tsc --noEmit -p .; regresiones tests/viva-event-integrity.test.ts, tests/events-sse.test.ts y consumidores StoreQuery, eventsRoutes, TenantScopedStore, replay. Suite completa según README, incluyendo 06/07. Verificar fixtures HTTP que montan eventsRoutes sin scope: deben usar scope autenticado, no quitar guard. Confirmar status 403 y Content-Type JSON sin headers SSE (headers se fijan antes del guard, mover si Hono conserva tipo incorrecto). Probar stream con servidor real y dos procesos, no confundir cierre por backpressure con recuperación durable. Límite 200 chunks, no bytes. No ejecutar efectos externos.

## Residuales
B13/B14 dedupe factual transaccional, B05–B08 causalidad y contratos, B11 lock order, B12/B16/B21 commit unknown/notificaciones/retención, B15/B22–B37 consumidores durables, índices, lifecycle, readiness y reacciones; B38–B44 CAS grafo, relaciones, transición y atomicidad; B45–B53 proofs, revocación externa y presupuesto; B54/B55 outcome empresarial (revalidar cambios core-03), B56 memoria, B57 auth fresca y replay, B58 cliente, B59 agregados truncados/timeline, B60 relay. B20 fallback agregado limitado sigue pendiente. B19 recent sinceId mantiene semántica legacy por ID, no cursor de commit. No sustituir EventBus/DurableProjector ni crear otro broker. Dependencias 01–07,09–17,19–20. No pruebas, typecheck ni despliegue ejecutados.
