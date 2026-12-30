# Salud de las pruebas
Generado 2026-12-30T11:17:13.494Z · main `75d3010a4`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 3210 (+134) · pasan 3160 (+120) · fallan 0 · cancelados 0 · omitidos 45 (+14) · todo 5
- Duración de la suite: 1027 s (ayer 803 s)
- Ficheros seleccionables por la suite raíz: 774 · tests en `src/` fuera de su selección: 35 (pueden pertenecer a otras suites).
- Inventario de nombres: solo registros TAP de primer nivel, pueden ser suites; no equivale al censo de tests hoja.
- Nombres ambiguos excluidos de la comparación: 2

## Registros que empiezan a fallar · 0
- ninguno entre los registros no ambiguos

## Registros que vuelven a pasar · 0
- ninguno entre los registros no ambiguos

## Registros ausentes respecto a la base · 6
- los mundos de partida son válidos y cada uno lleva a quien entra
- editar, agrupar un arrastre en un solo deshacer y no salirse del mundo
- el pincel sube, baja y pinta sin cambiar el tamaño del suelo
- N10: catálogo de 99 recetas con estructura, relevo, referencias y herramientas válidas
- N10: las 99 recetas corren enteras con datos de ejemplo y modelo simulado
- Slow y los recados esperan; lo que solo calcula sigue y el worker se ve sano

## Registros fallidos observados · 0

## Los 20 registros TAP más lentos observados
| Registro | ms |
| --- | --- |
| N10: las 109 recetas corren enteras con datos de ejemplo y modelo simulado | 37140 |
| a cada pregunta le llega lo que necesita y nada de otra persona, cuarta parte | 34790 |
| a cada pregunta le llega lo que necesita y nada de otra persona, tercera parte | 34382 |
| a cada pregunta le llega lo que necesita y nada de otra persona, primera parte | 34215 |
| a cada pregunta le llega lo que necesita y nada de otra persona, segunda parte | 30782 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 27713 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 20248 |
| preparar una respuesta: pocas lecturas, el mismo contexto y los permisos al día | 14570 |
| de 1.480 a 1.650 en dos chats: se pregunta una vez y el sí deja una sola nota con su historia | 14508 |
| el hijo y el fundador entran por el mismo enlace y hablan con LAIA y Gonzo de verdad | 13901 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 13095 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12274 |
| una llamada con la respuesta adelantada | 11915 |
| un profesional y LAIA usan el GitHub de quien habla; otra empresa no lo ve | 11719 |
| Marcos conoce archivos, procedimientos y su historia validada, sin ganar permisos | 11656 |
| si vale lo de antes, lo nuevo deja de contar y el grafo guarda que se contradijeron | 11608 |
| de la subida al modelo: LAIA y un profesional ven la foto; otra empresa no; sin vista, se dice | 11202 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, agente) | 11143 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 10676 |
| una clasificación que cita otra frase de la conversación no tira la nota; una inventada sí | 10636 |

## Ficheros de test por zona
`(raíz)` 411 · `apps/web/tests` 88 · `capacidades` 53 · `transversal` 29 · `examen` 18 · `core-09` 15 · `kernel` 15 · `llamadas` 14 · `campaign-2` 13 · `observacion` 10 · `roadmap` 10 · `contratos` 9 · `core-03` 8 · `campaign-3` 7 · `core-05` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `github` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `arquitectura` 3 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `circuito` 2 · `core-07` 2 · `core-12` 2 · `lecturas` 2 · `core-13` 1 · `load` 1 · `workspaces` 1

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
