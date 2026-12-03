# Estado reconciliado
Base anterior 7c3589239395ace0b7b9086e7eb2775361302550; HEAD de evidencia 65126eb79b685e7760c1129803879f77d5505e14. Comparación GitHub: 8 commits ahead, 0 behind, 52 archivos. No se recuperó la lista individual completa de commits (respuesta sin parents); evidencia por comparación y lectura de archivos, no atribución individual.
## Avances que NO se deben repetir
- app.ts registra POST /api/actor-activation/requests, /decisions, /apply, facade createScopedActorActivationService y mapeo de errores. C02.09 pasa de implementación pendiente a hardening.
- scripts/lib/viva-actor-activation.ts: ApprovalRequest, digest de transición, CAS, revisión, recibo, replay, evento staged actor.activation.changed. Revisar atomicidad real, no crear otro bus.
- kernel/personas-bootstrap.ts: loadInstalledPersonas, refreshInstalledPersona, createPersonaActivationReconciler; registro y reconciliación ya existen. C02.10 pasa a pruebas de convergencia.
- provision-vertical-slice.ts valida head/receipt en reinstalación. C02.11 parcialmente implementada.
- events/types.ts y schemas.ts contienen evento nuevo. runtime.ts, routes/views.ts, routes/workspaces.ts, useWorkspaceView.ts y WorkspaceDemo.tsx modificados: revisar semántica exacta antes de tocar.
- 12 manifests genéricos draft en docs/actors/fractal/manifests, 36 archivos; procedencia commit/blob y hashes de componentes. No son actores activados.
- tests/auth-me-tenant.test.ts, cognition-v2-runtime.test.ts, event-bus.test.ts, vertical-slice-provision.test.ts, views-route.test.ts ampliados. No se ejecutaron en esta sesión.
## Invariantes
Slow propone, kernel autoriza, runtime ejecuta, Fast comunica. JEV no autoridad. Un runtime, un compilador, un léxico, bus append-only. Deny default, fail closed, tenant explícito, evidencia durable, revocación, idempotencia. Relaciones profesionales, K1–K5 y conocimiento no permisos. UI Lab demo no evidencia de producción. Mantener Observer independiente read-only.
## Próxima tarea
Completar documentación entregas 2–3; después C02-H01 y C01-H01 en paralelo solo si no comparten escrituras. Certificación NO_GO hasta evidencia nueva. Gate histórico 10/10 no transferible al HEAD actual.
