# Salud de las pruebas
Generado 2026-12-24T10:53:00.817Z · main `7a43c80ca`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 2588 (+129) · pasan 2554 (+129) · fallan 0 · omitidos 29 · todo 5
- Duración de la suite: 718 s (ayer 555 s)
- Ficheros de test: 585 · tests dentro de `src/` que la suite no ejecuta: 29

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 1
- las llamadas aún no conectadas se anuncian, no se simulan

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 32769 |
| N10: las 62 recetas corren enteras con datos de ejemplo y modelo simulado | 24483 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 19175 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 18149 |
| Marcos conoce archivos, procedimientos y su historia validada, sin ganar permisos | 14802 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 14671 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12522 |
| Slow receives both sides of the conversation, JEV classifies the note and Fast gets it back | 11756 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 11232 |
| C10/C11/C12 Fast path uses authorized snapshot while Slow is busy; receipts match streamed response | 10978 |
| un profesional y LAIA usan el GitHub de quien habla; otra empresa no lo ve | 10878 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 9966 |
| cada profesional llama con su voz y su cara, y las llaves no salen | 9927 |
| web chat: governed founder personas via V2, everything else stays on V1 | 9048 |
| los profesionales consultan lo de su empresa y se ve qué hacen | 9034 |
| C02 501 events replay through durable cursor; crash rolls back effects and fencing rejects stale worker | 8718 |
| FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token | 8463 |
| el proceso worker muere a mitad de tarea y la tarea queda running con lease | 7412 |
| verification covers page boundaries, tied timestamps and the chain endpoints | 7400 |
| N5: las 13 recetas de captar corren enteras con datos de ejemplo | 7015 |

## Ficheros de test por zona
`(raíz)` 360 · `capacidades` 47 · `transversal` 27 · `core-09` 15 · `campaign-2` 13 · `contratos` 10 · `roadmap` 10 · `observacion` 9 · `core-03` 8 · `campaign-3` 7 · `core-05` 7 · `kernel` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `github` 4 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `llamadas` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `lecturas` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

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
