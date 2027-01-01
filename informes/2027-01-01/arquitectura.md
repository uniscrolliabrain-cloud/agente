# Arquitectura y fronteras
Generado 2027-01-01T11:43:34.279Z · main `f7f7d58f8`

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

## Ciclos de imports · 18 (+2)
1. (53) `apps/web/src/api/agenda.ts` · `apps/web/src/api/agents.ts` · `apps/web/src/api/archivos.ts` · `apps/web/src/api/auth.ts` · `apps/web/src/api/chat.ts` · `apps/web/src/api/client.ts` · `apps/web/src/api/company.ts` · `apps/web/src/api/correo.ts` …
2. (21) `agenda-routes.ts` · `agent.ts` · `engine/authority/operations.ts` · `engine/cognition/v2/chat-agent.ts` · `engine/cognition/v2/knowledge.ts` · `engine/cognition/v2/runtime.ts` · `engine/conversation.ts` · `engine/execution/capability-runner.ts` …
3. (9) `juego-saber-ciencias.ts` · `juego-saber-frances-escribir.ts` · `juego-saber-frances-gramatica.ts` · `juego-saber-frances-ortografia.ts` · `juego-saber-frances-verbos.ts` · `juego-saber-frances-vocabulario.ts` · `juego-saber-frances.ts` · `juego-saber-valores.ts` …
4. (6) `engine/observer/admission.ts` · `engine/observer/composition.ts` · `engine/observer/diagnostic-session.ts` · `engine/observer/dossier.ts` · `engine/observer/egress-policy.ts` · `engine/observer/gemini-provider.ts`
5. (5) `crear-tools.ts` · `estudio-app.ts` · `juego-casa.ts` · `juego-manga.ts` · `juego.ts`
6. (4) `apps/web/src/dj/banda.ts` · `apps/web/src/dj/canciones.ts` · `apps/web/src/dj/estilos.ts` · `apps/web/src/dj/sesion.ts`
7. (3) `engine/cognition/v2/prompts.ts` · `engine/cognition/v2/provider.ts` · `engine/cognition/v2/slow.ts`
8. (3) `elia-mente.ts` · `elia-motor.ts` · `elia.ts`
9. (3) `apps/web/src/workspaces/drive-v1/Documento.tsx` · `apps/web/src/workspaces/drive-v1/Drive.tsx` · `apps/web/src/workspaces/drive-v1/LectorPdf.tsx`
10. (2) `db-rls.ts` · `db.ts`
11. (2) `engine/execution/pattern-catalog.ts` · `engine/execution/sop-fence.ts`
12. (2) `engine/agents/personas/company-brief.ts` · `engine/agents/personas/professional-brief.ts`
13. (2) `engine/cognition/v2/context.ts` · `engine/cognition/v2/graph.ts`
14. (2) `motores-gasto.ts` · `motores.ts`
15. (2) `capability-installations.ts` · `engine/capabilities/final-child-packages.ts`

## Módulos más importados (fan-in: cambiarlos afecta a muchos)
| Fichero | Importadores |
| --- | --- |
| `apps/web/src/i18n/index.ts` | 342 |
| `apps/server/src/db.ts` | 187 |
| `apps/server/src/errors.ts` | 161 |
| `packages/workspaces/src/contracts/index.ts` | 155 |
| `apps/web/src/api/client.ts` | 149 |
| `apps/server/src/tenant-scope.ts` | 109 |
| `apps/server/src/db-tenant.ts` | 107 |
| `apps/server/src/engine/cognition/v2/storage.ts` | 87 |
| `packages/domain/src/cognition-v2.ts` | 67 |
| `apps/server/src/log.ts` | 66 |
| `apps/web/src/workspaces/piel-v1/Piel.tsx` | 55 |
| `packages/domain/src/agent.ts` | 49 |
| `apps/web/src/lib/app-bridge.ts` | 39 |
| `apps/server/src/engine/agents/personas/professional-brief.ts` | 38 |
| `packages/domain/src/capability.ts` | 37 |

## Módulos que más importan (fan-out: candidatos a dividir)
| Fichero | Imports internos |
| --- | --- |
| `apps/server/src/app.ts` | 215 |
| `apps/server/src/engine/service.ts` | 100 |
| `apps/web/src/App.tsx` | 75 |
| `apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx` | 73 |
| `apps/server/src/engine/cognition/v2/runtime.ts` | 58 |
| `packages/workspaces/src/index.ts` | 38 |
| `apps/server/src/engine/conversation.ts` | 36 |
| `apps/server/src/engine/transversal/compose.ts` | 35 |
| `apps/server/src/kernel/index.ts` | 35 |
| `apps/server/src/patrimonio/index.ts` | 35 |
| `apps/web/src/juego/Casa.tsx` | 34 |
| `apps/server/src/index.ts` | 33 |
| `packages/domain/src/index.ts` | 33 |
| `apps/web/src/config/visual-composition.tsx` | 27 |
| `apps/web/src/workspaces/command-center-spatial/CommandCenterSpatial.tsx` | 27 |

## Dependencias externas más usadas · 67 paquetes
`zod` 435 · `react` 367 · `lucide-react` 261 · `node:crypto` 177 · `hono` 118 · `node:fs` 72 · `@agente/domain` 59 · `node:path` 57 · `react-dom` 26 · `playcanvas` 23 · `node:url` 18 · `node:child_process` 17 · `@ag-ui/core` 15 · `node:util` 10 · `@copilotkit/runtime` 9 · `node:http` 9 · `@hono/node-server` 8 · `node:stream` 8 · `@agente/workspaces` 8 · `node:assert` 7 · `node:async_hooks` 7 · `playwright` 7 · `node:zlib` 6 · `rxjs` 6 · `node:os` 5
