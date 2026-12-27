# Salud de las pruebas
Generado 2026-12-27T10:47:53.113Z · main `d6e0cfc80`

- Estado de evidencia: RESUMEN TAP COMPLETO
- Tests: 2829 (+71) · pasan 2793 (+69) · fallan 0 · omitidos 31 · todo 5
- Duración de la suite: 878 s (ayer 742 s)
- Ficheros de test: 635 · tests dentro de `src/` que la suite no ejecuta: 32

## Empiezan a fallar hoy · 0
- ninguno

## Vuelven a pasar · 0
- ninguno

## Desaparecen respecto a ayer · 56
- agenda propia: ideas preparadas, sin día, descripción del sprint y nada para los demás
- N10: catálogo de 62 recetas con estructura, relevo, referencias y herramientas válidas
- N10: las 62 recetas corren enteras con datos de ejemplo y modelo simulado
- un sprint se hace solo a su hora, sin nadie delante, una vez, y queda en la ficha
- se leen los ocho sprints de cada jornada y una jornada incompleta se rechaza
- cargarlos cambia lo que enseña el equipo; repetirlo respeta lo editado
- Slow origin refuses a persona-bound human turn after its profile changes
- agenda uses existing cron UTC semantics and local working hours
- agenda rejects foreign schedules and duplicate SOPs; suspended is empty
- DST shifts UTC cron relative to Canary local hours
- evaluateExpression compara números
- evaluateExpression soporta exists e in
- G03: professional profiles are tenant-specific and cannot carry grants
- G03.02: tenant-specific profiles, revision conflict and revocation
- G03.04: profile reader requires a matching authenticated scope
- Maitreya seed stays tenant scoped and contains five cloned professionals
- confirmation link GET cannot create or modify any data
- private signup rejects unsupported auth provider before accessing DB
- public signup verifies a code once, installs five governed professionals and uses normal login
- mueve todo un día, conserva lo cambiado y repetirlo no mueve dos veces
- el plan se lee como grafo y llega a la ficha de cada uno
- solo viaja el detalle cuando se pregunta por el plan
- un enlace interno identifica la campaña incluso con nombres repetidos
- un nombre ambiguo pide enlace y un nombre único se resuelve
- proponer no cambia nada, guardar actualiza plan y agenda, y deshacer lo devuelve
- N1 modelos de sprint: gratis falla o da JSON inválido y entra DeepSeek; si el gratis agota su tope diario, pasa directo a DeepSeek
- N1 informe: esquema estricto, topes y sin afirmar acciones externas
- N1/N3 ejecución: reunir lee el plan y las dependencias; guardar deja artefacto y un solo recuerdo por sprint y día
- N3 guardar dos veces el mismo recuerdo no lo duplica
- N2 horario: apagado por defecto, filtro por profesional, jornada de hoy, hora pasada y dependencias primero

## Fallos de hoy · 0

## Los 20 más lentos
| Test | ms |
| --- | --- |
| a cada pregunta le llega lo que necesita y nada de otra persona, primera parte | 34556 |
| a cada pregunta le llega lo que necesita y nada de otra persona, cuarta parte | 33732 |
| a cada pregunta le llega lo que necesita y nada de otra persona, tercera parte | 32151 |
| a cada pregunta le llega lo que necesita y nada de otra persona, segunda parte | 31541 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, encargo) | 29258 |
| N10: las 65 recetas corren enteras con datos de ejemplo y modelo simulado | 24911 |
| VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect) | 17210 |
| de 1.480 a 1.650 en dos chats: se pregunta una vez y el sí deja una sola nota con su historia | 15635 |
| preparar una respuesta: pocas lecturas, el mismo contexto y los permisos al día | 15497 |
| el hijo y el fundador entran por el mismo enlace y hablan con LAIA y Gonzo de verdad | 14175 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, hablar) | 13063 |
| registered kernel bridges project audit and notifications, metrics and a bus-to-kernel turn | 12306 |
| Marcos conoce archivos, procedimientos y su historia validada, sin ganar permisos | 12301 |
| LAIA pasa la conversación a Marcos y a Ana de verdad (PGlite, herramientas) | 11996 |
| una llamada con la respuesta adelantada | 11750 |
| si vale lo de antes, lo nuevo deja de contar y el grafo guarda que se contradijeron | 11687 |
| academias: cada empresa sirve sus cinco profesionales gobernados por V2 y el resto sigue en V1 | 10984 |
| un profesional y LAIA usan el GitHub de quien habla; otra empresa no lo ve | 10819 |
| chat.v2.persona: publicación, turno sin herramientas, recibo durable y dos empresas | 9890 |
| lo que ya no cabe llega resumido; en otro chat, lo último con ese profesional; y lo olvidado no vuelve | 9752 |

## Ficheros de test por zona
`(raíz)` 382 · `capacidades` 47 · `transversal` 28 · `examen` 17 · `core-09` 15 · `campaign-2` 13 · `llamadas` 12 · `observacion` 10 · `roadmap` 10 · `contratos` 9 · `core-03` 8 · `kernel` 8 · `campaign-3` 7 · `core-05` 7 · `actions` 5 · `actors` 5 · `code-run` 5 · `core-02` 5 · `core-06` 5 · `conexion` 4 · `core-04` 4 · `gate` 4 · `github` 4 · `core-08` 3 · `core-10` 3 · `core-11` 3 · `authz` 2 · `core-07` 2 · `core-12` 2 · `lecturas` 2 · `arquitectura` 1 · `core-13` 1 · `load` 1 · `workspaces` 1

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
