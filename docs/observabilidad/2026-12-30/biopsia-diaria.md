# Biopsia diaria · 30 dominios
Generado 2026-12-30T11:17:14.160Z · main `75d3010a4`

Los 30 dominios de la Biopsia-30 medidos sobre main. Cifras = hechos estáticos, no juicio de calidad; entre paréntesis, la diferencia con el día anterior.

## Señales del día
- BIO-26: 3 catch vacío(s) nuevo(s)

## Anatomía, cableado y verificabilidad (B01, B03, B05, B07, B16)
| BIO | Dominio | Ficheros | Líneas | Consumidores | Tests que lo importan | Sin importadores | Commits 1d/7d |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Kernel axiomático e invariantes | 59 | 6704 (+1) | 38 | 31 | 0 | 1/4 |
| 02 | Identidad, autenticación, autoridad y PDP | 21 | 2874 | 35 | 37 (+3) | 0 | 0/8 |
| 03 | Propuestas, decisiones, aprobaciones y recibos | 16 (+2) | 3269 (+345) | 11 | 32 (+3) | 1 | 15/22 |
| 04 | Runtime, jobs, ejecución durable y recuperación | 21 | 4158 | 32 | 62 | 1 | 0/10 |
| 05 | Bus de eventos, causalidad y comunicación | 26 | 3737 (+28) | 48 | 49 (+3) | 0 | 5/26 |
| 06 | Fast, conversación y continuidad | 26 | 4937 (+19) | 34 | 45 (+1) | 0 | 6/84 |
| 07 | Slow, deliberación y propuestas cognitivas | 5 | 892 (+71) | 15 | 27 (+2) | 0 | 6/22 |
| 08 | JEV, metacognición y habilidades cognitivas | 5 | 390 | 7 | 5 | 0 | 0/6 |
| 09 | Memorias, memoria longitudinal y aprendizaje | 15 | 2057 (+2) | 19 | 26 | 0 | 1/14 |
| 10 | Global Attention Workspace y contexto | 9 | 1553 | 45 | 40 | 0 | 0/16 |
| 11 | RAG, embeddings, ingesta y recuperación | 6 | 1511 (+11) | 28 | 24 (+3) | 0 | 1/8 |
| 12 | Grafo polimórfico y propagación | 16 | 2605 (+1) | 31 | 29 | 0 | 1/4 |
| 13 | Observer, feedback y MetaHints | 9 | 747 | 5 | 8 | 0 | 1/1 |
| 14 | Pattern Factory y aprendizaje procedimental | 5 | 395 | 4 | 5 | 0 | 0/1 |
| 15 | Representaciones, intención y selección contextual | 5 | 1031 | 6 | 11 | 0 | 0/0 |
| 16 | Compilador empresarial, C9 y BuildApplier | 4 | 720 | 9 | 3 | 0 | 0/3 |
| 17 | FRACTAL, AGNTES e identidades profesionales | 38 | 3613 | 55 | 46 (+1) | 0 | 0/47 |
| 18 | Objetivos, planificación y replanificación | 5 | 569 | 1 | 5 | 0 | 0/6 |
| 19 | Agenda, scheduler, recurrencias y disparadores | 5 | 1648 | 12 | 16 | 0 | 0/1 |
| 20 | Mi Empresa, documentos y estado empresarial | 21 | 2472 (+1) | 15 | 16 | 0 | 1/13 |
| 21 | SOPs, intérprete de procedimientos y pipelines | 5 | 1762 | 4 | 11 | 0 | 0/9 |
| 22 | Skills, registro de capacidades y CapabilityRunner | 12 | 1745 | 55 | 68 (+5) | 0 | 0/2 |
| 23 | Repos hijos, SDK, paquetes y autoinstalación | 39 (+1) | 4206 (+489) | 26 | 56 (+3) | 3 | 4/13 |
| 24 | Conectores, APIs, MCP, Composio y OAuth | 353 | 17067 | 27 | 40 | 32 | 0/1 |
| 25 | Computer, sandboxes y ejecución remota | 17 | 2833 | 8 | 8 | 3 | 5/35 |
| 26 | Agntia Code y motores de programación | 102 (+5) | 10079 (+397) | 10 | 35 (+2) | 9 | 44/198 |
| 27 | Chat universal, voz, avatar y canales | 13 | 1467 | 3 | 8 | 1 | 0/2 |
| 28 | Superficies, workspaces y aplicaciones | 459 (+30) | 46547 (+1660) | 55 | 74 (+6) | 10 | 118/1125 |
| 29 | Persistencia, multitenancy y RLS | 16 | 3195 (+34) | 338 | 390 (+16) | 0 | 5/17 |
| 30 | Observabilidad, telemetría y supervisión | 72 | 5956 (+43) | 74 | 30 (+3) | 24 | 6/33 |

## Patología, legacy, contratos y observabilidad (B06, B08, B11, B12, B13, B17)
| BIO | TODO/FIXME | Legacy | Stubs | `any` | Supresiones | catch vacíos | process.env | Instrumentación | console.* |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 3 | 6 | 0 | 3 | 0 | 11 | 14 | 12 | 4 |
| 02 | 0 | 14 | 0 | 0 | 0 | 1 | 10 | 6 | 0 |
| 03 | 0 | 3 | 0 | 0 | 0 | 3 | 2 | 8 | 0 |
| 04 | 0 | 17 | 1 | 0 | 0 | 7 | 11 | 7 | 2 |
| 05 | 0 | 1 | 0 | 0 | 0 | 7 | 2 | 8 | 0 |
| 06 | 0 | 4 | 0 | 0 | 2 | 23 | 10 | 4 | 2 |
| 07 | 0 | 1 | 0 | 0 | 0 | 1 | 1 | 9 | 0 |
| 08 | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 09 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 2 | 0 |
| 10 | 0 | 2 | 0 | 0 | 0 | 1 | 2 | 1 | 0 |
| 11 | 0 | 5 | 0 | 0 | 0 | 0 | 12 | 2 | 1 |
| 12 | 1 | 5 | 0 | 3 | 0 | 3 | 0 | 1 | 0 |
| 13 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 15 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| 16 | 0 | 4 | 0 | 0 | 0 | 1 | 0 | 1 | 0 |
| 17 | 0 | 6 | 0 | 0 | 0 | 4 | 1 | 5 | 5 |
| 18 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| 19 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| 20 | 0 | 4 | 0 | 0 | 0 | 2 | 0 | 1 | 0 |
| 21 | 0 | 6 | 0 | 4 | 0 | 4 | 0 | 1 | 0 |
| 22 | 1 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 23 | 0 | 10 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| 24 | 0 | 6 | 3 | 5 | 0 | 10 | 8 | 166 | 0 |
| 25 | 0 | 0 | 0 | 0 | 0 | 12 | 18 | 0 | 23 |
| 26 | 0 | 0 | 0 | 2 | 5 | 47 (+3) | 73 | 0 | 9 |
| 27 | 0 | 1 | 0 | 0 | 0 | 2 | 4 | 0 | 0 |
| 28 | 0 | 209 | 7 | 14 | 32 | 63 (-3) | 0 | 0 | 1 |
| 29 | 1 | 10 | 0 | 0 | 0 | 1 | 12 | 1 | 1 |
| 30 | 9 | 27 | 17 | 15 | 14 | 7 | 25 | 43 | 17 |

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
- **BIO-03** `apps/server/src/actions.ts (1383)`
- **BIO-04** `apps/server/src/engine/worker.ts (1176)`
- **BIO-05** `apps/server/src/engine/events/schemas.ts (1189)`
- **BIO-06** `apps/server/src/engine/cognition/v2/runtime.ts (1076)`, `apps/server/src/engine/conversation.ts (1204)`
- **BIO-19** `apps/server/src/workspace.ts (993)`
- **BIO-21** `apps/server/src/engine/sop-executor.ts (1531)`
- **BIO-23** `apps/server/src/engine/capabilities/formacion-core.ts (900)`
- **BIO-24** `packages/integrations/src/google.ts (1045)`
- **BIO-25** `apps/server/src/computer.ts (958)`
- **BIO-26** `apps/web/src/workspaces/code-v1/code-data.ts (855)`
- **BIO-28** `apps/web/src/workspaces/code-v1/code-data.ts (855)`, `apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx (1199)`, `apps/web/src/workspaces/world-studio-v1/live/open-engine.ts (1668)`
- **BIO-29** `apps/server/src/db.ts (875)`

## Código sin dominio asignado · 332
Ficheros de servidor o paquetes que no caen en ninguno de los 30 dominios (ajustar `scripts/observe/lib/domains.ts`).
- `apps/server/src/acme-owner.ts`
- `apps/server/src/admin-clients.ts`
- `apps/server/src/admin-routes.ts`
- `apps/server/src/admin-tenants.ts`
- `apps/server/src/agenda-routes.ts`
- `apps/server/src/agenda-tools.ts`
- `apps/server/src/agent-chats.ts`
- `apps/server/src/agent.ts`
- `apps/server/src/agntia-notebook-seed.ts`
- `apps/server/src/antesala.ts`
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
- `apps/server/src/crear-tools.ts`
- `apps/server/src/demo/entry.ts`
- `apps/server/src/demo/model.ts`
- `apps/server/src/despertador.ts`
- `apps/server/src/document-content-integrity.ts`
- `apps/server/src/elia-cuidado.ts`
- `apps/server/src/elia-ficha.ts`
- `apps/server/src/elia-frases.ts`
- `apps/server/src/elia-mente.ts`
- `apps/server/src/elia-motor.ts`
- `apps/server/src/elia-voz.ts`
- `apps/server/src/elia.ts`
- `apps/server/src/engine/chat-images.ts`
- `apps/server/src/engine/chat-tool.ts`
- `apps/server/src/engine/code-campaign-store.ts`
- `apps/server/src/engine/cognition/chromatic/card-ontology.ts`
- `apps/server/src/engine/cognition/chromatic/ontology-registry.ts`
- `apps/server/src/engine/cognition/v2/anticipation.ts`
- `apps/server/src/engine/cognition/v2/business-read.ts`
- `apps/server/src/engine/cognition/v2/business-receipts.ts`
- … y 292 más
