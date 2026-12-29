# Biopsia diaria · 30 dominios
Generado 2026-12-29T11:34:29.041Z · main `e32b578a1`

Los 30 dominios de la Biopsia-30 medidos sobre main. Cifras = hechos estáticos, no juicio de calidad; entre paréntesis, la diferencia con el día anterior.

## Señales del día
- BIO-03: 1 catch vacío(s) nuevo(s)
- BIO-06: 3 catch vacío(s) nuevo(s)
- BIO-25: 2 catch vacío(s) nuevo(s)
- BIO-26: 6 catch vacío(s) nuevo(s)
- BIO-28: 1 catch vacío(s) nuevo(s)

## Anatomía, cableado y verificabilidad (B01, B03, B05, B07, B16)
| BIO | Dominio | Ficheros | Líneas | Consumidores | Tests que lo importan | Sin importadores | Commits 1d/7d |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Kernel axiomático e invariantes | 59 | 6703 | 36 | 31 | 0 | 0/6 |
| 02 | Identidad, autenticación, autoridad y PDP | 21 | 2874 (+4) | 34 | 34 | 0 | 1/8 |
| 03 | Propuestas, decisiones, aprobaciones y recibos | 14 | 2924 (+17) | 10 | 29 (+1) | 1 | 4/7 |
| 04 | Runtime, jobs, ejecución durable y recuperación | 21 | 4158 | 30 | 62 | 1 | 0/10 |
| 05 | Bus de eventos, causalidad y comunicación | 26 | 3709 (+37) | 47 | 46 (+4) | 0 | 5/21 |
| 06 | Fast, conversación y continuidad | 26 (+1) | 4918 (+146) | 33 | 44 (+2) | 0 | 9/127 |
| 07 | Slow, deliberación y propuestas cognitivas | 5 | 821 (+1) | 15 | 25 | 0 | 1/18 |
| 08 | JEV, metacognición y habilidades cognitivas | 5 | 390 | 7 | 5 | 0 | 0/6 |
| 09 | Memorias, memoria longitudinal y aprendizaje | 15 | 2055 (+3) | 19 | 26 | 0 | 1/13 |
| 10 | Global Attention Workspace y contexto | 9 | 1553 (+1) | 45 | 40 | 0 | 1/17 |
| 11 | RAG, embeddings, ingesta y recuperación | 6 | 1500 | 22 | 21 | 0 | 1/12 |
| 12 | Grafo polimórfico y propagación | 16 | 2604 (+4) | 31 | 29 (+1) | 0 | 1/3 |
| 13 | Observer, feedback y MetaHints | 9 | 747 | 5 | 8 | 0 | 0/0 |
| 14 | Pattern Factory y aprendizaje procedimental | 5 | 395 | 4 | 5 | 0 | 0/1 |
| 15 | Representaciones, intención y selección contextual | 5 | 1031 | 6 | 11 | 0 | 0/1 |
| 16 | Compilador empresarial, C9 y BuildApplier | 4 | 720 (+3) | 9 | 3 | 0 | 1/4 |
| 17 | FRACTAL, AGNTES e identidades profesionales | 38 | 3613 | 47 | 45 (+1) | 0 | 2/58 |
| 18 | Objetivos, planificación y replanificación | 5 | 569 | 1 | 5 | 0 | 0/6 |
| 19 | Agenda, scheduler, recurrencias y disparadores | 5 | 1648 (+18) | 12 | 16 (+1) | 0 | 1/1 |
| 20 | Mi Empresa, documentos y estado empresarial | 21 | 2471 (+12) | 15 | 16 (+1) | 0 | 3/19 |
| 21 | SOPs, intérprete de procedimientos y pipelines | 5 | 1762 (+20) | 4 | 11 | 0 | 1/9 |
| 22 | Skills, registro de capacidades y CapabilityRunner | 12 | 1745 | 52 | 63 | 0 | 0/2 |
| 23 | Repos hijos, SDK, paquetes y autoinstalación | 38 | 3717 | 24 | 53 | 3 | 0/9 |
| 24 | Conectores, APIs, MCP, Composio y OAuth | 353 | 17067 | 27 | 40 | 32 | 0/2 |
| 25 | Computer, sandboxes y ejecución remota | 17 | 2833 (+53) | 8 | 8 | 3 | 4/31 |
| 26 | Agntia Code y motores de programación | 97 (+26) | 9682 (+1529) | 10 | 33 (+1) | 9 | 9/154 |
| 27 | Chat universal, voz, avatar y canales | 13 | 1467 (+7) | 3 | 8 (+1) | 1 | 2/2 |
| 28 | Superficies, workspaces y aplicaciones | 429 (+33) | 44887 (+2757) | 50 | 68 (+6) | 10 | 72/974 |
| 29 | Persistencia, multitenancy y RLS | 16 | 3161 (+14) | 324 | 374 (+15) | 0 | 1/13 |
| 30 | Observabilidad, telemetría y supervisión | 72 | 5913 (+29) | 63 | 27 (+2) | 24 | 6/29 |

## Patología, legacy, contratos y observabilidad (B06, B08, B11, B12, B13, B17)
| BIO | TODO/FIXME | Legacy | Stubs | `any` | Supresiones | catch vacíos | process.env | Instrumentación | console.* |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 3 | 6 | 0 | 3 | 0 | 11 | 14 | 12 | 4 |
| 02 | 0 | 14 | 0 | 0 | 0 | 1 | 10 | 6 | 0 |
| 03 | 0 | 3 | 0 | 0 | 0 | 3 (+1) | 2 | 8 | 0 |
| 04 | 0 | 17 | 1 | 0 | 0 | 7 | 11 | 7 | 2 |
| 05 | 0 | 1 | 0 | 0 | 0 | 7 | 2 | 7 | 0 |
| 06 | 0 | 4 | 0 | 0 | 2 | 23 (+3) | 9 | 4 | 2 |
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
| 25 | 0 | 0 | 0 | 0 | 0 | 12 (+2) | 18 | 0 | 23 |
| 26 | 0 | 0 | 0 | 2 | 5 | 44 (+6) | 66 | 0 | 9 |
| 27 | 0 | 1 | 0 | 0 | 0 | 2 | 4 | 0 | 0 |
| 28 | 0 | 209 | 7 | 14 | 30 | 66 (+1) | 0 | 0 | 2 |
| 29 | 1 | 10 | 0 | 0 | 0 | 1 | 12 | 1 | 1 |
| 30 | 9 | 27 | 17 | 15 | 14 | 7 | 25 | 43 | 16 |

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
- **BIO-03** `apps/server/src/actions.ts (1377)`
- **BIO-04** `apps/server/src/engine/worker.ts (1176)`
- **BIO-05** `apps/server/src/engine/events/schemas.ts (1186)`
- **BIO-06** `apps/server/src/engine/cognition/v2/runtime.ts (1075)`, `apps/server/src/engine/conversation.ts (1186)`
- **BIO-19** `apps/server/src/workspace.ts (993)`
- **BIO-21** `apps/server/src/engine/sop-executor.ts (1531)`
- **BIO-23** `apps/server/src/engine/capabilities/formacion-core.ts (900)`
- **BIO-24** `packages/integrations/src/google.ts (1045)`
- **BIO-25** `apps/server/src/computer.ts (958)`
- **BIO-26** `apps/web/src/workspaces/code-v1/code-data.ts (855)`
- **BIO-28** `apps/web/src/workspaces/code-v1/code-data.ts (855)`, `apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx (1041)`, `apps/web/src/workspaces/world-studio-v1/live/open-engine.ts (1578)`
- **BIO-29** `apps/server/src/db.ts (866)`

## Código sin dominio asignado · 285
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
- `apps/server/src/engine/cognition/v2/conversation-summary.ts`
- … y 245 más
