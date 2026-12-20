# MT01 — Cimentación de Persistencia Agente

Referencias: main dcc97e7a3980e40b80ffdf422c0aef23a9de771a; Termux ea94fd6cce55e681debdfac907b0ef487512169f; Fly legacy eb035da0fceacba22b0c949e2a5f3a7f8cab0c8a.

Alcance: todo el monorepo, independiente del proveedor. Fly legacy no se reanuda. Termux continúa independientemente. No modificar código ni planes activos. Análisis estático, pruebas NOT_RUN.

## Patrimonio
- Fly tests/gates/store-list-baseline.json: 159 llamadas resueltas por TypeScript, 85 field, 45 traversal, 25 aggregate, 4 identity. Revalidar contra main; no asumir vigencia.
- Fly tests/helpers/query-budget.ts y persistence-profiles.ts: instrumentación SQL y fixtures de aislamiento reutilizables.
- Fly docs/campaigns/persistencia-fly/CENSO.json: conservar IDs y evidencias históricas, reconciliar individualmente.
- Termux backup-maintenance.ts: guard opt-in y registro de escritores, no cubre escritores no enrolados; consistencia OPPO pendiente.
- Termux backup-postgres.ts: dump custom, pgpass privado, timeout 120s, límite stdout 8 MiB; medir límites con volumen real antes de ajustar.
- Termux restore-isolated.ts: destino local vacío, mismo major, origen activo accesible, --single-transaction --no-owner --no-privileges; no acredita recuperación tras pérdida total del origen ni paridad de roles/ACL. Revisar como escenarios distintos, no defectos del alcance actual.
- Termux scripts/termux-budget.ts: medición local; no duplicar instrumentación.

## Candidatos históricos a revalidar
admin-routes.ts: audit-entries 10000, tasks/system-events 5000; admin-clients.ts files 5000; engine/feedback/scoring.ts feedback 5000; engine/events/sinks/store.ts aggregate 5001; engine/conversation.ts speak; engine/context/engine.ts assemble; engine/business/graph.ts; engine/business/resolver.ts.

## Siguiente corte
Reconciliar catálogo de colecciones, scopes y tablas SQL con productores/consumidores actuales; distinguir resuelto, parcial, pendiente, obsoleto y no certificado. Conservar evidencia por SHA y no fijar número de turnos antes de agrupar causas raíz. No construir runner ni workflows todavía.
