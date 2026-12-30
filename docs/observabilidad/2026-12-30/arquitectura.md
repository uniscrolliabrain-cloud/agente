# Arquitectura y fronteras
Generado 2026-12-30T11:17:14.604Z · main `75d3010a4`

## Señales del día
- 2 ciclo(s) de imports nuevo(s)

## Fronteras entre capas
| Regla | Qué exige | Cruces |
| --- | --- | --- |
| kernel-sin-dominio | El kernel (kernel/, authority/, authz/) no importa dominio de empresa, verticales, canales ni rutas | 2 |
| web-no-servidor | La web no importa código del servidor | 0 |
| paquetes-no-apps | Los paquetes no importan de apps/ | 2 |
| engine-no-rutas | El engine no importa ficheros de rutas HTTP | 0 |
| cognicion-no-canales | Cognición V2 no importa canales (WhatsApp, voz) | 0 |

### kernel-sin-dominio
- `apps/server/src/kernel/personas-bootstrap.ts → apps/server/src/engine/agents/personas/registry.ts`
- `apps/server/src/kernel/personas-bootstrap.ts → apps/server/src/engine/agents/personas/bootstrap.ts`

### paquetes-no-apps
- `packages/integrations/src/google.ts → apps/server/src/engine/retry.ts`
- `packages/integrations/src/google.ts → apps/server/src/engine/circuit-breaker.ts`

## Ciclos de imports · 15 (+2)
1. (50) `apps/web/src/api/agenda.ts` · `apps/web/src/api/agents.ts` · `apps/web/src/api/archivos.ts` · `apps/web/src/api/auth.ts` · `apps/web/src/api/chat.ts` · `apps/web/src/api/client.ts` · `apps/web/src/api/company.ts` · `apps/web/src/api/correo.ts` …
2. (21) `agenda-routes.ts` · `agent.ts` · `engine/authority/operations.ts` · `engine/cognition/v2/chat-agent.ts` · `engine/cognition/v2/knowledge.ts` · `engine/cognition/v2/runtime.ts` · `engine/conversation.ts` · `engine/execution/capability-runner.ts` …
3. (6) `engine/observer/admission.ts` · `engine/observer/composition.ts` · `engine/observer/diagnostic-session.ts` · `engine/observer/dossier.ts` · `engine/observer/egress-policy.ts` · `engine/observer/gemini-provider.ts`
4. (4) `crear-tools.ts` · `estudio-app.ts` · `juego-casa.ts` · `juego.ts`
5. (3) `engine/cognition/v2/prompts.ts` · `engine/cognition/v2/provider.ts` · `engine/cognition/v2/slow.ts`
6. (3) `elia-mente.ts` · `elia-motor.ts` · `elia.ts`
7. (3) `apps/web/src/workspaces/drive-v1/Documento.tsx` · `apps/web/src/workspaces/drive-v1/Drive.tsx` · `apps/web/src/workspaces/drive-v1/LectorPdf.tsx`
8. (2) `db-rls.ts` · `db.ts`
9. (2) `engine/execution/pattern-catalog.ts` · `engine/execution/sop-fence.ts`
10. (2) `engine/agents/personas/company-brief.ts` · `engine/agents/personas/professional-brief.ts`
11. (2) `engine/cognition/v2/context.ts` · `engine/cognition/v2/graph.ts`
12. (2) `motores-gasto.ts` · `motores.ts`
13. (2) `capability-installations.ts` · `engine/capabilities/final-child-packages.ts`
14. (2) `apps/web/src/components/chat-ux-v2/ChatOptions.tsx` · `apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx`
15. (2) `apps/web/src/workspaces/world-studio-v1/live/campus/bosque.ts` · `apps/web/src/workspaces/world-studio-v1/live/campus/pintor.ts`

## Módulos más importados (fan-in: cambiarlos afecta a muchos)
| Fichero | Importadores |
| --- | --- |
| `apps/server/src/db.ts` | 184 |
| `packages/workspaces/src/contracts/index.ts` | 155 |
| `apps/server/src/errors.ts` | 143 |
| `apps/web/src/api/client.ts` | 140 |
| `apps/server/src/tenant-scope.ts` | 104 |
| `apps/server/src/db-tenant.ts` | 94 |
| `apps/server/src/engine/cognition/v2/storage.ts` | 87 |
| `packages/domain/src/cognition-v2.ts` | 67 |
| `apps/server/src/log.ts` | 62 |
| `packages/domain/src/agent.ts` | 49 |
| `apps/web/src/workspaces/piel-v1/Piel.tsx` | 43 |
| `apps/server/src/engine/agents/personas/professional-brief.ts` | 36 |
| `packages/domain/src/capability.ts` | 36 |
| `apps/web/src/types/api.ts` | 34 |
| `apps/web/src/lib/app-bridge.ts` | 33 |

## Módulos que más importan (fan-out: candidatos a dividir)
| Fichero | Imports internos |
| --- | --- |
| `apps/server/src/app.ts` | 207 |
| `apps/server/src/engine/service.ts` | 100 |
| `apps/web/src/App.tsx` | 67 |
| `apps/server/src/engine/cognition/v2/runtime.ts` | 58 |
| `apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx` | 45 |
| `packages/workspaces/src/index.ts` | 38 |
| `apps/server/src/engine/conversation.ts` | 36 |
| `apps/server/src/engine/transversal/compose.ts` | 35 |
| `apps/server/src/kernel/index.ts` | 35 |
| `apps/server/src/patrimonio/index.ts` | 34 |
| `apps/server/src/index.ts` | 33 |
| `packages/domain/src/index.ts` | 33 |
| `apps/web/src/config/visual-composition.tsx` | 26 |
| `apps/web/src/workspaces/world-studio-v1/live/open-engine.ts` | 26 |
| `apps/server/src/capability-installations.ts` | 25 |

## Dependencias externas más usadas · 67 paquetes
`zod` 415 · `react` 322 · `lucide-react` 217 · `node:crypto` 171 · `hono` 100 · `node:fs` 65 · `@agente/domain` 53 · `node:path` 51 · `react-dom` 20 · `playcanvas` 20 · `node:url` 15 · `@ag-ui/core` 15 · `node:child_process` 14 · `node:util` 10 · `@copilotkit/runtime` 9 · `node:stream` 8 · `@agente/workspaces` 8 · `@hono/node-server` 7 · `node:async_hooks` 7 · `node:http` 7 · `playwright` 7 · `node:zlib` 6 · `rxjs` 6 · `node:assert` 5 · `pdf-lib` 4
