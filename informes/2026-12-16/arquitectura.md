# Arquitectura y fronteras
Generado 2026-12-16T14:49:41.206Z · main `410be41a`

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

## Ciclos de imports · 10 (+2)
1. (13) `agent.ts` · `engine/authority/operations.ts` · `engine/conversation.ts` · `engine/execution/capability-runner.ts` · `engine/execution/code-run.ts` · `engine/execution/tool-executors.ts` · `engine/model.ts` · `engine/reactions/executor.ts` …
2. (11) `apps/web/src/api/agents.ts` · `apps/web/src/api/auth.ts` · `apps/web/src/api/client.ts` · `apps/web/src/api/projects.ts` · `apps/web/src/api/rag.ts` · `apps/web/src/api/threads.ts` · `apps/web/src/api/whatsapp.ts` · `apps/web/src/api/workspaces.ts` …
3. (6) `engine/observer/admission.ts` · `engine/observer/composition.ts` · `engine/observer/diagnostic-session.ts` · `engine/observer/dossier.ts` · `engine/observer/egress-policy.ts` · `engine/observer/gemini-provider.ts`
4. (3) `engine/cognition/v2/prompts.ts` · `engine/cognition/v2/provider.ts` · `engine/cognition/v2/slow.ts`
5. (3) `engine/cognition/v2/experience.ts` · `engine/cognition/v2/memory.ts` · `engine/cognition/v2/receipt-memory.ts`
6. (2) `db-rls.ts` · `db.ts`
7. (2) `engine/execution/pattern-catalog.ts` · `engine/execution/sop-fence.ts`
8. (2) `engine/cognition/v2/context.ts` · `engine/cognition/v2/graph.ts`
9. (2) `capability-installations.ts` · `engine/capabilities/final-child-packages.ts`
10. (2) `apps/web/src/api/chat.ts` · `apps/web/src/demo/chat.ts`

## Módulos más importados (fan-in: cambiarlos afecta a muchos)
| Fichero | Importadores |
| --- | --- |
| `packages/workspaces/src/contracts/index.ts` | 155 |
| `apps/server/src/db.ts` | 137 |
| `apps/web/src/api/client.ts` | 81 |
| `apps/server/src/errors.ts` | 73 |
| `apps/server/src/engine/cognition/v2/storage.ts` | 64 |
| `apps/server/src/tenant-scope.ts` | 59 |
| `apps/server/src/db-tenant.ts` | 50 |
| `packages/domain/src/cognition-v2.ts` | 43 |
| `packages/domain/src/agent.ts` | 36 |
| `apps/server/src/engine/events/types.ts` | 32 |
| `apps/server/src/log.ts` | 31 |
| `apps/web/src/types/api.ts` | 30 |
| `packages/domain/src/index.ts` | 29 |
| `packages/domain/src/capability.ts` | 29 |
| `apps/web/src/api/company.ts` | 29 |

## Módulos que más importan (fan-out: candidatos a dividir)
| Fichero | Imports internos |
| --- | --- |
| `apps/server/src/app.ts` | 124 |
| `apps/server/src/engine/service.ts` | 87 |
| `packages/workspaces/src/index.ts` | 38 |
| `apps/server/src/engine/cognition/v2/runtime.ts` | 37 |
| `apps/web/src/App.tsx` | 37 |
| `apps/server/src/kernel/index.ts` | 35 |
| `packages/domain/src/index.ts` | 33 |
| `apps/server/src/index.ts` | 25 |
| `apps/server/src/engine/conversation.ts` | 24 |
| `apps/server/src/capability-installations.ts` | 22 |
| `apps/web/src/workspaces/command-center-editorial/CommandCenterEditorial.tsx` | 22 |
| `apps/server/src/engine/sop-executor.ts` | 21 |
| `apps/web/src/components/command-center-editorial-legacy/CommandCenterEditorial.tsx` | 18 |
| `apps/server/src/engine/model.ts` | 17 |
| `apps/web/src/workspaces/35-centro-mando/CentroMandoWorkspace.tsx` | 17 |

## Dependencias externas más usadas · 47 paquetes
`zod` 335 · `react` 188 · `lucide-react` 137 · `node:crypto` 119 · `hono` 58 · `node:fs` 44 · `node:path` 35 · `@agente/domain` 18 · `@ag-ui/core` 13 · `@copilotkit/runtime` 9 · `node:url` 9 · `node:child_process` 8 · `@agente/workspaces` 8 · `node:util` 7 · `@hono/node-server` 5 · `rxjs` 5 · `react-dom` 5 · `playwright` 5 · `node:async_hooks` 4 · `@ag-ui/client` 3 · `node:dns` 3 · `node:net` 3 · `@agntia/motion` 3 · `@agntia/ciberseguridad` 3 · `pg` 2
