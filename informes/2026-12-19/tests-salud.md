# Salud de las pruebas
Generado 2026-12-19T09:35:25.300Z · main `c783baed3`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 2361 (+32) · pasan 2327 (+32) · fallan 0 · omitidos 29 · todo 5
- Duración de la suite: 521 s (ayer 610 s)
- Ficheros de test: 538 · tests dentro de `src/` que la suite no ejecuta: 28

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 6
- natural: ¿Me pasas con Marcos?
- natural: ¿Puedes ponerme con Ana, por favor?
- natural: Vale, perfecto. Pásame con Pedro.
- natural: Hola LAIA, pásame con Marcos
- natural: Pásame con Ana para hablar de la campaña de Marcos
- natural: Quiero hablar con la publicista

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 17589 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 16126 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 14949 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12289 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 10539 |
| C10/C11/C12 Fast path uses authorized snapshot while Slow is busy; receipts match streamed response | 9860 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 8273 |
| C02 501 events replay through durable cursor; crash rolls back effects and fencing rejects stale worker | 8249 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 6874 |
| FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token | 6542 |
| web chat: governed founder personas via V2, everything else stays on V1 | 6480 |
| el proceso worker muere a mitad de tarea y la tarea queda running con lease | 6341 |
| SSE delivers stable IDs from tenant-scoped pages and stops on cancel | 6230 |
| verification covers page boundaries, tied timestamps and the chain endpoints | 6198 |
| common bootstrap installs pinned IAMotion and real kernel operation leaves evidence | 5494 |
| CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding work, including the pending  | 5194 |
| 50 tenants con lectura cruzada imposible | 4938 |
| T08: the notifications SSE closes when the human loses access | 4931 |
| createApp mounts supplied JEV tenant policy into the existing Slow pipeline | 4748 |
| 500 emisiones rápidas sin pérdida | 4742 |

## Ficheros de test por zona
`(raíz)` 333 · `capacidades` 36 · `transversal` 27 · `core-09` 15 · `campaign-2` 13 · `contratos` 10 · `roadmap` 10 · `observacion` 9 · `core-03` 8 · `campaign-3` 7 · `core-05` 7 · `kernel` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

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
