# Propiedad exclusiva de archivos

Las rutas son límites de escritura, no de lectura. Prefijo apps/server/src cuando se indique completo. EXCEPTO prevalece sobre glob. Tests focales adyacentes o nuevos con nombre AGn dentro del área propia; tests comunes quedan reservados. No editar app.ts, engine/service.ts, engine/routes.ts, cognition-v2-routes.ts, admin-routes.ts, packages/domain/src/index.ts, packages/domain/src/cognition-v2.ts, package manifests, lockfiles, migraciones compartidas ni workflows: integración central posterior. Ningún agente puede apropiarse de un archivo no listado; solicitar integración. AG3 es propietario de authority/procedure.ts y debe aplicar allí la corrección de optional outcome que AG4 especifique, sin esperar cambios cruzados de ramas; AG4 asegura protección adicional en su perímetro. AG8 posee projector.ts, AG6 solo journal/eventos. AG7 posee runtime.ts de cognición, AG5 storage/rls, AG8 memoria/contexto, AG9 meta-receipt. No editar archivos compartidos bajo pretexto de pruebas.

## AG1
apps/server/src/auth.ts; apps/server/src/auth-routes.ts; apps/server/src/auth-signup.ts; apps/server/src/tenant-principal.ts; apps/server/src/tenant-scope.ts; apps/server/src/users.ts; apps/server/src/engine/authz/**; apps/server/src/engine/security-v2/**; apps/server/src/engine/auth/**

## AG2
apps/server/src/kernel/kernel.ts; apps/server/src/kernel/lifecycle.ts; apps/server/src/kernel/snapshot.ts; apps/server/src/kernel/cognition/**; apps/server/src/kernel/cromos/**; apps/server/src/kernel/graph/**; apps/server/src/kernel/context/**; apps/server/src/kernel/authors/**; packages/domain/src/kernel.ts; packages/domain/src/kernel-contracts.ts; packages/domain/src/node-ref.ts

## AG3
apps/server/src/engine/authority/**; apps/server/src/actions.ts; packages/domain/src/operation-proposal.ts; packages/domain/src/actions.ts

## AG4
apps/server/src/engine/execution/** EXCEPTO pattern-*.ts; apps/server/src/engine/sop-executor.ts; apps/server/src/engine/worker.ts; apps/server/src/engine/retry.ts; apps/server/src/engine/dead-letter.ts; apps/server/src/engine/idempotency.ts; apps/server/src/engine/state-machines.ts; packages/domain/src/outcome.ts; packages/domain/src/runtime-outcome.ts; packages/domain/src/runtime.ts; packages/domain/src/sop.ts

## AG5
apps/server/src/db.ts; apps/server/src/db-rls.ts; apps/server/src/db-tenant.ts; apps/server/src/engine/tenant-records.ts; apps/server/src/engine/transaction.ts; apps/server/src/kernel/tenancy/**; apps/server/src/engine/cognition/v2/storage.ts; apps/server/src/engine/cognition/v2/rls.ts; apps/server/src/files.ts

## AG6
apps/server/src/engine/events/**; apps/server/src/events-routes.ts; apps/server/src/kernel/audit/**; apps/server/src/kernel/subscribers/**; apps/server/src/engine/audit-trail/**; apps/server/src/engine/metrics/**; apps/server/src/engine/observability/**; apps/server/src/log.ts; apps/server/src/metrics-exporter.ts

## AG7
apps/server/src/engine/cognition/v2/chat-agent.ts; apps/server/src/engine/cognition/v2/human-turns.ts; apps/server/src/engine/cognition/v2/delivery-recovery.ts; apps/server/src/engine/cognition/v2/inference.ts; apps/server/src/engine/cognition/v2/public-text-event.ts; apps/server/src/engine/cognition/v2/presenter.ts; apps/server/src/engine/cognition/v2/runtime.ts; apps/server/src/engine/cognition/v2/slow.ts; apps/server/src/engine/cognition/v2/slow-observation.ts; apps/server/src/engine/cognition/v2/workers.ts; apps/server/src/engine/cognition/v2/jev-*.ts; apps/server/src/engine/cognition/v2/prompts.ts; apps/server/src/engine/conversation.ts; apps/web/src/components/chat-ux-v2/**

## AG8
apps/server/src/engine/cognition/v2/memory.ts; apps/server/src/engine/cognition/v2/receipt-memory.ts; apps/server/src/engine/cognition/v2/longitudinal/**; apps/server/src/engine/cognition/v2/rag.ts; apps/server/src/engine/cognition/v2/attention.ts; apps/server/src/engine/cognition/v2/context.ts; apps/server/src/engine/cognition/v2/graph.ts; apps/server/src/engine/cognition/v2/projector.ts; apps/server/src/engine/memory.ts; apps/server/src/engine/rag.ts; apps/server/src/engine/embeddings.ts; apps/server/src/engine/context/** EXCEPTO meta-hints-prompt.ts; apps/server/src/rag-routes.ts

## AG9
apps/server/src/engine/observer/**; apps/server/src/engine/feedback/**; apps/server/src/engine/learning/**; apps/server/src/engine/learning.ts; apps/server/src/engine/context/meta-hints-prompt.ts; apps/server/src/engine/execution/pattern-*.ts; apps/server/src/engine/cognition/v2/meta-receipt.ts

## AG10
apps/server/src/engine/build-applier.ts; apps/server/src/engine/business/**; apps/server/src/engine/business.ts; apps/server/src/engine/actors/**; apps/server/src/engine/agents/**; packages/domain/src/actors/**; packages/domain/src/company-definition.ts; packages/domain/src/organizational-primitives.ts; apps/server/src/maitreya-publication.ts

Si dos agentes necesitan mismo contrato, conservar compatibilidad hacia atrás y documentar patch de convergencia. El coordinador resuelve conflictos tras revisar los 30 MT.

## Adenda de arranque REV3
AG3: apps/server/src/google-auth.ts (binding generación y autoridad fresca; no modificar auth.ts de AG1). AG4: apps/server/src/engine/capabilities/** y packages/domain/src/capability.ts; packages/domain/src/capability-package.ts; apps/server/src/billing-routes.ts (vínculo tenant/customer y outcome honesto; no tocar proveedores reales). AG7: apps/server/src/conversation-history.ts y apps/server/src/conversation-turn.ts si se recuperan de C04. Los nuevos límites prevalecen sobre la reserva anterior de capabilities en ADDENDUM. app.ts/service.ts y rutas compartidas siguen reservados. No ampliar conectores ni instalación dinámica fuera de los 30 MT.