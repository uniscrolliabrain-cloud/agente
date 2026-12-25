# Arquitectura y fronteras
Generado 2026-12-25T11:06:31.540Z · main `6448c899d`

## Señales del día
- sin cambios relevantes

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

## Ciclos de imports · 13 (-1)
1. (22) `apps/web/src/api/agenda.ts` · `apps/web/src/api/agents.ts` · `apps/web/src/api/auth.ts` · `apps/web/src/api/chat.ts` · `apps/web/src/api/client.ts` · `apps/web/src/api/correo.ts` · `apps/web/src/api/hojas.ts` · `apps/web/src/api/professionals.ts` …
2. (20) `agenda-routes.ts` · `agent.ts` · `engine/authority/operations.ts` · `engine/cognition/v2/chat-agent.ts` · `engine/cognition/v2/knowledge.ts` · `engine/cognition/v2/runtime.ts` · `engine/conversation.ts` · `engine/execution/capability-runner.ts` …
3. (6) `engine/observer/admission.ts` · `engine/observer/composition.ts` · `engine/observer/diagnostic-session.ts` · `engine/observer/dossier.ts` · `engine/observer/egress-policy.ts` · `engine/observer/gemini-provider.ts`
4. (3) `engine/cognition/v2/prompts.ts` · `engine/cognition/v2/provider.ts` · `engine/cognition/v2/slow.ts`
5. (3) `engine/cognition/v2/experience.ts` · `engine/cognition/v2/memory.ts` · `engine/cognition/v2/receipt-memory.ts`
6. (3) `apps/web/src/components/SidebarV2.tsx` · `apps/web/src/lib/connected-spaces.ts` · `apps/web/src/product/navigation/QuickAccess.tsx`
7. (2) `db-rls.ts` · `db.ts`
8. (2) `engine/execution/pattern-catalog.ts` · `engine/execution/sop-fence.ts`
9. (2) `engine/agents/personas/company-brief.ts` · `engine/agents/personas/professional-brief.ts`
10. (2) `engine/cognition/v2/context.ts` · `engine/cognition/v2/graph.ts`
11. (2) `capability-installations.ts` · `engine/capabilities/final-child-packages.ts`
12. (2) `apps/web/src/components/chat-ux-v2/ChatOptions.tsx` · `apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx`
13. (2) `apps/web/src/workspaces/comunicacion-v1/Mail.tsx` · `apps/web/src/workspaces/comunicacion-v1/MailThread.tsx`

## Módulos más importados (fan-in: cambiarlos afecta a muchos)
| Fichero | Importadores |
| --- | --- |
| `apps/server/src/db.ts` | 164 |
| `packages/workspaces/src/contracts/index.ts` | 155 |
| `apps/web/src/api/client.ts` | 109 |
| `apps/server/src/errors.ts` | 92 |
| `apps/server/src/tenant-scope.ts` | 76 |
| `apps/server/src/engine/cognition/v2/storage.ts` | 75 |
| `apps/server/src/db-tenant.ts` | 67 |
| `packages/domain/src/cognition-v2.ts` | 60 |
| `packages/domain/src/agent.ts` | 41 |
| `apps/server/src/log.ts` | 39 |
| `apps/server/src/engine/events/types.ts` | 32 |
| `packages/domain/src/index.ts` | 30 |
| `packages/domain/src/capability.ts` | 30 |
| `apps/web/src/types/api.ts` | 30 |
| `packages/domain/src/transversal.ts` | 28 |

## Módulos que más importan (fan-out: candidatos a dividir)
| Fichero | Imports internos |
| --- | --- |
| `apps/server/src/app.ts` | 150 |
| `apps/server/src/engine/service.ts` | 94 |
| `apps/web/src/App.tsx` | 56 |
| `apps/server/src/engine/cognition/v2/runtime.ts` | 54 |
| `packages/workspaces/src/index.ts` | 38 |
| `apps/server/src/engine/transversal/compose.ts` | 35 |
| `apps/server/src/kernel/index.ts` | 35 |
| `apps/server/src/engine/conversation.ts` | 33 |
| `packages/domain/src/index.ts` | 33 |
| `apps/server/src/index.ts` | 26 |
| `apps/server/src/engine/sop-executor.ts` | 24 |
| `apps/web/src/workspaces/command-center-spatial/CommandCenterSpatial.tsx` | 24 |
| `apps/server/src/capability-installations.ts` | 22 |
| `apps/web/src/workspaces/command-center-editorial/CommandCenterEditorial.tsx` | 22 |
| `apps/web/src/config/visual-composition.tsx` | 19 |

## Dependencias externas más usadas · 58 paquetes
`zod` 370 · `react` 235 · `node:crypto` 140 · `lucide-react` 137 · `hono` 74 · `node:fs` 51 · `node:path` 41 · `@agente/domain` 20 · `react-dom` 17 · `@ag-ui/core` 14 · `node:url` 11 · `node:util` 11 · `node:child_process` 10 · `@copilotkit/runtime` 9 · `@agente/workspaces` 8 · `@hono/node-server` 6 · `node:zlib` 5 · `node:async_hooks` 5 · `rxjs` 5 · `playwright` 5 · `node:stream` 4 · `@ag-ui/client` 3 · `node:http` 3 · `node:dns` 3 · `node:net` 3
