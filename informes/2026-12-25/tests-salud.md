# Salud de las pruebas
Generado 2026-12-25T11:06:30.301Z · main `6448c899d`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 2691 (+103) · pasan 2657 (+103) · fallan 0 · omitidos 29 · todo 5
- Duración de la suite: 958 s (ayer 718 s)
- Ficheros de test: 598 · tests dentro de `src/` que la suite no ejecuta: 30

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 1
- Lucas usa el contributor aunque el carril Fast declare otro modelo

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 33805 |
| N10: las 62 recetas corren enteras con datos de ejemplo y modelo simulado | 30062 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 21845 |
| preparar una respuesta: pocas lecturas, el mismo contexto y los permisos al día | 18843 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 16383 |
| el hijo y el fundador entran por el mismo enlace y hablan con LAIA y Gonzo de verdad | 15984 |
| Marcos conoce archivos, procedimientos y su historia validada, sin ganar permisos | 15631 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 14686 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 14437 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 13156 |
| un profesional y LAIA usan el GitHub de quien habla; otra empresa no lo ve | 11854 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 11548 |
| Slow receives both sides of the conversation, JEV classifies the note and Fast gets it back | 11383 |
| los profesionales consultan lo de su empresa y se ve qué hacen | 11275 |
| C02 501 events replay through durable cursor; crash rolls back effects and fencing rejects stale worker | 11171 |
| cada profesional llama con su voz y su cara, y las llaves no salen | 10594 |
| web chat: governed founder personas via V2, everything else stays on V1 | 10549 |
| el proceso worker muere a mitad de tarea y la tarea queda running con lease | 10207 |
| FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token | 9483 |
| verification covers page boundaries, tied timestamps and the chain endpoints | 9125 |

## Ficheros de test por zona
`(raíz)` 365 · `capacidades` 47 · `transversal` 28 · `core-09` 15 · `campaign-2` 13 · `contratos` 10 · `observacion` 10 · `roadmap` 10 · `llamadas` 9 · `core-03` 8 · `campaign-3` 7 · `core-05` 7 · `kernel` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `github` 4 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `lecturas` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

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
- `apps/server/src/code/terminals.test.ts`
- `apps/server/src/code/video-control.test.ts`
- `apps/server/src/code/worktree.test.ts`
- `apps/server/src/db-ag5.test.ts`
- `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
- `apps/server/src/engine/authz/pdp.ag1.test.ts`
- `apps/server/src/engine/authz/revocation.ag1.test.ts`
- `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
- `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
- `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
