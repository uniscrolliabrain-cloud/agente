# Salud de las pruebas
Generado 2026-12-26T10:31:42.460Z · main `b2481a877`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 2758 (+67) · pasan 2724 (+67) · fallan 0 · omitidos 29 · todo 5
- Duración de la suite: 742 s (ayer 958 s)
- Ficheros de test: 603 · tests dentro de `src/` que la suite no ejecuta: 32

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 22
- exact slug, no guessed id or display name
- duplicate slug fails closed
- Mi Empresa is connected; observability stays a live-only pilot
- natural: Quiero hablar con la publicista
- natural: Pásame con Gustavo
- natural: Vuelve
- natural: Vuelve con el anterior
- natural: Devuélveme con Ana
- natural: Dile a Ana que hable con Marcos
- natural: Avisa a Lorena de que llego tarde
- natural: Vuelve a intentarlo
- natural: Vuelve a escribir el texto de Ana
- natural: ¿Cómo va el tiempo?
- natural: Pásame con Marcos… mejor no
- natural: Quiero hablar con un proveedor nuevo
- natural: ¿Qué pasa con Ana?
- natural: Necesito alguien que conozca a Marcos
- natural: Sí, quiero eso
- natural: Escribe a mano la carta
- «con Marcos o Ana» lleva los dos para poder preguntar
- el encargo llega hasta el final del mensaje
- un encargo enorme no se recorta en silencio

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 26077 |
| N10: las 62 recetas corren enteras con datos de ejemplo y modelo simulado | 23870 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 16822 |
| preparar una respuesta: pocas lecturas, el mismo contexto y los permisos al día | 14813 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 12618 |
| el hijo y el fundador entran por el mismo enlace y hablan con LAIA y Gonzo de verdad | 12268 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12009 |
| Marcos conoce archivos, procedimientos y su historia validada, sin ganar permisos | 11971 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 11244 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 10628 |
| un profesional y LAIA usan el GitHub de quien habla; otra empresa no lo ve | 10577 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 9798 |
| los profesionales consultan lo de su empresa y se ve qué hacen | 9444 |
| web chat: governed founder personas via V2, everything else stays on V1 | 8526 |
| C02 501 events replay through durable cursor; crash rolls back effects and fencing rejects stale worker | 8405 |
| Slow receives both sides of the conversation, JEV classifies the note and Fast gets it back | 8319 |
| FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token | 7704 |
| el proceso worker muere a mitad de tarea y la tarea queda running con lease | 7536 |
| cada profesional llama con su voz y su cara, y las llaves no salen | 7183 |
| N5: las 13 recetas de captar corren enteras con datos de ejemplo | 7146 |

## Ficheros de test por zona
`(raíz)` 369 · `capacidades` 47 · `transversal` 28 · `core-09` 15 · `campaign-2` 13 · `contratos` 10 · `llamadas` 10 · `observacion` 10 · `roadmap` 10 · `core-03` 8 · `campaign-3` 7 · `core-05` 7 · `kernel` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `github` 4 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `lecturas` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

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
