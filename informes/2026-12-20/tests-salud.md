# Salud de las pruebas
Generado 2026-12-20T09:42:57.565Z · main `605bd569d`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 2318 (-43) · pasan 2284 (-43) · fallan 0 · omitidos 29 · todo 5
- Duración de la suite: 542 s (ayer 521 s)
- Ficheros de test: 539 · tests dentro de `src/` que la suite no ejecuta: 29

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 46
- thread detail reads sent and archived messages outside the inbox list
- thread detail retrieves complete text bodies stored behind Gmail attachment IDs
- event reads include earlier today and support selected calendars and bounded ranges
- calendar discovery follows pagination and retains names, zones, and access roles
- recurring masters and occurrences are rejected from fresh Google data before updates or deletes
- single-event validation is repeated at execution and read failures never dispatch writes
- lexicon: errand: dile a Juan que prepare el informe
- lexicon: errand: PIDELE A ANA QUE ESCRIBA
- lexicon: errand: Que Marcos llame al cliente
- lexicon: errand: LAIA, dile a Ana que lo prepare
- lexicon: errand: Encargale a Antonio que revise los datos
- lexicon: errand: Dile a Pedro que compruebe el resultado
- lexicon: human_contact: Avisa a Juan
- lexicon: human_contact: Escribe a Lorena
- lexicon: human_contact: avisa a Ana
- lexicon: human_contact: ESCRIBE A PEDRO
- lexicon: human_contact: Avisa a Antonio
- lexicon: human_contact: Por favor avisa a Marcos
- lexicon: human_contact: LAIA, avisa a Juan
- lexicon: human_contact: Escríbele a Lorena
- lexicon: human_contact: Avisa a Pedro de esto
- lexicon: human_contact: Escribe a Juan sobre la reunión
- lexicon: status: ¿Cómo va lo de Ana?
- lexicon: status: como va lo de Marcos
- lexicon: status: ¿Cómo va lo que le pedí a Pedro?
- lexicon: status: COMO VA LO DE JUAN
- lexicon: status: ¿Cómo va el encargo de Ana?
- lexicon: status: ¿En qué estado está lo de Antonio?
- lexicon: status: LAIA, ¿cómo va lo de Marcos?
- lexicon: status: ¿Qué tal va lo de Pedro?

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 16594 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 14544 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 13909 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12527 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 11230 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 11198 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 10961 |
| C10/C11/C12 Fast path uses authorized snapshot while Slow is busy; receipts match streamed response | 10447 |
| FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token | 8930 |
| C02 501 events replay through durable cursor; crash rolls back effects and fencing rejects stale worker | 8226 |
| web chat: governed founder personas via V2, everything else stays on V1 | 7245 |
| el proceso worker muere a mitad de tarea y la tarea queda running con lease | 6455 |
| SSE delivers stable IDs from tenant-scoped pages and stops on cancel | 6240 |
| verification covers page boundaries, tied timestamps and the chain endpoints | 6137 |
| CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding work, including the pending  | 5999 |
| common bootstrap installs pinned IAMotion and real kernel operation leaves evidence | 5378 |
| 500 emisiones rápidas sin pérdida | 5132 |
| CODE_RUN_DECIDE_V1: a coder tool approval becomes a human question on the task and the answer reaches the brid | 5007 |
| CODE_RUN_GOVERNED_V1: a governed SOP launches a coding run once, waits without holding the lease and records i | 4963 |
| T08: the notifications SSE closes when the human loses access | 4708 |

## Ficheros de test por zona
`(raíz)` 334 · `capacidades` 36 · `transversal` 27 · `core-09` 15 · `campaign-2` 13 · `contratos` 10 · `roadmap` 10 · `observacion` 9 · `core-03` 8 · `campaign-3` 7 · `core-05` 7 · `kernel` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

## Tests fuera de `tests/` (no se ejecutan)
- `apps/server/src/code/attachment-metadata.test.ts`
- `apps/server/src/code/attachment-source.test.ts`
- `apps/server/src/code/attachment-store.test.ts`
- `apps/server/src/code/attachment-transfer.test.ts`
- `apps/server/src/code/attachment-vision.test.ts`
- `apps/server/src/code/chat-history-attachments.test.ts`
- `apps/server/src/code/codex.test.ts`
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
- `apps/server/src/code/worktree.test.ts`
- `apps/server/src/db-ag5.test.ts`
- `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
- `apps/server/src/engine/authz/pdp.ag1.test.ts`
- `apps/server/src/engine/authz/revocation.ag1.test.ts`
- `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
- `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
- `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
