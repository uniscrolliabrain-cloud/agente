# Salud de las pruebas
Generado 2026-12-16T00:35:09.675Z · main `e739864e`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 1771 (+15) · pasan 1740 (+15) · fallan 0 · omitidos 26 · todo 5
- Duración de la suite: 527 s (ayer 654 s)
- Ficheros de test: 469 · tests dentro de `src/` que la suite no ejecuta: 28

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 3
- agntia: la carpeta valida, con cinco profesionales y SOPs solo de preparacion
- agntia-sevende: la carpeta valida, con cinco profesionales y SOPs solo de preparacion
- agntia-iadev: la carpeta valida, con cinco profesionales y SOPs solo de preparacion

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 15392 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 13959 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12201 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 9988 |
| web chat: governed founder personas via V2, everything else stays on V1 | 9238 |
| C02 501 events replay through durable cursor; crash rolls back effects and fencing rejects stale worker | 8619 |
| FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token | 7895 |
| el proceso worker muere a mitad de tarea y la tarea queda running con lease | 7655 |
| verification covers page boundaries, tied timestamps and the chain endpoints | 7254 |
| C10/C11/C12 Fast path uses authorized snapshot while Slow is busy; receipts match streamed response | 6212 |
| createApp mounts supplied JEV tenant policy into the existing Slow pipeline | 5972 |
| 500 emisiones rápidas sin pérdida | 5437 |
| 50 tenants con lectura cruzada imposible | 5235 |
| T08: the notifications SSE closes when the human loses access | 5215 |
| nueve identidades distintas: owner + dos empleados por empresa | 4656 |
| CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding work, including the pending  | 4609 |
| CODE_RUN_GOVERNED_V1: a governed SOP launches a coding run once, waits without holding the lease and records i | 4389 |
| CODE_RUN_DECIDE_V1: a coder tool approval becomes a human question on the task and the answer reaches the brid | 4295 |
| MAX_ACTIVE=10 con 100 tareas: no arranca más de 10 a la vez | 4291 |
| CODE_RUN_GOVERNED_V1: a run past its deadline is cancelled on the bridge and fails | 4259 |

## Ficheros de test por zona
`(raíz)` 319 · `capacidades` 17 · `campaign-2` 13 · `core-09` 12 · `roadmap` 10 · `observacion` 9 · `core-03` 8 · `campaign-3` 7 · `contratos` 7 · `core-05` 7 · `kernel` 6 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `actions` 4 · `core-04` 4 · `gate` 4 · `conexion` 3 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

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
