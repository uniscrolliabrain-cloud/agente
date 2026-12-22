# Salud de las pruebas
Generado 2026-12-22T23:00:08.861Z · main `d37b3199b`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 2395 (-47) · pasan 2361 (-47) · fallan 0 · omitidos 29 · todo 5
- Duración de la suite: 529 s (ayer 561 s)
- Ficheros de test: 550 · tests dentro de `src/` que la suite no ejecuta: 29

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 47
- lexicon: status: como va lo de Marcos
- lexicon: status: ¿Cómo va lo que le pedí a Pedro?
- lexicon: status: COMO VA LO DE JUAN
- lexicon: status: ¿Cómo va el encargo de Ana?
- lexicon: status: ¿En qué estado está lo de Antonio?
- lexicon: status: LAIA, ¿cómo va lo de Marcos?
- lexicon: status: ¿Qué tal va lo de Pedro?
- lexicon: status: ¿Cómo va la tarea de Ana?
- lexicon: status: ¿Hay novedades sobre el encargo de Juan?
- lexicon: none: Marcos dijo que pasaría mañana
- lexicon: none: Ana es publicista
- lexicon: none: Pedro revisó el código
- lexicon: none: No me pases con Marcos
- lexicon: none: Si quisiera hablar con Ana te avisaría
- lexicon: none: ¿Qué significa pásame con Marcos?
- lexicon: none: La frase «pásame con Ana» es un ejemplo
- lexicon: none: Estoy hablando de Juan
- lexicon: none: Buenos días
- lexicon: none: Quiero preparar una campaña
- lexicon: none: Marcos me pidió que revise esto
- lexicon: none: No quiero volver con LAIA
- cancelación previa
- extracción de encargo
- natural: ¿Me pasas con Marcos?
- natural: ¿Puedes ponerme con Ana, por favor?
- natural: Vale, perfecto. Pásame con Pedro.
- natural: Hola LAIA, pásame con Marcos
- natural: Pásame con Ana para hablar de la campaña de Marcos
- natural: Quiero hablar con la publicista
- natural: Pásame con Gustavo

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 22449 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 15526 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 14478 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12077 |
| Marcos conoce archivos, procedimientos y su historia validada, sin ganar permisos | 11636 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 10757 |
| C10/C11/C12 Fast path uses authorized snapshot while Slow is busy; receipts match streamed response | 9911 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 8105 |
| C02 501 events replay through durable cursor; crash rolls back effects and fencing rejects stale worker | 7865 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 6880 |
| web chat: governed founder personas via V2, everything else stays on V1 | 6514 |
| SSE delivers stable IDs from tenant-scoped pages and stops on cancel | 6224 |
| FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token | 6191 |
| el proceso worker muere a mitad de tarea y la tarea queda running con lease | 6187 |
| verification covers page boundaries, tied timestamps and the chain endpoints | 5833 |
| common bootstrap installs pinned IAMotion and real kernel operation leaves evidence | 5272 |
| CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding work, including the pending  | 5272 |
| T08: the notifications SSE closes when the human loses access | 4838 |
| 500 emisiones rápidas sin pérdida | 4725 |
| createApp mounts supplied JEV tenant policy into the existing Slow pipeline | 4531 |

## Ficheros de test por zona
`(raíz)` 345 · `capacidades` 36 · `transversal` 27 · `core-09` 15 · `campaign-2` 13 · `contratos` 10 · `roadmap` 10 · `observacion` 9 · `core-03` 8 · `campaign-3` 7 · `core-05` 7 · `kernel` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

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
