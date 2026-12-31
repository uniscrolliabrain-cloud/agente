# Salud de las pruebas
Generado 2026-12-31T11:41:24.890Z · main `baf56c7bb`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 3318 (+108) · pasan 3268 (+108) · fallan 0 · cancelados 0 · omitidos 45 · todo 5
- Duración de la suite: 1224 s (ayer 1027 s)
- Ficheros seleccionables por la suite raíz: 795 · tests en `src/` fuera de su selección: 37 (pueden pertenecer a otras suites).
- Inventario de nombres: solo registros TAP de primer nivel, pueden ser suites; no equivale al censo de tests hoja.
- Nombres ambiguos excluidos de la comparación: 2

## Registros que empiezan a fallar · 0
- ninguno entre los registros no ambiguos

## Registros que vuelven a pasar · 0
- ninguno entre los registros no ambiguos

## Registros ausentes respecto a la base · 2
- si la voz falla se repite una vez y nunca se llama a otro proveedor
- cambia de uno a otro varias veces seguidas: cada uno con su voz y su cara

## Registros fallidos observados · 0

## Los 20 registros TAP más lentos observados
| Registro | ms |
| --- | --- |
| las canciones de la casa suenan, no saturan y se conoce su paso | 49201 |
| N10: las 109 recetas corren enteras con datos de ejemplo y modelo simulado | 44937 |
| a cada pregunta le llega lo que necesita y nada de otra persona, primera parte | 41695 |
| a cada pregunta le llega lo que necesita y nada de otra persona, cuarta parte | 41135 |
| a cada pregunta le llega lo que necesita y nada de otra persona, segunda parte | 40827 |
| a cada pregunta le llega lo que necesita y nada de otra persona, tercera parte | 39397 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 32944 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 25244 |
| de 1.480 a 1.650 en dos chats: se pregunta una vez y el sí deja una sola nota con su historia | 18671 |
| preparar una respuesta: pocas lecturas, el mismo contexto y los permisos al día | 15916 |
| el hijo y el fundador entran por el mismo enlace y hablan con LAIA y Gonzo de verdad | 14539 |
| Marcos conoce archivos, procedimientos y su historia validada, sin ganar permisos | 13687 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 13650 |
| una llamada con la respuesta adelantada | 13502 |
| si vale lo de antes, lo nuevo deja de contar y el grafo guarda que se contradijeron | 13060 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12551 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, agente) | 12501 |
| lo que falló, dicho por la persona, llega a cualquier agente; cambiar de opinión retira lo anterior | 11844 |
| lo que ya no cabe llega resumido; en otro chat, lo último con ese profesional; y lo olvidado no vuelve | 11556 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 11474 |

## Ficheros de test por zona
`(raíz)` 419 · `apps/web/tests` 99 · `capacidades` 53 · `transversal` 29 · `examen` 18 · `llamadas` 16 · `core-09` 15 · `kernel` 15 · `campaign-2` 13 · `observacion` 10 · `roadmap` 10 · `contratos` 9 · `core-03` 8 · `campaign-3` 7 · `core-05` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `github` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `arquitectura` 3 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `circuito` 2 · `core-07` 2 · `core-12` 2 · `lecturas` 2 · `core-13` 1 · `load` 1 · `workspaces` 1

## Tests en `src/` fuera de la selección de la suite raíz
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
- `apps/server/src/code/estudio-nano.test.ts`
- `apps/server/src/code/estudio.test.ts`
- `apps/server/src/code/ethical-hacker.test.ts`
- `apps/server/src/code/modelos-abiertos.test.ts`
- `apps/server/src/code/musica-ia.test.ts`
- `apps/server/src/code/native-session.test.ts`
- `apps/server/src/code/terminals.test.ts`
- `apps/server/src/code/video-control.test.ts`
- `apps/server/src/code/video-media-session.test.ts`
- `apps/server/src/code/video-timing.test.ts`
- `apps/server/src/code/worktree.test.ts`
- `apps/server/src/db-ag5.test.ts`
- `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
- `apps/server/src/engine/authz/pdp.ag1.test.ts`
- `apps/server/src/engine/authz/revocation.ag1.test.ts`
- `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
- `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
- `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
