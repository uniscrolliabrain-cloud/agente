# AG08 — Conversaciones y comunicación humana
Estado R2 provisional, BLOQUEADO hasta MT00; 6 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Reconciliar diario cognitivo y persistencia visible; comprobar revisión CAS.
- MT02: Completar atribución de mensajes y autoría autorizada.
- MT03: Resolver continuidad entre interlocutores y revisiones sin eliminar scopes.
- MT04: Completar concurrencia y participación humana con extensión mínima justificada.
- MT05: Conectar presencia, mensajería y entregas; comprobar middleware identidad.
- MT06: Completar recuperación de hilos y trabajos, revalidación y aislamiento.

## Ámbito de escritura candidato
- `apps/server/src/threads-routes.ts`
- `apps/server/src/engine/cognition/v2/human-turns.ts`
- `apps/server/src/engine/automation-thread.ts`
- `apps/server/src/engine/presence.ts`
- `apps/server/src/engine/handoff/`
- `apps/server/src/middleware/user-header.ts`
- `packages/domain/src/messaging.ts`
- `apps/web/src/api/threads.ts`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT05/06/11; trans02-human-journal, conexion/conversation-storage, concurrency; Universal Conversation harness-contexto-memoria.

## Aceptación y límites
E01,E02,E04,E06,E09,E10. Asignación no grant ni interlocutor por sí sola. No segundo chat.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.

## Revisión R2 vigente (prevalece sobre el alcance anterior)
Preservar retainedOrigins de recentCompleted y revalidación de origen en runtime. MT01 comprobar diario e historial visible actuales; MT02–06 completar autoría, continuidad, humanos y concurrencia sin borrar aislamiento persona_id/persona_digest ni transmitir datos privados. El recibo empresarial previo ya tiene productor; consumirlo sin copiarlo indiscriminadamente al hilo o generar un nuevo origen.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.