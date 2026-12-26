# Arquitectura y fronteras
Generado 2026-12-26T10:31:43.454Z · main `b2481a877`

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

## Ciclos de imports · 14 (+1)
1. (24) `apps/web/src/api/agenda.ts` · `apps/web/src/api/agents.ts` · `apps/web/src/api/auth.ts` · `apps/web/src/api/chat.ts` · `apps/web/src/api/client.ts` · `apps/web/src/api/correo.ts` · `apps/web/src/api/espacio.ts` · `apps/web/src/api/hojas.ts` …
2. (20) `agenda-routes.ts` · `agent.ts` · `engine/authority/operations.ts` · `engine/cognition/v2/chat-agent.ts` · `engine/cognition/v2/knowledge.ts` · `engine/cognition/v2/runtime.ts` · `engine/conversation.ts` · `engine/execution/capability-runner.ts` …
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
13. (2) `apps/web/src/components/chat-ux-v2/ChatOptions.tsx` · `apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx`
14. (2) `apps/web/src/workspaces/comunicacion-v1/Mail.tsx` · `apps/web/src/workspaces/comunicacion-v1/MailThread.tsx`

## Módulos más importados (fan-in: cambiarlos afecta a muchos)
| Fichero | Importadores |
| --- | --- |
| `apps/server/src/db.ts` | 168 |
| `packages/workspaces/src/contracts/index.ts` | 155 |
| `apps/web/src/api/client.ts` | 112 |
| `apps/server/src/errors.ts` | 100 |
| `apps/server/src/tenant-scope.ts` | 78 |
| `apps/server/src/engine/cognition/v2/storage.ts` | 75 |
| `apps/server/src/db-tenant.ts` | 70 |
| `packages/domain/src/cognition-v2.ts` | 60 |
| `packages/domain/src/agent.ts` | 41 |
| `apps/server/src/log.ts` | 41 |
| `apps/server/src/engine/events/types.ts` | 32 |
| `packages/domain/src/index.ts` | 30 |
| `packages/domain/src/capability.ts` | 30 |
| `apps/web/src/types/api.ts` | 30 |
| `apps/server/src/config.ts` | 28 |

## Módulos que más importan (fan-out: candidatos a dividir)
| Fichero | Imports internos |
| --- | --- |
| `apps/server/src/app.ts` | 158 |
| `apps/server/src/engine/service.ts` | 94 |
| `apps/web/src/App.tsx` | 56 |
| `apps/server/src/engine/cognition/v2/runtime.ts` | 54 |
| `packages/workspaces/src/index.ts` | 38 |
| `apps/server/src/engine/transversal/compose.ts` | 35 |
| `apps/server/src/kernel/index.ts` | 35 |
| `apps/server/src/engine/conversation.ts` | 33 |
| `packages/domain/src/index.ts` | 33 |
| `apps/server/src/index.ts` | 27 |
| `apps/server/src/engine/sop-executor.ts` | 24 |
| `apps/web/src/workspaces/command-center-spatial/CommandCenterSpatial.tsx` | 24 |
| `apps/server/src/capability-installations.ts` | 22 |
| `apps/web/src/config/visual-composition.tsx` | 22 |
| `apps/web/src/workspaces/command-center-editorial/CommandCenterEditorial.tsx` | 22 |

## Dependencias externas más usadas · 64 paquetes
`zod` 377 · `react` 252 · `lucide-react` 153 · `node:crypto` 147 · `hono` 78 · `node:fs` 53 · `node:path` 42 · `@agente/domain` 32 · `react-dom` 19 · `@ag-ui/core` 14 · `node:url` 12 · `node:util` 11 · `node:child_process` 10 · `@copilotkit/runtime` 9 · `@agente/workspaces` 8 · `@hono/node-server` 7 · `node:stream` 6 · `node:zlib` 5 · `node:http` 5 · `node:async_hooks` 5 · `rxjs` 5 · `playwright` 5 · `playcanvas` 4 · `@ag-ui/client` 3 · `node:dns` 3
