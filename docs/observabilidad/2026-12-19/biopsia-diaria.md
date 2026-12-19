# Biopsia diaria · 30 dominios
Generado 2026-12-19T09:35:25.799Z · main `c783baed3`

Los 30 dominios de la Biopsia-30 medidos sobre main. Cifras = hechos estáticos, no juicio de calidad; entre paréntesis, la diferencia con el día anterior.

## Señales del día
- BIO-03 Propuestas, decisiones, aprobaciones y recibos: 1 fichero(s) nuevo(s) sin importadores
- BIO-04 Runtime, jobs, ejecución durable y recuperación: 1 fichero(s) nuevo(s) sin importadores
- BIO-28 Superficies, workspaces y aplicaciones: 1 fichero(s) nuevo(s) sin importadores

## Anatomía, cableado y verificabilidad (B01, B03, B05, B07, B16)
| BIO | Dominio | Ficheros | Líneas | Consumidores | Tests que lo importan | Sin importadores | Commits 1d/7d |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Kernel axiomático e invariantes | 59 | 6701 | 31 | 31 | 0 | 0/22 |
| 02 | Identidad, autenticación, autoridad y PDP | 23 | 2890 | 32 | 28 | 2 | 0/29 |
| 03 | Propuestas, decisiones, aprobaciones y recibos | 15 (+1) | 2926 (+32) | 8 | 27 | 2 (+1) | 0/50 |
| 04 | Runtime, jobs, ejecución durable y recuperación | 20 (+1) | 3822 (+82) | 27 | 57 | 1 (+1) | 0/24 |
| 05 | Bus de eventos, causalidad y comunicación | 28 | 3736 | 43 | 39 | 3 | 0/20 |
| 06 | Fast, conversación y continuidad | 22 (+4) | 4181 (+409) | 21 | 35 (+1) | 0 | 8/59 |
| 07 | Slow, deliberación y propuestas cognitivas | 5 | 710 (+10) | 14 | 18 | 0 | 0/17 |
| 08 | JEV, metacognición y habilidades cognitivas | 5 | 351 | 4 | 4 | 0 | 0/8 |
| 09 | Memorias, memoria longitudinal y aprendizaje | 14 | 2017 | 15 | 21 | 0 | 0/14 |
| 10 | Global Attention Workspace y contexto | 10 | 1508 (+82) | 41 | 39 (+1) | 1 | 1/14 |
| 11 | RAG, embeddings, ingesta y recuperación | 6 | 1361 (+37) | 13 | 16 | 0 | 3/21 |
| 12 | Grafo polimórfico y propagación | 16 | 2600 | 32 | 27 | 0 | 0/7 |
| 13 | Observer, feedback y MetaHints | 10 | 767 | 5 | 8 | 1 | 0/2 |
| 14 | Pattern Factory y aprendizaje procedimental | 5 | 393 | 3 | 4 | 0 | 0/4 |
| 15 | Representaciones, intención y selección contextual | 5 | 1019 (+136) | 6 | 10 (+1) | 0 | 3/9 |
| 16 | Compilador empresarial, C9 y BuildApplier | 4 | 674 | 9 | 3 | 0 | 0/5 |
| 17 | FRACTAL, AGNTES e identidades profesionales | 34 | 3259 | 19 | 34 | 0 | 0/18 |
| 18 | Objetivos, planificación y replanificación | 5 | 566 | 1 | 4 | 0 | 0/0 |
| 19 | Agenda, scheduler, recurrencias y disparadores | 5 | 1630 | 11 | 15 | 0 | 0/3 |
| 20 | Mi Empresa, documentos y estado empresarial | 26 | 4358 | 15 | 15 | 1 | 0/50 |
| 21 | SOPs, intérprete de procedimientos y pipelines | 5 | 1559 | 4 | 9 | 0 | 0/8 |
| 22 | Skills, registro de capacidades y CapabilityRunner | 11 | 1630 | 47 | 58 | 0 | 0/13 |
| 23 | Repos hijos, SDK, paquetes y autoinstalación | 33 | 2572 | 20 | 46 | 3 | 0/85 |
| 24 | Conectores, APIs, MCP, Composio y OAuth | 351 | 16837 | 25 | 36 | 32 | 0/381 |
| 25 | Computer, sandboxes y ejecución remota | 16 | 2627 | 5 | 7 | 3 | 0/5 |
| 26 | Agntia Code y motores de programación | 50 | 4151 | 6 | 24 | 9 | 0/24 |
| 27 | Chat universal, voz, avatar y canales | 13 | 1459 | 3 | 7 | 0 | 0/5 |
| 28 | Superficies, workspaces y aplicaciones | 372 (+5) | 35224 (+344) | 31 | 34 (+1) | 25 (+1) | 11/367 |
| 29 | Persistencia, multitenancy y RLS | 14 | 2838 (+1) | 261 | 305 (+1) | 0 | 0/18 |
| 30 | Observabilidad, telemetría y supervisión | 67 | 5282 (+11) | 44 | 22 | 24 | 1/147 |

## Patología, legacy, contratos y observabilidad (B06, B08, B11, B12, B13, B17)
| BIO | TODO/FIXME | Legacy | Stubs | `any` | Supresiones | catch vacíos | process.env | Instrumentación | console.* |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 3 | 6 | 0 | 3 | 0 | 13 | 11 | 12 | 4 |
| 02 | 0 | 14 | 0 | 0 | 0 | 1 | 9 | 6 | 0 |
| 03 | 0 | 3 | 0 | 0 | 0 | 2 | 2 | 13 | 0 |
| 04 | 0 | 17 | 1 | 0 | 0 | 8 | 11 | 7 | 2 |
| 05 | 0 | 1 | 1 | 0 | 0 | 15 | 2 | 7 | 0 |
| 06 | 0 | 4 | 0 | 0 | 2 | 15 | 8 | 4 | 2 |
| 07 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 9 | 0 |
| 08 | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| 09 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| 10 | 0 | 2 | 0 | 0 | 0 | 1 | 2 | 1 | 0 |
| 11 | 0 | 5 | 0 | 0 | 0 | 0 | 10 | 1 | 0 |
| 12 | 1 | 5 | 0 | 3 | 0 | 5 | 0 | 5 | 0 |
| 13 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 15 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| 16 | 0 | 4 | 0 | 0 | 0 | 1 | 0 | 1 | 0 |
| 17 | 0 | 7 | 0 | 0 | 0 | 5 | 1 | 5 | 5 |
| 18 | 0 | 0 | 1 | 0 | 0 | 3 | 0 | 0 | 0 |
| 19 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| 20 | 0 | 4 | 0 | 0 | 0 | 1 | 0 | 5 | 0 |
| 21 | 0 | 6 | 0 | 4 | 0 | 2 | 0 | 1 | 0 |
| 22 | 1 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 23 | 0 | 10 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| 24 | 0 | 6 | 3 | 0 | 0 | 10 | 8 | 166 | 0 |
| 25 | 0 | 0 | 0 | 0 | 0 | 10 | 15 | 0 | 23 |
| 26 | 0 | 0 | 0 | 0 | 0 | 11 | 59 | 0 | 4 |
| 27 | 0 | 1 | 0 | 0 | 0 | 2 | 4 | 0 | 0 |
| 28 | 0 | 209 | 7 | 12 | 11 | 7 | 0 | 0 | 0 |
| 29 | 1 | 10 | 0 | 0 | 0 | 1 | 6 | 1 | 1 |
| 30 | 9 | 27 | 17 | 15 | 12 | 7 | 20 | 43 | 16 |

## Candidatos a código muerto (B07: sin importadores estáticos ni dinámicos; revisar registros por nombre antes de retirar)
- **BIO-02** `apps/server/src/engine/authz/with-read.ts`, `apps/server/src/middleware/user-header.ts`
- **BIO-03** `apps/server/src/engine/authority/response-edit-draft.ts`, `apps/server/src/engine/provenance.ts`
- **BIO-04** `apps/server/src/engine/execution/response-edit.ts`
- **BIO-05** `apps/server/src/engine/events/exporters/kafka.ts`, `apps/server/src/engine/events/replay.ts`, `apps/server/src/engine/events/snapshot.ts`
- **BIO-10** `apps/server/src/engine/context/meta-hints-prompt.ts`
- **BIO-13** `apps/server/src/engine/context/meta-hints-prompt.ts`
- **BIO-20** `apps/web/src/workspaces/company-v2/CompanyApp.tsx`
- **BIO-23** `apps/server/src/engine/capabilities/branding-source.ts`, `apps/server/src/engine/capabilities/child-bindings.ts`, `scripts/capability-pins.ts`
- **BIO-24** `packages/integrations/src/stubs/gmb.ts`, `packages/integrations/src/stubs/social.ts`, `packages/workspaces/02-whatsapp/src/domain/entities.ts`, `packages/workspaces/03-hubspot/src/domain/entities.ts`, `packages/workspaces/04-holded/src/domain/entities.ts`, `packages/workspaces/05-google-drive/src/domain/entities.ts`, `packages/workspaces/06-google-calendar/src/domain/entities.ts`, `packages/workspaces/08-chatgpt/src/domain/entities.ts`, `packages/workspaces/09-airtable/src/domain/entities.ts`, `packages/workspaces/10-perdoo/src/domain/entities.ts`, `packages/workspaces/11-holded-tesoreria/src/domain/entities.ts`, `packages/workspaces/12-odoo-purchase/src/domain/entities.ts` … y 20 más
- **BIO-25** `apps/worker/code-browser-smoke.mjs`, `apps/worker/om-chat-acceptance.mjs`, `apps/worker/tests/run-docker.mjs`
- **BIO-26** `apps/server/src/code/cli.ts`, `apps/server/src/code/inspect.ts`, `apps/server/src/code/mcp-probe.mjs`, `apps/server/src/code/tool-client.mjs`, `apps/web/src/workspaces/code-v1/components/BuildWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/LearningWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/PublishWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/QualityWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/TechnicalWorkspace.tsx`
- **BIO-28** `apps/web/src/components/CommandCenterView.tsx`, `apps/web/src/components/ControlCenterView.tsx`, `apps/web/src/components/DockRail.tsx`, `apps/web/src/components/DocumentsView.tsx`, `apps/web/src/components/LiveItem.tsx`, `apps/web/src/components/Login.tsx`, `apps/web/src/components/MemoryView.tsx`, `apps/web/src/components/ProjectsView.tsx`, `apps/web/src/components/TasksView.tsx`, `apps/web/src/components/TeamView.tsx`, `apps/web/src/components/UsersView.tsx`, `apps/web/src/components/VerticalSliceOperationsView.tsx` … y 13 más
- **BIO-30** `scripts/observe/api.ts`, `scripts/observe/arquitectura.ts`, `scripts/observe/auditorias.ts`, `scripts/observe/biopsia-diaria.ts`, `scripts/observe/campaign-report.ts`, `scripts/observe/capacidades.ts`, `scripts/observe/certificado.ts`, `scripts/observe/chat-sonda.ts`, `scripts/observe/code-report.ts`, `scripts/observe/configuracion.ts`, `scripts/observe/convergencias.ts`, `scripts/observe/dependencias.ts` … y 12 más

## Ficheros de más de 800 líneas (B14, B15)
- **BIO-03** `apps/server/src/actions.ts (1361)`
- **BIO-04** `apps/server/src/engine/worker.ts (1170)`
- **BIO-05** `apps/server/src/engine/events/schemas.ts (1178)`
- **BIO-06** `apps/server/src/engine/conversation.ts (1483)`
- **BIO-19** `apps/server/src/workspace.ts (993)`
- **BIO-20** `apps/web/src/workspaces/company-v2/CompanyApp.tsx (1000)`, `apps/web/src/workspaces/company-v2/company-data.ts (839)`
- **BIO-21** `apps/server/src/engine/sop-executor.ts (1330)`
- **BIO-24** `packages/integrations/src/google.ts (1045)`
- **BIO-25** `apps/server/src/computer.ts (912)`
- **BIO-26** `apps/web/src/workspaces/code-v1/code-data.ts (855)`
- **BIO-28** `apps/web/src/workspaces/code-v1/code-data.ts (855)`, `apps/web/src/workspaces/company-v2/CompanyApp.tsx (1000)`, `apps/web/src/workspaces/company-v2/company-data.ts (839)`
- **BIO-29** `apps/server/src/db.ts (858)`

## Código sin dominio asignado · 189
Ficheros de servidor o paquetes que no caen en ninguno de los 30 dominios (ajustar `scripts/observe/lib/domains.ts`).
- `apps/server/src/acme-owner.ts`
- `apps/server/src/admin-clients.ts`
- `apps/server/src/admin-routes.ts`
- `apps/server/src/admin-tenants.ts`
- `apps/server/src/agent.ts`
- `apps/server/src/agntia-notebook-seed.ts`
- `apps/server/src/app.ts`
- `apps/server/src/billing-routes.ts`
- `apps/server/src/canonical-owner.ts`
- `apps/server/src/cognition-routes.ts`
- `apps/server/src/cognition-v2-routes.ts`
- `apps/server/src/config.ts`
- `apps/server/src/demo/entry.ts`
- `apps/server/src/demo/model.ts`
- `apps/server/src/document-content-integrity.ts`
- `apps/server/src/engine/code-campaign-store.ts`
- `apps/server/src/engine/cognition/chromatic/card-ontology.ts`
- `apps/server/src/engine/cognition/chromatic/ontology-registry.ts`
- `apps/server/src/engine/cognition/v2/business-read.ts`
- `apps/server/src/engine/cognition/v2/business-receipts.ts`
- `apps/server/src/engine/cognition/v2/delivery-recovery.ts`
- `apps/server/src/engine/cognition/v2/inference.ts`
- `apps/server/src/engine/cognition/v2/kernel-receipts.ts`
- `apps/server/src/engine/cognition/v2/legacy-adapter.ts`
- `apps/server/src/engine/cognition/v2/legacy-backfill.ts`
- `apps/server/src/engine/cognition/v2/professional-rag-bindings.ts`
- `apps/server/src/engine/cognition/v2/professional-rag-scope.ts`
- `apps/server/src/engine/cognition/v2/provider.ts`
- `apps/server/src/engine/cognition/v2/public-text-event.ts`
- `apps/server/src/engine/cognition/v2/response-edit-admission.ts`
- `apps/server/src/engine/cognition/v2/response-edit-reader.ts`
- `apps/server/src/engine/cognition/v2/response-edit-source.ts`
- `apps/server/src/engine/cognition/v2/runtime-outcome.ts`
- `apps/server/src/engine/cognition/v2/turn-evidence.ts`
- `apps/server/src/engine/edit-lock.ts`
- `apps/server/src/engine/finance.ts`
- `apps/server/src/engine/form-builder.ts`
- `apps/server/src/engine/guardrails/service.ts`
- `apps/server/src/engine/handoff/service.ts`
- `apps/server/src/engine/iamotion-v2/contracts.ts`
- … y 149 más
