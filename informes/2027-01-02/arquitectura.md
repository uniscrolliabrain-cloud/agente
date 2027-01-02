# Arquitectura y fronteras
Generado 2027-01-02T10:56:16.974Z · main `4e40c8ebc`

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

## Ciclos de imports · 18
1. (53) `apps/web/src/api/agenda.ts` · `apps/web/src/api/agents.ts` · `apps/web/src/api/archivos.ts` · `apps/web/src/api/auth.ts` · `apps/web/src/api/chat.ts` · `apps/web/src/api/client.ts` · `apps/web/src/api/company.ts` · `apps/web/src/api/correo.ts` …
2. (21) `agenda-routes.ts` · `agent.ts` · `engine/authority/operations.ts` · `engine/cognition/v2/chat-agent.ts` · `engine/cognition/v2/knowledge.ts` · `engine/cognition/v2/runtime.ts` · `engine/conversation.ts` · `engine/execution/capability-runner.ts` …
3. (9) `juego-saber-ciencias.ts` · `juego-saber-frances-escribir.ts` · `juego-saber-frances-gramatica.ts` · `juego-saber-frances-ortografia.ts` · `juego-saber-frances-verbos.ts` · `juego-saber-frances-vocabulario.ts` · `juego-saber-frances.ts` · `juego-saber-valores.ts` …
4. (6) `engine/observer/admission.ts` · `engine/observer/composition.ts` · `engine/observer/diagnostic-session.ts` · `engine/observer/dossier.ts` · `engine/observer/egress-policy.ts` · `engine/observer/gemini-provider.ts`
5. (4) `apps/web/src/dj/banda.ts` · `apps/web/src/dj/canciones.ts` · `apps/web/src/dj/estilos.ts` · `apps/web/src/dj/sesion.ts`
6. (3) `engine/cognition/v2/prompts.ts` · `engine/cognition/v2/provider.ts` · `engine/cognition/v2/slow.ts`
7. (3) `elia-mente.ts` · `elia-motor.ts` · `elia.ts`
8. (3) `apps/web/src/workspaces/drive-v1/Documento.tsx` · `apps/web/src/workspaces/drive-v1/Drive.tsx` · `apps/web/src/workspaces/drive-v1/LectorPdf.tsx`
9. (2) `db-rls.ts` · `db.ts`
10. (2) `engine/execution/pattern-catalog.ts` · `engine/execution/sop-fence.ts`
11. (2) `engine/agents/personas/company-brief.ts` · `engine/agents/personas/professional-brief.ts`
12. (2) `engine/cognition/v2/context.ts` · `engine/cognition/v2/graph.ts`
13. (2) `motores-gasto.ts` · `motores.ts`
14. (2) `capability-installations.ts` · `engine/capabilities/final-child-packages.ts`
15. (2) `juego-casa.ts` · `juego-galeria.ts`

## Módulos más importados (fan-in: cambiarlos afecta a muchos)
| Fichero | Importadores |
| --- | --- |
| `apps/web/src/i18n/index.ts` | 521 |
| `apps/server/src/db.ts` | 187 |
| `apps/server/src/errors.ts` | 163 |
| `packages/workspaces/src/contracts/index.ts` | 155 |
| `apps/web/src/api/client.ts` | 152 |
| `apps/server/src/tenant-scope.ts` | 111 |
| `apps/server/src/db-tenant.ts` | 109 |
| `apps/server/src/engine/cognition/v2/storage.ts` | 87 |
| `apps/server/src/log.ts` | 68 |
| `packages/domain/src/cognition-v2.ts` | 67 |
| `apps/web/src/workspaces/piel-v1/Piel.tsx` | 56 |
| `packages/domain/src/agent.ts` | 50 |
| `apps/server/src/engine/agents/personas/professional-brief.ts` | 39 |
| `apps/web/src/lib/app-bridge.ts` | 39 |
| `packages/domain/src/capability.ts` | 37 |

## Módulos que más importan (fan-out: candidatos a dividir)
| Fichero | Imports internos |
| --- | --- |
| `apps/server/src/app.ts` | 221 |
| `apps/server/src/engine/service.ts` | 100 |
| `apps/web/src/App.tsx` | 77 |
| `apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx` | 76 |
| `apps/server/src/engine/cognition/v2/runtime.ts` | 58 |
| `apps/server/src/engine/conversation.ts` | 38 |
| `packages/workspaces/src/index.ts` | 38 |
| `apps/web/src/juego/Casa.tsx` | 36 |
| `apps/server/src/engine/transversal/compose.ts` | 35 |
| `apps/server/src/kernel/index.ts` | 35 |
| `apps/server/src/patrimonio/index.ts` | 35 |
| `apps/server/src/index.ts` | 34 |
| `packages/domain/src/index.ts` | 33 |
| `apps/web/src/workspaces/world-studio-v1/live/open-engine.ts` | 28 |
| `apps/web/src/config/visual-composition.tsx` | 27 |

## Dependencias externas más usadas · 67 paquetes
`zod` 439 · `react` 375 · `lucide-react` 267 · `node:crypto` 180 · `hono` 124 · `node:fs` 75 · `@agente/domain` 59 · `node:path` 58 · `react-dom` 27 · `playcanvas` 23 · `node:url` 18 · `node:child_process` 17 · `@ag-ui/core` 15 · `node:http` 11 · `node:util` 10 · `@copilotkit/runtime` 9 · `@hono/node-server` 8 · `node:stream` 8 · `node:async_hooks` 8 · `@agente/workspaces` 8 · `node:assert` 7 · `playwright` 7 · `node:zlib` 6 · `rxjs` 6 · `node:os` 5
