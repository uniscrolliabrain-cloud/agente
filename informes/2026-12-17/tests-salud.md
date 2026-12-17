# Salud de las pruebas
Generado 2026-12-17T10:13:09.735Z · main `2e41df223`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 2269 (+369) · pasan 2235 (+366) · fallan 0 · omitidos 29 · todo 5
- Duración de la suite: 526 s (ayer 707 s)
- Ficheros de test: 528 · tests dentro de `src/` que la suite no ejecuta: 28

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 0
- ninguno

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 15862 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 14725 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 14383 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 13931 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12366 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 10727 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 10321 |
| C10/C11/C12 Fast path uses authorized snapshot while Slow is busy; receipts match streamed response | 8931 |
| web chat: governed founder personas via V2, everything else stays on V1 | 8807 |
| FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token | 7776 |
| C02 501 events replay through durable cursor; crash rolls back effects and fencing rejects stale worker | 7633 |
| el proceso worker muere a mitad de tarea y la tarea queda running con lease | 6313 |
| SSE delivers stable IDs from tenant-scoped pages and stops on cancel | 6223 |
| verification covers page boundaries, tied timestamps and the chain endpoints | 5791 |
| common bootstrap installs pinned IAMotion and real kernel operation leaves evidence | 5223 |
| createApp mounts supplied JEV tenant policy into the existing Slow pipeline | 4866 |
| CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding work, including the pending  | 4839 |
| T08: the notifications SSE closes when the human loses access | 4659 |
| 50 tenants con lectura cruzada imposible | 4450 |
| 500 emisiones rápidas sin pérdida | 4368 |

## Ficheros de test por zona
`(raíz)` 328 · `capacidades` 36 · `transversal` 26 · `core-09` 15 · `campaign-2` 13 · `roadmap` 10 · `observacion` 9 · `core-03` 8 · `campaign-3` 7 · `contratos` 7 · `core-05` 7 · `kernel` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `core-04` 4 · `gate` 4 · `conexion` 3 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

## Tests fuera de `tests/` (no se ejecutan)
- `apps/server/src/code/attachment-metadata.test.ts`
- `apps/server/src/code/attachment-source.test.ts`
- `apps/server/src/code/attachment-store.test.ts`
- `apps/server/src/code/attachment-transfer.test.ts`
- `apps/server/src/code/attachment-vision.test.ts`
- `apps/server/src/code/chat-history-attachments.test.ts`
- `apps/server/src/code/cli-continuity.test.ts`
- `apps/server/src/code/cognition/bridge.test.ts`
- `apps/server/src/code/cognition/campaign-provider.test.ts`
- `apps/server/src/code/cognition/context.test.ts`
- `apps/server/src/code/cognition/continuity.test.ts`
- `apps/server/src/code/cognition/control.test.ts`
- `apps/server/src/code/cognition/focus.test.ts`
- `apps/server/src/code/cognition/journal.test.ts`
- `apps/server/src/code/cognition/observer.test.ts`
- `apps/server/src/code/cognition/output.test.ts`
- `apps/server/src/code/cognition/prompt.test.ts`
- `apps/server/src/code/cognition/runner.test.ts`
- `apps/server/src/code/cognition/session.test.ts`
- `apps/server/src/code/native-session.test.ts`
- `apps/server/src/code/terminal.test.ts`
- `apps/server/src/db-ag5.test.ts`
- `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
- `apps/server/src/engine/authz/pdp.ag1.test.ts`
- `apps/server/src/engine/authz/revocation.ag1.test.ts`
- `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
- `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
- `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
