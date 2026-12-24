# Observatorio de campañas y documentación · últimos 1 día(s)
Generado 2026-12-24T10:53:23.891Z · 10 PR abiertos y activos con trabajo fuera de main

## Archivos de código tocados por varios PR a la vez · 16
Son los puntos de cirugía de la próxima convergencia, calculados contra main.
| Archivo | PR / ramas |
| --- | --- |
| `apps/server/src/app.ts` | #177, #176, #159 |
| `apps/server/src/code/bridge.ts` | #160, #158 |
| `apps/server/src/code/checkout-evidence.ts` | #160, #158 |
| `apps/server/src/engine/code-campaign-store.ts` | #160, #158 |
| `apps/server/src/engine/execution/code-checkout-identity.ts` | #160, #158 |
| `apps/server/src/engine/execution/code-github-inventory.ts` | #160, #158 |
| `apps/server/src/engine/execution/code-repository-inventory.ts` | #160, #158 |
| `apps/server/src/engine/execution/code-repository-revision.ts` | #160, #158 |
| `apps/server/src/engine/execution/code-run.ts` | #160, #158 |
| `apps/server/src/engine/routes.ts` | #160, #158 |
| `apps/ui-lab/scripts/qa-canonical-web.mjs` | #160, #158 |
| `apps/web/src/workspaces/code-v1/components/CanonicalCodeChat.tsx` | #160, #158 |
| `apps/web/src/workspaces/code-v1/components/GovernedCampaigns.tsx` | #160, #158 |
| `apps/web/src/workspaces/code-v1/components/GovernedRepositories.tsx` | #160, #158 |
| `tests/code-checkout-identity.test.ts` | #160, #158 |
| `tests/code-github-inventory.test.ts` | #160, #158 |

## Archivos que main ha cambiado desde que salió cada rama · 6 rama(s)
La rama y main tocan el mismo archivo: hay que reconciliar contra el main vigente, no contra la base original.
- #177 (`feature/captura-conocimiento`, 92 commits por detrás): `apps/server/src/app.ts`, `apps/server/src/engine/service.ts`, `apps/server/src/kernel/config/env-resolver.ts`
- #176 (`campaign/consolidacion-agntia-mt03`, 174 commits por detrás): `apps/server/src/app.ts`, `scripts/bootstrap-agency.ts`, `scripts/pmv-agentes.ts`, `tests/company-folders.test.ts`
- #174 (`infra/welabs-local-portal`, 333 commits por detrás): `apps/web/src/components/SettingsMenu.tsx`
- #160 (`closure/agntia-code-repositories-v2`, 504 commits por detrás): `apps/server/src/code/bridge.ts`, `apps/server/src/engine/execution/code-run.ts`, `apps/server/src/engine/routes.ts`
- #159 (`campaign/agntia-ops`, 537 commits por detrás): `apps/server/src/app.ts`, `apps/server/src/code/tool-gateway.ts`, `apps/server/src/oauth-login.ts`, `apps/web/src/App.tsx`, `apps/web/src/hooks/useAuth.ts`, `scripts/lib/connections.ts`
- #158 (`closure/agntia-code-repositories`, 604 commits por detrás): `apps/server/src/code/bridge.ts`, `apps/server/src/engine/execution/code-run.ts`, `apps/server/src/engine/routes.ts`, `apps/ui-lab/scripts/qa-canonical-web.mjs`, `apps/web/src/workspaces/code-v1/components/CanonicalCodeChat.tsx`

## Convergencias
- **core12 CONV01** (`campaign/core12-entrega`): 9 pendiente(s) de reconciliar: `apps/server/src/app.ts`, `apps/server/src/capability-installations.ts`, `apps/server/src/engine/cognition/v2/context.ts`, `apps/server/src/engine/cognition/v2/workers.ts`, `apps/server/src/engine/service.ts`, `apps/server/src/engine/authority/operations.ts`, `apps/server/src/engine/sop-executor.ts`, `apps/server/src/engine/cognition/v2/runtime.ts`, `apps/server/src/engine/cognition/v2/storage.ts`

## Entregas por agente
| Campaña · agente | Informes | Handoffs |
| --- | --- | --- |
| core12 · AG01 | MT01 | MT02 MT03 |
| core12 · AG02 | MT01 | MT02 MT03 MT04 |
| core12 · AG03 | MT01 | MT02 MT03 |
| core12 · AG04 | MT01 | MT02 MT03 |
| core12 · AG05 | MT01 | MT02 MT03 |
| core12 · AG06 | MT01 | MT02 MT03 |
| core12 · AG07 | MT01 | MT02 MT03 |
| core12 · AG08 | MT01 | MT02 MT03 |
| core12 · AG09 | MT01 | MT02 MT03 |
| core12 · AG10 | MT01 | MT02 MT03 |
| core12 · AG11 | MT01 | MT02 MT03 |
| core12 · AG12 | MT01 | MT02 MT03 |

## PR / ramas en curso
| PR / rama | Rama | Archivos cambiados |
| --- | --- | --- |
| #178 | `campaign/task-planner-20261222` | 300 |
| #177 | `feature/captura-conocimiento` | 19 |
| #176 | `campaign/consolidacion-agntia-mt03` | 75 |
| #174 | `infra/welabs-local-portal` | 1 |
| #173 | `infra/welabs-sync-trigger` | 1 |
| #166 | `cierre/04-contexto-chat` | 1 |
| #165 | `cierre/03-ana-carla` | 1 |
| #160 | `closure/agntia-code-repositories-v2` | 16 |
| #159 | `campaign/agntia-ops` | 18 |
| #158 | `closure/agntia-code-repositories` | 16 |

## PR fuera de la convergencia en curso · 55
Sin movimiento reciente o sin base común con main.
- #152 `tools/llm-router` — Router de modelos para agentes de desarrollo (último cambio 2026-12-17)
- #147 `ux-first/agntia-code` — Agntia Code UX-first: seven local miniapps (último cambio 2026-12-17)
- #146 `campaign/rescate/core12` — Rescate 2/5: CORE12 (PR 88 a 99) (último cambio 2026-12-16)
- #144 `campaign/rescate/direccion-sistemica` — Rescate 1/5: Dirección Sistémica (PR 113 y 110) (último cambio 2026-12-16)
- #141 `recovery/agntia-code-governed` — Recovery: Agntia Code governed workspace (último cambio 2026-12-16)
- #140 `campaign/circuito-completo/base` — Circuito completo: base e integración de los 12 agentes (último cambio 2026-12-16)
- #136 `campaign/comunicacion-transversal/ag06` — AG06 — Runtime y SOP: checkpoints, resultados y reconciliación (último cambio 2026-12-16)
- #135 `campaign/comunicacion-transversal/ag04` — AG04 MT01 — recuperar patrimonio JEV CORE12 (último cambio 2026-12-16)
- #134 `campaign/comunicacion-transversal/ag05` — AG05 R3 — revalidación de autoridad antes de liberar tareas (último cambio 2026-12-16)
- #133 `campaign/comunicacion-transversal/ag08` — AG08 R3 MT01 — atomic thread persistence CAS (último cambio 2026-12-16)
- #132 `campaign/comunicacion-transversal/ag12` — R3 AG12 MT01 — prueba de composición real C14/C05 (último cambio 2026-12-16)
- #131 `campaign/comunicacion-transversal/ag02` — R3 AG02 MT01 — Preserve provider observation and exact Fast envelope (último cambio 2026-12-16)
- #130 `campaign/comunicacion-transversal/ag11` — AG11 R3 — C05 installation evidence to professional projection regression (último cambio 2026-12-16)
- #129 `campaign/comunicacion-transversal/ag09` — AG09 R3 — MT01–MT06 incrementos de chat operativo (último cambio 2026-12-16)
- #128 `campaign/comunicacion-transversal/ag03` — R3 AG03 MT01: five memory sources through Fast (C03) (último cambio 2026-12-16)
- #127 `campaign/comunicacion-transversal/ag01` — AG01 R3 MT01–05 — identity and publication integrity, compatible selection port (último cambio 2026-12-16)
- #126 `campaign/comunicacion-transversal/ag10` — R3 AG10 MT01: exact authorized workspace entity resolution (último cambio 2026-12-16)
- #125 `campaign/comunicacion-transversal/ag07` — R3 AG07 MT01 — recuperar ACK durable del EventBus (último cambio 2026-12-16)
- #115 `feat/avatar-engine-install` — Avatar Engine: native C8 installation and Avatar Studio demo (último cambio 2026-12-15)
- #113 `campaign/dogfooding-01/ag12` — DOGFOODING-01 · AG12 — recepción de código (último cambio 2026-12-15)
- #110 `campaign/direccion-sistemica-entrega` — Convergencia Dirección Sistémica — candidato de certificación (último cambio 2026-12-14)
- #99 `campaign/core12-ag03-autoridad-efectos` — CORE12 R2 · AG03 autoridad, aprobación y efecto (último cambio 2026-12-14)
- #98 `campaign/core12-ag05-rls-cognition` — CORE12 AG05 R2 — RLS, identidad y aislamiento cognitivo (último cambio 2026-12-14)
- #97 `campaign/core12-ag08-pattern-publication` — CORE12 R2 AG08 — Pattern Factory lifecycle and scoped persistence (último cambio 2026-12-14)
- #96 `campaign/core12-ag07-sop-procedure` — CORE12 R2 · AG07 — SOP y Procedure V2 (último cambio 2026-12-14)
- #95 `campaign/core12-ag02-c8-verticales` — CORE12 AG02 R2 — entrega C8 diez verticales (parcial, sin certificar) (último cambio 2026-12-14)
- #94 `campaign/core12-ag11-superficies` — CORE12 AG11 — superficies y consumidores R2 (último cambio 2026-12-14)
- #93 `campaign/core12-ag10-arqueologia-p03` — CORE12 AG10 — recuperación selectiva P03 Computer y Code (último cambio 2026-12-14)
- #92 `campaign/core12-ag09-empresa-c9` — CORE12 AG09 · C9 publicación, normalización y catálogo (R2) (último cambio 2026-12-14)
- #91 `campaign/core12-ag12-certificacion-e2e` — CORE12 R2 AG12 — reception tooling and final handoff (último cambio 2026-12-14)
- #90 `campaign/core12-ag04-bus-resultados` — CORE12 R2 AG04 — durable task outcome publication and recovery (último cambio 2026-12-14)
- #89 `campaign/core12-ag06-laia-jev` — CORE12 AG06 — LAIA Fast–Slow–JEV, MT02/03 (último cambio 2026-12-14)
- #88 `campaign/core12-ag01-c8-registro` — CORE12 R2 · AG01 — Registro común C8 (último cambio 2026-12-14)
- #85 `fix/mi-empresa-ux-detalles` — Mi Empresa: ajustes UX sobre componentes existentes (último cambio 2026-12-14)
- #83 `campaign/install-ag10-ventas-main` — AG10: instalación efectiva de Ventas en montaje C8 común (último cambio 2026-12-13)
- #82 `campaign/install-ag2-iamotion-integrate` — Install IAMotion phase 1 through common capability bootstrap (último cambio 2026-12-13)
- #77 `campaign/install-ag4-clientes` — AG4 Clientes: integración de capacidades (montaje pendiente) (último cambio 2026-12-13)
- #76 `campaign/install-ag9-redes` — AG9: instalación efectiva de agntia-redes y circuito gobernado (último cambio 2026-12-13)
- #74 `campaign/install-ag3-webstudio` — AG3 WebStudio: effective C8 installation and governed HTML audit (último cambio 2026-12-13)
- #73 `campaign/install-ag1-ciberseguridad` — AG1: integrate verified cybersecurity capability installation (último cambio 2026-12-13)
- #71 `plano/p03-ag4-canales-code` — Convergencia P03 · AG4 (último cambio 2026-12-12)
- #70 `plano/p03-ag3-empresa` — Convergencia P03 · AG3 (último cambio 2026-12-12)
- #68 `plano/p03-ag1-kernel-runtime` — Convergencia P03 · AG1 (último cambio 2026-12-12)
- #63 `plano/b01-core03-recovery-scope` — B01 MT11 · CORE03 R16: recuperar en la empresa física (último cambio 2026-12-10)
- #62 `plano/b01-core02-rls` — B01 MT10 · CORE02: caracterización RLS real con PostgreSQL 17 (último cambio 2026-12-10)
- #56 `plano/a20-bugs-rapidos` — A20 · Títulos de aprobación, reingesta RAG y diagnóstico de objetivos (último cambio 2026-12-10)
- #53 `plano/a01-mt05-sops-reales` — A01 MT05 · Un SOP real por empresa y denegación de reacción (último cambio 2026-12-10)
- #47 `fix/ci-code-run-split` — fix(ci): dividir el test de code-run bajo el tope de 30 s por fichero (último cambio 2026-12-08)
- #34 `Trans03` — Trans03 · T01 / B1 · Contratos y ownership de integraciones (último cambio 2026-11-26)
- #32 `Trans01` — Trans01 T01 · contratos, wiring y evidencia para B1 (último cambio 2026-11-26)
- #28 `feat/continuacion-c05-voz-cognition-v2` — Integración controlada C05/C06: voz, cognition V2 y observador duradero (último cambio 2026-11-23)
- #24 `feat/agntia-demo-ui-lab-preview` — WIP: AgntiaPro synthetic scenario preview in UI Lab (último cambio 2026-11-23)
- #23 `feat/ui-lab-knowledge-notion-v1` — feat(ui-lab): compact Notion-like knowledge workspace prototype (último cambio 2026-11-22)
- #20 `release/public-site-legal-20261121` — Release: public landing + approved legal pages + Vercel-only manual deploy (último cambio 2026-11-21)
- #19 `campaign/c04-conversacion-universal` — C04: conservar los turnos concurrentes del chat (último cambio 2026-11-21)

## Documentación en main
- `docs/legacy`: 4071 archivo(s)
- `docs/operaciones`: 341 archivo(s)
- `docs/resources`: 61 archivo(s)
- `docs/ux-audit`: 51 archivo(s)
- `docs/ux-estilo`: 38 archivo(s)
- `docs/agentes`: 31 archivo(s)
- `docs/manual`: 18 archivo(s)
- `docs/dogfooding-01`: 11 archivo(s)
- `docs/campaigns`: 10 archivo(s)
- `docs/convergencia_repos_hijos`: 6 archivo(s)
- `docs/informe diario`: 4 archivo(s)
- `docs/cierre`: 3 archivo(s)
- `docs/campaign`: 2 archivo(s)
- `docs/observabilidad`: 2 archivo(s)
- `docs/integration`: 1 archivo(s)

## Actividad en docs de main (1 día(s))
- `docs/manual`: +0 · ~26 · →0 · −0
- `docs/campaigns`: +9 · ~18 · →0 · −0

## Catálogo del archivo legacy
- Aún no hay catálogo publicado en main (el escribano lo está construyendo).
