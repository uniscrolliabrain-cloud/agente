# Arquitectura y fronteras
Generado 2026-12-27T10:47:54.152Z · main `d6e0cfc80`

## Señales del día
- 1 ciclo(s) de imports nuevo(s)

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

## Ciclos de imports · 15 (+1)
1. (28) `apps/web/src/api/agenda.ts` · `apps/web/src/api/agents.ts` · `apps/web/src/api/auth.ts` · `apps/web/src/api/chat.ts` · `apps/web/src/api/client.ts` · `apps/web/src/api/correo.ts` · `apps/web/src/api/elia.ts` · `apps/web/src/api/espacio.ts` …
2. (21) `agenda-routes.ts` · `agent.ts` · `engine/authority/operations.ts` · `engine/cognition/v2/chat-agent.ts` · `engine/cognition/v2/knowledge.ts` · `engine/cognition/v2/runtime.ts` · `engine/conversation.ts` · `engine/execution/capability-runner.ts` …
3. (6) `engine/observer/admission.ts` · `engine/observer/composition.ts` · `engine/observer/diagnostic-session.ts` · `engine/observer/dossier.ts` · `engine/observer/egress-policy.ts` · `engine/observer/gemini-provider.ts`
4. (4) `apps/web/src/components/SidebarV2.tsx` · `apps/web/src/components/mi-espacio.ts` · `apps/web/src/lib/connected-spaces.ts` · `apps/web/src/product/navigation/QuickAccess.tsx`
5. (3) `engine/cognition/v2/prompts.ts` · `engine/cognition/v2/provider.ts` · `engine/cognition/v2/slow.ts`
6. (3) `engine/cognition/v2/experience.ts` · `engine/cognition/v2/memory.ts` · `engine/cognition/v2/receipt-memory.ts`
7. (3) `apps/web/src/workspaces/drive-v1/Documento.tsx` · `apps/web/src/workspaces/drive-v1/Drive.tsx` · `apps/web/src/workspaces/drive-v1/LectorPdf.tsx`
8. (2) `db-rls.ts` · `db.ts`
9. (2) `engine/execution/pattern-catalog.ts` · `engine/execution/sop-fence.ts`
10. (2) `engine/agents/personas/company-brief.ts` · `engine/agents/personas/professional-brief.ts`
11. (2) `engine/cognition/v2/context.ts` · `engine/cognition/v2/graph.ts`
12. (2) `capability-installations.ts` · `engine/capabilities/final-child-packages.ts`
13. (2) `elia-motor.ts` · `elia.ts`
14. (2) `apps/web/src/components/chat-ux-v2/ChatOptions.tsx` · `apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx`
15. (2) `apps/web/src/workspaces/comunicacion-v1/Mail.tsx` · `apps/web/src/workspaces/comunicacion-v1/MailThread.tsx`

## Módulos más importados (fan-in: cambiarlos afecta a muchos)
| Fichero | Importadores |
| --- | --- |
| `apps/server/src/db.ts` | 172 |
| `packages/workspaces/src/contracts/index.ts` | 155 |
| `apps/web/src/api/client.ts` | 121 |
| `apps/server/src/errors.ts` | 103 |
| `apps/server/src/engine/cognition/v2/storage.ts` | 83 |
| `apps/server/src/tenant-scope.ts` | 82 |
| `apps/server/src/db-tenant.ts` | 72 |
| `packages/domain/src/cognition-v2.ts` | 67 |
| `packages/domain/src/agent.ts` | 44 |
| `apps/server/src/log.ts` | 42 |
| `packages/domain/src/capability.ts` | 32 |
| `apps/server/src/engine/events/types.ts` | 31 |
| `packages/domain/src/index.ts` | 30 |
| `apps/web/src/types/api.ts` | 30 |
| `packages/domain/src/transversal.ts` | 28 |

## Módulos que más importan (fan-out: candidatos a dividir)
| Fichero | Imports internos |
| --- | --- |
| `apps/server/src/app.ts` | 172 |
| `apps/server/src/engine/service.ts` | 98 |
| `apps/web/src/App.tsx` | 58 |
| `apps/server/src/engine/cognition/v2/runtime.ts` | 56 |
| `packages/workspaces/src/index.ts` | 38 |
| `apps/server/src/engine/transversal/compose.ts` | 35 |
| `apps/server/src/kernel/index.ts` | 35 |
| `packages/domain/src/index.ts` | 33 |
| `apps/server/src/engine/conversation.ts` | 32 |
| `apps/server/src/index.ts` | 30 |
| `apps/web/src/workspaces/command-center-spatial/CommandCenterSpatial.tsx` | 24 |
| `apps/server/src/engine/sop-executor.ts` | 23 |
| `apps/web/src/config/visual-composition.tsx` | 23 |
| `apps/server/src/capability-installations.ts` | 22 |
| `apps/web/src/workspaces/command-center-editorial/CommandCenterEditorial.tsx` | 22 |

## Dependencias externas más usadas · 65 paquetes
`zod` 383 · `react` 261 · `lucide-react` 159 · `node:crypto` 150 · `hono` 81 · `node:fs` 56 · `node:path` 45 · `@agente/domain` 32 · `react-dom` 19 · `@ag-ui/core` 14 · `node:url` 12 · `node:child_process` 11 · `node:util` 10 · `@copilotkit/runtime` 9 · `@agente/workspaces` 8 · `@hono/node-server` 7 · `playwright` 7 · `node:stream` 6 · `node:async_hooks` 6 · `node:zlib` 5 · `node:http` 5 · `rxjs` 5 · `node:assert` 5 · `playcanvas` 4 · `@ag-ui/client` 3
