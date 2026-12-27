# Biopsia diaria · 30 dominios
Generado 2026-12-27T10:47:53.727Z · main `d6e0cfc80`

Los 30 dominios de la Biopsia-30 medidos sobre main. Cifras = hechos estáticos, no juicio de calidad; entre paréntesis, la diferencia con el día anterior.

## Señales del día
- BIO-06: 5 catch vacío(s) nuevo(s)
- BIO-10: pierde 1 fichero(s) de test que lo importaban
- BIO-17: pierde 5 fichero(s) de test que lo importaban
- BIO-28: 6 catch vacío(s) nuevo(s)

## Anatomía, cableado y verificabilidad (B01, B03, B05, B07, B16)
| BIO | Dominio | Ficheros | Líneas | Consumidores | Tests que lo importan | Sin importadores | Commits 1d/7d |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Kernel axiomático e invariantes | 59 | 6702 (+8) | 35 | 31 | 0 | 1/6 |
| 02 | Identidad, autenticación, autoridad y PDP | 21 (-2) | 2870 (-80) | 34 | 34 | 0 (-2) | 3/9 |
| 03 | Propuestas, decisiones, aprobaciones y recibos | 14 (-1) | 2907 (-32) | 10 | 28 (+1) | 1 (-1) | 1/3 |
| 04 | Runtime, jobs, ejecución durable y recuperación | 21 | 4156 | 27 | 61 | 1 | 0/8 |
| 05 | Bus de eventos, causalidad y comunicación | 26 (-2) | 3664 (-72) | 44 | 41 (+2) | 0 (-3) | 5/10 |
| 06 | Fast, conversación y continuidad | 25 | 4740 (+8) | 31 | 42 (+1) | 0 | 7/121 |
| 07 | Slow, deliberación y propuestas cognitivas | 5 | 820 (+47) | 15 | 25 (+4) | 0 | 1/17 |
| 08 | JEV, metacognición y habilidades cognitivas | 5 | 390 | 7 | 5 | 0 | 0/5 |
| 09 | Memorias, memoria longitudinal y aprendizaje | 15 (+1) | 2070 (+58) | 18 | 25 (+4) | 0 | 0/11 |
| 10 | Global Attention Workspace y contexto | 8 (-2) | 1515 (-24) | 45 | 39 (-1) | 0 (-1) | 2/13 |
| 11 | RAG, embeddings, ingesta y recuperación | 6 | 1495 (+29) | 19 | 21 (+3) | 0 | 0/11 |
| 12 | Grafo polimórfico y propagación | 16 | 2599 (-1) | 31 | 28 (+1) | 0 | 0/1 |
| 13 | Observer, feedback y MetaHints | 9 (-1) | 747 (-20) | 5 | 8 | 0 (-1) | 0/0 |
| 14 | Pattern Factory y aprendizaje procedimental | 5 | 393 | 3 | 4 | 0 | 0/0 |
| 15 | Representaciones, intención y selección contextual | 5 | 1031 | 6 | 11 | 0 | 0/1 |
| 16 | Compilador empresarial, C9 y BuildApplier | 4 | 717 (+34) | 9 | 3 | 0 | 2/3 |
| 17 | FRACTAL, AGNTES e identidades profesionales | 38 (-8) | 3612 (-935) | 37 | 44 (-5) | 0 | 17/59 |
| 18 | Objetivos, planificación y replanificación | 5 | 568 (+2) | 1 | 5 (+1) | 0 | 0/5 |
| 19 | Agenda, scheduler, recurrencias y disparadores | 5 | 1630 | 11 | 15 | 0 | 0/0 |
| 20 | Mi Empresa, documentos y estado empresarial | 21 | 2459 (+26) | 15 | 15 (+1) | 0 | 2/20 |
| 21 | SOPs, intérprete de procedimientos y pipelines | 5 | 1742 (-20) | 4 | 11 (+1) | 0 | 1/8 |
| 22 | Skills, registro de capacidades y CapabilityRunner | 11 | 1640 | 49 | 60 | 0 | 0/2 |
| 23 | Repos hijos, SDK, paquetes y autoinstalación | 33 | 2582 (-13) | 20 | 48 | 3 | 1/3 |
| 24 | Conectores, APIs, MCP, Composio y OAuth | 353 | 17067 | 27 | 40 | 32 | 0/2 |
| 25 | Computer, sandboxes y ejecución remota | 17 (+1) | 2780 (+105) | 8 | 8 (+1) | 3 | 1/23 |
| 26 | Agntia Code y motores de programación | 71 | 8153 (+290) | 8 | 32 | 9 | 6/94 |
| 27 | Chat universal, voz, avatar y canales | 13 | 1460 | 3 | 7 | 1 | 0/3 |
| 28 | Superficies, workspaces y aplicaciones | 334 (+8) | 35446 (+871) | 48 | 53 | 10 | 42/698 |
| 29 | Persistencia, multitenancy y RLS | 16 (+2) | 3147 (+249) | 304 | 350 (+13) | 0 | 4/13 |
| 30 | Observabilidad, telemetría y supervisión | 72 (+1) | 5861 (+41) | 53 | 25 (+1) | 24 | 4/22 |

## Patología, legacy, contratos y observabilidad (B06, B08, B11, B12, B13, B17)
| BIO | TODO/FIXME | Legacy | Stubs | `any` | Supresiones | catch vacíos | process.env | Instrumentación | console.* |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 3 | 6 | 0 | 3 | 0 | 13 | 14 | 12 | 4 |
| 02 | 0 | 14 | 0 | 0 | 0 | 1 | 10 | 6 | 0 |
| 03 | 0 | 3 | 0 | 0 | 0 | 2 | 2 | 14 | 0 |
| 04 | 0 | 17 | 1 | 0 | 0 | 8 | 11 | 7 | 2 |
| 05 | 0 | 1 | 0 | 0 | 0 | 11 (-4) | 2 | 7 | 0 |
| 06 | 0 | 4 | 0 | 0 | 2 | 22 (+5) | 8 | 4 | 2 |
| 07 | 0 | 1 | 0 | 0 | 0 | 1 | 1 | 9 | 0 |
| 08 | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 09 | 0 | 1 | 0 | 1 (+1) | 0 | 0 | 0 | 2 | 0 |
| 10 | 0 | 2 | 0 | 0 | 0 | 1 | 2 | 1 | 0 |
| 11 | 0 | 5 | 0 | 0 | 0 | 0 | 12 | 2 | 1 |
| 12 | 1 | 5 | 0 | 3 | 0 | 5 | 0 | 5 | 0 |
| 13 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 15 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| 16 | 0 | 4 | 0 | 0 | 0 | 1 | 0 | 1 | 0 |
| 17 | 0 | 6 | 0 | 0 | 0 | 5 (-1) | 1 | 5 | 5 |
| 18 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 |
| 19 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| 20 | 0 | 4 | 0 | 0 | 0 | 2 | 0 | 5 | 0 |
| 21 | 0 | 6 | 0 | 4 | 0 | 4 | 0 | 1 | 0 |
| 22 | 1 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 23 | 0 | 10 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| 24 | 0 | 6 | 3 | 5 | 0 | 10 | 8 | 166 | 0 |
| 25 | 0 | 0 | 0 | 0 | 0 | 10 | 18 | 0 | 23 |
| 26 | 0 | 0 | 0 | 2 | 4 | 38 | 59 | 0 | 6 |
| 27 | 0 | 1 | 0 | 0 | 0 | 2 | 4 | 0 | 0 |
| 28 | 0 | 209 | 7 | 14 | 22 | 46 (+6) | 0 | 0 | 2 |
| 29 | 1 | 10 | 0 | 0 | 0 | 1 | 11 | 1 | 1 |
| 30 | 9 | 27 | 17 | 15 | 14 | 7 | 24 | 43 | 16 |

## Candidatos a código muerto (B07: sin importadores estáticos ni dinámicos; revisar registros por nombre antes de retirar)
- **BIO-03** `apps/server/src/engine/authority/response-edit-draft.ts`
- **BIO-04** `apps/server/src/engine/execution/response-edit.ts`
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
- **BIO-05** `apps/server/src/engine/events/schemas.ts (1181)`
- **BIO-06** `apps/server/src/engine/cognition/v2/runtime.ts (1033)`, `apps/server/src/engine/conversation.ts (1198)`
- **BIO-19** `apps/server/src/workspace.ts (993)`
- **BIO-21** `apps/server/src/engine/sop-executor.ts (1511)`
- **BIO-24** `packages/integrations/src/google.ts (1045)`
- **BIO-25** `apps/server/src/computer.ts (958)`
- **BIO-26** `apps/web/src/workspaces/code-v1/code-data.ts (855)`
- **BIO-28** `apps/web/src/workspaces/code-v1/code-data.ts (855)`
- **BIO-29** `apps/server/src/db.ts (866)`

## Código sin dominio asignado · 246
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
- `apps/server/src/company-brand.ts`
- `apps/server/src/config.ts`
- `apps/server/src/demo/entry.ts`
- `apps/server/src/demo/model.ts`
- `apps/server/src/document-content-integrity.ts`
- `apps/server/src/elia-cuidado.ts`
- `apps/server/src/elia-ficha.ts`
- `apps/server/src/elia-motor.ts`
- `apps/server/src/elia.ts`
- `apps/server/src/engine/chat-tool.ts`
- `apps/server/src/engine/code-campaign-store.ts`
- `apps/server/src/engine/cognition/chromatic/card-ontology.ts`
- `apps/server/src/engine/cognition/chromatic/ontology-registry.ts`
- `apps/server/src/engine/cognition/v2/anticipation.ts`
- `apps/server/src/engine/cognition/v2/business-read.ts`
- `apps/server/src/engine/cognition/v2/business-receipts.ts`
- `apps/server/src/engine/cognition/v2/conversation-summary.ts`
- `apps/server/src/engine/cognition/v2/delivery-recovery.ts`
- `apps/server/src/engine/cognition/v2/doubts.ts`
- `apps/server/src/engine/cognition/v2/estado.ts`
- `apps/server/src/engine/cognition/v2/inference.ts`
- `apps/server/src/engine/cognition/v2/kernel-receipts.ts`
- `apps/server/src/engine/cognition/v2/knowledge.ts`
- `apps/server/src/engine/cognition/v2/legacy-adapter.ts`
- `apps/server/src/engine/cognition/v2/legacy-backfill.ts`
- … y 206 más
