# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-14T12:46:13.124Z · desde 2026-12-13T12:46:12.575Z

## Gates
- ✅ typecheck
- ✅ web typecheck
- ✅ arquitectura
- ✅ capacidades
- ✅ audit contratos
- ✅ audit idempotencia
- ✅ audit anclas
- ✅ audit tenant-default
- ✅ audit coherencia
- ✅ secretos
- ✅ build servidor
- ✅ build web
- ❌ lint (biome)

## main · 31 commit(s)
- `d8659c3c` feat(observation): Slow por dentro, SOPs, consumo, replay de turnos y alertas (Claude)
- `b4075be0` merge: observabilidad — lentes de agentes, atención, tiempos Fast y operaciones del kernel (Claude)
- `7103b8f5` Merge pull request #86 from uniscrolliabrain-cloud/docs/canonical-reconciled-20261214 (uniscrolliabrain-cloud)
- `02510d9b` docs: trace SOP composition and Pattern Factory boundaries MT06 (uniscrolliabrain-cloud)
- `ae3a0d13` docs: document MT05 cognitive wiring and activation boundaries (uniscrolliabrain-cloud)
- `4b6554ac` docs(operaciones): registrar trazado MT04 de autoridad y ejecución (uniscrolliabrain-cloud)
- `337e3da3` docs(operaciones): registrar trazado MT03 de eventos y causalidad (uniscrolliabrain-cloud)
- `0fe95df6` docs(operaciones): registrar trazado MT02 de identidad y persistencia (uniscrolliabrain-cloud)
- `d074befc` docs(operaciones): registrar trazado MT01 del núcleo actual (uniscrolliabrain-cloud)
- `a9f8dc34` docs(operaciones): dirección operativa de AgntiaPro (uniscrolliabrain-cloud)
- `2fa1748a` AG1: integrate reusable cybersecurity installer and pin tooling (uniscrolliabrain-cloud)
- `0d8b4cce` docs: record MT01 archaeology of cognitive architecture and pattern factory (uniscrolliabrain-cloud)
- `0e708f86` merge(B33): share package pins across API and both workers (Alfonso Luna de Prado)
- `10b5e99a` merge(B33): preserve main manual, resources and archive layout (Alfonso Luna de Prado)
- `39339476` docs(B33): record convergence and finalize strict types (Alfonso Luna de Prado)
- `30ebff58` merge(B33): preserve main documentation consolidation (Alfonso Luna de Prado)
- `6aba3ad5` fix(B33): commit kernel admission and task atomically (Alfonso Luna de Prado)
- `a9bf7249` feat(B33): supply the governed catalog to Slow inference (Alfonso Luna de Prado)
- `b50fdb3e` feat(B33): admit verified Slow drafts into human review (Alfonso Luna de Prado)
- `83a7c300` fix(B33): avoid reentrant persona publication waits (Alfonso Luna de Prado)
- `f761b6a5` fix(cognition): reject missing professional provenance before hashing (Alfonso Luna de Prado)
- `95500366` fix(B33): recheck live accounts at Kernel authority boundaries (Alfonso Luna de Prado)
- `4f41c7f9` fix(B33): resume bound approvals after interruption (Alfonso Luna de Prado)
- `a12dd5c2` ci(B33): certify restricted PostgreSQL fixtures on convergence (Alfonso Luna de Prado)
- `d04f4de8` ci(core): exercise cognition and durable events on isolated PostgreSQL 17 (Alfonso Luna de Prado)
- `655df777` fix(B33): share owner-bound Kernel turn reads (Alfonso Luna de Prado)
- `76e70fdb` test(kernel): exercise the real turn authorization in the route fixtures (Alfonso Luna de Prado)
- `f990d939` fix(cognition): reconcile expired JEV receipts in the durable worker (Alfonso Luna de Prado)
- `c0f76128` fix(cognition): classify completed Fast journal turns through JEV (Alfonso Luna de Prado)
- `9067cea6` merge(B33): incorporate current main and Observation work (Alfonso Luna de Prado)

## Ramas activas con trabajo fuera de main · 39
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `obs/observatorio` | 2 | 2 | 0 |
| `campaign/core12-entrega` | 2 | 2 | 0 |
| `obs/campanas` | 1 | 1 | 0 |
| `campaign/core12-ag03-autoridad-efectos` | 20 | 20 | 6 |
| `campaign/core12-ag05-rls-cognition` | 17 | 17 | 6 |
| `campaign/core12-ag08-pattern-publication` | 7 | 7 | 6 |
| `campaign/core12-ag07-sop-procedure` | 8 | 8 | 6 |
| `campaign/core12-ag02-c8-verticales` | 13 | 13 | 6 |
| `campaign/core12-ag11-superficies` | 17 | 17 | 6 |
| `campaign/core12-ag10-arqueologia-p03` | 8 | 8 | 6 |
| `campaign/core12-ag09-empresa-c9` | 13 | 13 | 6 |
| `campaign/core12-ag12-certificacion-e2e` | 8 | 8 | 6 |
| `campaign/core12-ag04-bus-resultados` | 11 | 11 | 6 |
| `campaign/core12-ag06-laia-jev` | 11 | 11 | 6 |
| `campaign/core12-ag01-c8-registro` | 7 | 7 | 6 |
| `campaign/core12-convergencia` | 10 | 10 | 6 |
| `convergencia_repos_hijos` | 13 | 13 | 6 |
| `composio-y-api` | 10 | 10 | 29 |
| `fix/mi-empresa-ux-detalles` | 12 | 12 | 31 |
| `docs/canonical-20261213` | 20 | 20 | 72 |
| `docs/operaciones` | 1 | 1 | 34 |
| `repo-hijo` | 27 | 27 | 76 |
| `campaign/install-ag7-integrations` | 29 | 29 | 34 |
| `campaign/install-ag10-ventas-main` | 5 | 5 | 59 |
| `campaign/install-ag3-webstudio` | 14 | 14 | 34 |
| `campaign/install-ag2-iamotion-integrate` | 7 | 7 | 59 |
| `campaign/install-ag8-marketing` | 12 | 12 | 35 |
| `campaign/install-ag6-video-main` | 3 | 3 | 59 |
| `campaign/install-ag5-branding-main` | 1 | 1 | 59 |
| `campaign/install-ag1-ciberseguridad-main` | 4 | 4 | 36 |
| `campaign/install-ag9-redes` | 30 | 30 | 59 |
| `campaign/install-ag2-iamotion-main` | 4 | 4 | 76 |
| `campaign/install-ag1-ciberseguridad` | 12 | 12 | 80 |
| `campaign/install-ag6-video` | 8 | 8 | 80 |
| `campaign/install-ag10-ventas` | 12 | 12 | 80 |
| `campaign/install-ag4-clientes-main` | 4 | 4 | 76 |
| `campaign/install-ag5-branding` | 11 | 11 | 80 |
| `campaign/install-ag2-iamotion` | 13 | 13 | 319 ⚠️ |
| `campaign/install-ag4-clientes` | 6 | 6 | 319 ⚠️ |

## Zonas más tocadas
- `docs/legacy/docs`: 2402
- `docs/legacy/apps`: 744
- `legacy/docs/convergencia-operativa-12x4`: 648
- `legacy/apps/ui-lab`: 571
- `docs/legacy/clientes`: 404
- `legacy/clientes/agntia`: 390
- `docs/legacy/packages`: 376
- `legacy/packages/workspaces`: 375
- `legacy/docs/campaigns`: 301
- `legacy/docs/miniaudits`: 166
- `legacy/apps/web`: 158
- `legacy/docs/plano`: 145
- `apps/server/src/engine/capabilities`: 118
- `docs/campaigns/core12`: 110
- `legacy/docs/auditoria-integral-30-angulos`: 106

## Autores
- uniscrolliabrain-cloud: 442
- Claude: 22
- Alfonso Luna de Prado: 19
- github-actions[bot]: 3
- Codex: 1
- agntia-install-ci: 1

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 463
- Tests fuera de `tests/` (no se ejecutan): 28
  - `apps/server/src/code/attachment-metadata.test.ts`
  - `apps/server/src/code/attachment-source.test.ts`
  - `apps/server/src/code/attachment-store.test.ts`
  - `apps/server/src/code/attachment-transfer.test.ts`
  - `apps/server/src/code/attachment-vision.test.ts`
  - `apps/server/src/code/chat-history-attachments.test.ts`
  - `apps/server/src/code/cli-continuity.test.ts`
  - `apps/server/src/code/cognition/bridge.test.ts`
  - `apps/server/src/code/cognition/campaign-provider.test.ts`
  - `apps/server/src/code/cognition/context.test.ts`
  - `apps/server/src/code/cognition/continuity.test.ts`
  - `apps/server/src/code/cognition/control.test.ts`
  - `apps/server/src/code/cognition/focus.test.ts`
  - `apps/server/src/code/cognition/journal.test.ts`
  - `apps/server/src/code/cognition/observer.test.ts`
  - `apps/server/src/code/cognition/output.test.ts`
  - `apps/server/src/code/cognition/prompt.test.ts`
  - `apps/server/src/code/cognition/runner.test.ts`
  - `apps/server/src/code/cognition/session.test.ts`
  - `apps/server/src/code/native-session.test.ts`
  - `apps/server/src/code/terminal.test.ts`
  - `apps/server/src/db-ag5.test.ts`
  - `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
  - `apps/server/src/engine/authz/pdp.ag1.test.ts`
  - `apps/server/src/engine/authz/revocation.ag1.test.ts`
  - `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
  - `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
  - `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
