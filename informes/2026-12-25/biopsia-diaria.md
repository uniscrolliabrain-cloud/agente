# Biopsia diaria · 30 dominios
Generado 2026-12-25T11:06:31.020Z · main `6448c899d`

Los 30 dominios de la Biopsia-30 medidos sobre main. Cifras = hechos estáticos, no juicio de calidad; entre paréntesis, la diferencia con el día anterior.

## Señales del día
- BIO-06: nuevo fichero de más de 800 líneas
- BIO-26: 14 catch vacío(s) nuevo(s)
- BIO-27 Chat universal, voz, avatar y canales: 1 fichero(s) nuevo(s) sin importadores
- BIO-28 Superficies, workspaces y aplicaciones: 2 fichero(s) nuevo(s) sin importadores
- BIO-28: 24 catch vacío(s) nuevo(s)

## Anatomía, cableado y verificabilidad (B01, B03, B05, B07, B16)
| BIO | Dominio | Ficheros | Líneas | Consumidores | Tests que lo importan | Sin importadores | Commits 1d/7d |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Kernel axiomático e invariantes | 59 | 6694 | 32 | 31 | 0 | 0/3 |
| 02 | Identidad, autenticación, autoridad y PDP | 23 | 2950 | 32 | 33 (+1) | 2 | 2/5 |
| 03 | Propuestas, decisiones, aprobaciones y recibos | 15 | 2939 | 8 | 27 | 2 | 0/1 |
| 04 | Runtime, jobs, ejecución durable y recuperación | 21 | 4156 | 27 | 61 | 1 | 0/10 |
| 05 | Bus de eventos, causalidad y comunicación | 28 | 3736 | 43 | 39 | 3 | 0/0 |
| 06 | Fast, conversación y continuidad | 25 | 4732 (+84) | 25 | 41 | 0 | 11/101 |
| 07 | Slow, deliberación y propuestas cognitivas | 5 | 773 | 14 | 21 | 0 | 0/7 |
| 08 | JEV, metacognición y habilidades cognitivas | 5 | 390 | 7 | 5 | 0 | 0/5 |
| 09 | Memorias, memoria longitudinal y aprendizaje | 14 | 2012 | 15 | 21 | 0 | 0/1 |
| 10 | Global Attention Workspace y contexto | 10 | 1539 (+14) | 42 | 40 | 1 | 3/6 |
| 11 | RAG, embeddings, ingesta y recuperación | 6 | 1466 | 15 | 18 | 0 | 0/14 |
| 12 | Grafo polimórfico y propagación | 16 | 2600 | 32 | 27 | 0 | 0/0 |
| 13 | Observer, feedback y MetaHints | 10 | 767 | 5 | 8 | 1 | 0/0 |
| 14 | Pattern Factory y aprendizaje procedimental | 5 | 393 | 3 | 4 | 0 | 0/0 |
| 15 | Representaciones, intención y selección contextual | 5 | 1031 | 6 | 11 | 0 | 0/4 |
| 16 | Compilador empresarial, C9 y BuildApplier | 4 | 683 | 9 | 3 | 0 | 0/1 |
| 17 | FRACTAL, AGNTES e identidades profesionales | 46 (+1) | 4547 (+16) | 39 | 48 (+2) | 0 | 4/36 |
| 18 | Objetivos, planificación y replanificación | 5 | 566 | 1 | 4 | 0 | 0/0 |
| 19 | Agenda, scheduler, recurrencias y disparadores | 5 | 1630 | 12 | 15 | 0 | 0/0 |
| 20 | Mi Empresa, documentos y estado empresarial | 21 | 2433 | 16 | 14 | 0 | 0/19 |
| 21 | SOPs, intérprete de procedimientos y pipelines | 5 | 1762 | 4 | 10 | 0 | 0/7 |
| 22 | Skills, registro de capacidades y CapabilityRunner | 11 | 1640 | 47 | 60 | 0 | 0/3 |
| 23 | Repos hijos, SDK, paquetes y autoinstalación | 33 | 2595 | 20 | 48 | 3 | 0/3 |
| 24 | Conectores, APIs, MCP, Composio y OAuth | 353 | 17067 | 27 | 39 (+1) | 32 | 0/3 |
| 25 | Computer, sandboxes y ejecución remota | 16 | 2675 | 5 | 7 | 3 | 11/39 |
| 26 | Agntia Code y motores de programación | 65 (+14) | 6557 (+2203) | 8 | 29 (+3) | 9 | 55/100 |
| 27 | Chat universal, voz, avatar y canales | 13 | 1460 | 3 | 7 | 1 (+1) | 0/3 |
| 28 | Superficies, workspaces y aplicaciones | 301 (+52) | 31423 (+4871) | 44 | 49 (+8) | 10 (+2) | 286/532 |
| 29 | Persistencia, multitenancy y RLS | 14 | 2893 (+8) | 289 | 334 (+6) | 0 | 1/6 |
| 30 | Observabilidad, telemetría y supervisión | 71 (+4) | 5820 (+532) | 50 | 24 (+2) | 24 | 11/15 |

## Patología, legacy, contratos y observabilidad (B06, B08, B11, B12, B13, B17)
| BIO | TODO/FIXME | Legacy | Stubs | `any` | Supresiones | catch vacíos | process.env | Instrumentación | console.* |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 3 | 6 | 0 | 3 | 0 | 13 | 11 | 12 | 4 |
| 02 | 0 | 14 | 0 | 0 | 0 | 1 | 10 | 6 | 0 |
| 03 | 0 | 3 | 0 | 0 | 0 | 2 | 2 | 14 | 0 |
| 04 | 0 | 17 | 1 | 0 | 0 | 8 | 11 | 7 | 2 |
| 05 | 0 | 1 | 1 | 0 | 0 | 15 | 2 | 7 | 0 |
| 06 | 0 | 4 | 0 | 0 | 2 | 17 | 7 | 4 | 2 |
| 07 | 0 | 1 | 0 | 0 | 0 | 1 | 1 | 9 | 0 |
| 08 | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 09 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| 10 | 0 | 2 | 0 | 0 | 0 | 1 | 2 | 1 | 0 |
| 11 | 0 | 5 | 0 | 0 | 0 | 0 | 12 | 2 | 0 |
| 12 | 1 | 5 | 0 | 3 | 0 | 5 | 0 | 5 | 0 |
| 13 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 15 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| 16 | 0 | 4 | 0 | 0 | 0 | 1 | 0 | 1 | 0 |
| 17 | 0 | 7 | 0 | 0 | 0 | 6 | 1 | 5 | 5 |
| 18 | 0 | 0 | 1 | 0 | 0 | 3 | 0 | 0 | 0 |
| 19 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| 20 | 0 | 4 | 0 | 0 | 0 | 2 | 0 | 5 | 0 |
| 21 | 0 | 6 | 0 | 4 | 0 | 4 | 0 | 1 | 0 |
| 22 | 1 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 23 | 0 | 10 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| 24 | 0 | 6 | 3 | 5 | 0 | 10 | 8 | 166 | 0 |
| 25 | 0 | 0 | 0 | 0 | 0 | 10 | 15 | 0 | 23 |
| 26 | 0 | 0 | 0 | 0 | 1 | 33 (+14) | 59 | 0 | 6 |
| 27 | 0 | 1 | 0 | 0 | 0 | 2 | 4 | 0 | 0 |
| 28 | 0 | 209 | 7 | 12 | 17 | 33 (+24) | 0 | 0 | 1 |
| 29 | 1 | 10 | 0 | 0 | 0 | 1 | 8 | 1 | 1 |
| 30 | 9 | 27 | 17 | 15 | 14 | 7 | 24 | 43 | 16 |

## Candidatos a código muerto (B07: sin importadores estáticos ni dinámicos; revisar registros por nombre antes de retirar)
- **BIO-02** `apps/server/src/engine/authz/with-read.ts`, `apps/server/src/middleware/user-header.ts`
- **BIO-03** `apps/server/src/engine/authority/response-edit-draft.ts`, `apps/server/src/engine/provenance.ts`
- **BIO-04** `apps/server/src/engine/execution/response-edit.ts`
- **BIO-05** `apps/server/src/engine/events/exporters/kafka.ts`, `apps/server/src/engine/events/replay.ts`, `apps/server/src/engine/events/snapshot.ts`
- **BIO-10** `apps/server/src/engine/context/meta-hints-prompt.ts`
- **BIO-13** `apps/server/src/engine/context/meta-hints-prompt.ts`
- **BIO-23** `apps/server/src/engine/capabilities/branding-source.ts`, `apps/server/src/engine/capabilities/child-bindings.ts`, `scripts/capability-pins.ts`
- **BIO-24** `packages/integrations/src/stubs/gmb.ts`, `packages/integrations/src/stubs/social.ts`, `packages/workspaces/02-whatsapp/src/domain/entities.ts`, `packages/workspaces/03-hubspot/src/domain/entities.ts`, `packages/workspaces/04-holded/src/domain/entities.ts`, `packages/workspaces/05-google-drive/src/domain/entities.ts`, `packages/workspaces/06-google-calendar/src/domain/entities.ts`, `packages/workspaces/08-chatgpt/src/domain/entities.ts`, `packages/workspaces/09-airtable/src/domain/entities.ts`, `packages/workspaces/10-perdoo/src/domain/entities.ts`, `packages/workspaces/11-holded-tesoreria/src/domain/entities.ts`, `packages/workspaces/12-odoo-purchase/src/domain/entities.ts` … y 20 más
- **BIO-25** `apps/worker/code-browser-smoke.mjs`, `apps/worker/om-chat-acceptance.mjs`, `apps/worker/tests/run-docker.mjs`
- **BIO-26** `apps/server/src/code/cli.ts`, `apps/server/src/code/inspect.ts`, `apps/server/src/code/mcp-probe.mjs`, `apps/server/src/code/tool-client.mjs`, `apps/web/src/workspaces/code-v1/components/BuildWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/LearningWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/PublishWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/QualityWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/TechnicalWorkspace.tsx`
- **BIO-27** `apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx`
- **BIO-28** `apps/web/src/components/AttachmentPreview.tsx`, `apps/web/src/components/MobileVoiceButton.tsx`, `apps/web/src/components/WhatsAppIcon.tsx`, `apps/web/src/workspaces/business-command-studio/Preview.tsx`, `apps/web/src/workspaces/code-v1/components/BuildWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/LearningWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/PublishWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/QualityWorkspace.tsx`, `apps/web/src/workspaces/code-v1/components/TechnicalWorkspace.tsx`, `apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx`
- **BIO-30** `scripts/observe/api.ts`, `scripts/observe/arquitectura.ts`, `scripts/observe/auditorias.ts`, `scripts/observe/biopsia-diaria.ts`, `scripts/observe/campaign-report.ts`, `scripts/observe/capacidades.ts`, `scripts/observe/certificado.ts`, `scripts/observe/chat-sonda.ts`, `scripts/observe/code-report.ts`, `scripts/observe/configuracion.ts`, `scripts/observe/convergencias.ts`, `scripts/observe/dependencias.ts` … y 12 más

## Ficheros de más de 800 líneas (B14, B15)
- **BIO-03** `apps/server/src/actions.ts (1374)`
- **BIO-04** `apps/server/src/engine/worker.ts (1176)`
- **BIO-05** `apps/server/src/engine/events/schemas.ts (1178)`
- **BIO-06** `apps/server/src/engine/cognition/v2/runtime.ts (835)`, `apps/server/src/engine/conversation.ts (1388)`
- **BIO-19** `apps/server/src/workspace.ts (993)`
- **BIO-21** `apps/server/src/engine/sop-executor.ts (1531)`
- **BIO-24** `packages/integrations/src/google.ts (1045)`
- **BIO-25** `apps/server/src/computer.ts (958)`
- **BIO-26** `apps/web/src/workspaces/code-v1/code-data.ts (855)`
- **BIO-28** `apps/web/src/workspaces/code-v1/code-data.ts (855)`
- **BIO-29** `apps/server/src/db.ts (866)`

## Código sin dominio asignado · 219
Ficheros de servidor o paquetes que no caen en ninguno de los 30 dominios (ajustar `scripts/observe/lib/domains.ts`).
- `apps/server/src/acme-owner.ts`
- `apps/server/src/admin-clients.ts`
- `apps/server/src/admin-routes.ts`
- `apps/server/src/admin-tenants.ts`
- `apps/server/src/agenda-routes.ts`
- `apps/server/src/agent.ts`
- `apps/server/src/agntia-notebook-seed.ts`
- `apps/server/src/app.ts`
- `apps/server/src/asistente-modelos.ts`
- `apps/server/src/billing-routes.ts`
- `apps/server/src/call-voices.ts`
- `apps/server/src/calls.ts`
- `apps/server/src/canonical-owner.ts`
- `apps/server/src/cognition-routes.ts`
- `apps/server/src/cognition-v2-routes.ts`
- `apps/server/src/config.ts`
- `apps/server/src/demo/entry.ts`
- `apps/server/src/demo/model.ts`
- `apps/server/src/document-content-integrity.ts`
- `apps/server/src/engine/chat-tool.ts`
- `apps/server/src/engine/code-campaign-store.ts`
- `apps/server/src/engine/cognition/chromatic/card-ontology.ts`
- `apps/server/src/engine/cognition/chromatic/ontology-registry.ts`
- `apps/server/src/engine/cognition/v2/business-read.ts`
- `apps/server/src/engine/cognition/v2/business-receipts.ts`
- `apps/server/src/engine/cognition/v2/delivery-recovery.ts`
- `apps/server/src/engine/cognition/v2/inference.ts`
- `apps/server/src/engine/cognition/v2/kernel-receipts.ts`
- `apps/server/src/engine/cognition/v2/knowledge.ts`
- `apps/server/src/engine/cognition/v2/legacy-adapter.ts`
- `apps/server/src/engine/cognition/v2/legacy-backfill.ts`
- `apps/server/src/engine/cognition/v2/live-presenter.ts`
- `apps/server/src/engine/cognition/v2/professional-rag-bindings.ts`
- `apps/server/src/engine/cognition/v2/professional-rag-scope.ts`
- `apps/server/src/engine/cognition/v2/provider.ts`
- `apps/server/src/engine/cognition/v2/public-text-event.ts`
- `apps/server/src/engine/cognition/v2/response-edit-admission.ts`
- `apps/server/src/engine/cognition/v2/response-edit-reader.ts`
- `apps/server/src/engine/cognition/v2/response-edit-source.ts`
- `apps/server/src/engine/cognition/v2/runtime-outcome.ts`
- … y 179 más
