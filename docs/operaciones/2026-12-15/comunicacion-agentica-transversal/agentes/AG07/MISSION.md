# AG07 — Bus, resultados y entregas
Estado R2 provisional, BLOQUEADO hasta MT00; 5 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Recuperar 28d39964 y 1d4fc312; contrastar ACK y persistencia.
- MT02: Reconciliar eventos, secuencias, dedupe y recibos.
- MT03: Completar proyecciones y notificaciones con causalidad.
- MT04: Conectar replay y entrega a AG08/09 sin broadcast de datos privados.
- MT05: Probar desconexión, reinicio, outcome unknown y duplicados sin repetir efecto.

## Ámbito de escritura candidato
- `apps/server/src/engine/events/`
- `apps/server/src/events-routes.ts`
- `apps/server/src/notifications-stream.ts`
- `apps/server/src/kernel/subscribers/`
- `apps/server/src/engine/cognition/v2/business-receipts.ts`
- `apps/server/src/engine/cognition/v2/kernel-receipts.ts`
- `apps/server/src/engine/service.ts`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT06/09/11/12; CORE12 AG04; trans01-replay-durable, events-sse, core-03/maintenance-cursor, viva-composition-boundary.

## Aceptación y límites
E09,E10,E12. service.ts coordinar AG06; distinguir ACK de efecto y de recepción.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.

## Revisión R2 vigente (prevalece sobre el alcance anterior)
Reutilizar BusinessReceiptReader, summarizeBusinessTurn, turn-evidence y humanOrigin existentes. MT01 verifica equivalencia CORE12 y DOGFOODING; MT02–05 cierran publicación/replay/entrega asíncrona que falten, con identidad estable por evento y recibo. No doble entrega por coexistencia de proyección cognitiva, bus, notificación e historial. Un ACK no acredita recepción del navegador ni efecto externo.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.
## R3 vinculante — entrega integrada
Circuitos documentales: C09,C10. Coaceptar recibo con AG06 y entrega visible/replay con AG08/09; verificar candidato sin doble entrega ni falso efecto.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT acordar contrato y contraparte, entregar código y conexión, pruebas focales e integrada desde padre, commits y recibo único; convergente integra candidato y ambos dueños verifican SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño, no transferir desarrollo pendiente a AG12/convergente. MT00 fija símbolos, pruebas y límites definitivos.