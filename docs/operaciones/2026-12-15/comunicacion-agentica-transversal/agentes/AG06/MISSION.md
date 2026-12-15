# AG06 — Runtime y SOP
Estado R2 provisional, BLOQUEADO hasta MT00; 4 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Reconciliar OperationExecutor, CapabilityRunner y procedimientos publicados.
- MT02: Completar conexiones operación/SOP/tarea sin abrir enum o allowlist indiscriminadamente.
- MT03: Reconciliar checkpoints, ejecución diferida, pasos aprobados y recuperación.
- MT04: Entregar resultados estructurados con humanOrigin, receipts y estados exactos a AG07.

## Ámbito de escritura candidato
- `apps/server/src/engine/authority/operations.ts`
- `apps/server/src/engine/execution/capability-runner.ts`
- `apps/server/src/engine/execution/sop-fence.ts`
- `apps/server/src/engine/sop-executor.ts`
- `apps/server/src/engine/execution/pattern-compiler.ts`
- `apps/server/src/engine/execution/pattern-publication.ts`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT03/08/09/12; docs/operaciones/08-TRAZADO-NUCLEO-MT06.md; CORE12 AG07/08; viva-sop-fence, viva-composition-boundary.

## Aceptación y límites
E07,E08,E09,E10,E12. service.ts AG07. No ampliar Pattern Factory fuera de necesidad.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.

## Revisión R2 vigente (prevalece sobre el alcance anterior)
Preservar ejecutores C8, installCapabilityBatch, contratos y adaptadores de DOGFOODING, manifest/digests y claims. MT01 contrasta operaciones y SOP vigentes contra SHA pos-Codex; MT02–04 completan solo composición, ejecución diferida y retorno causal que falten. No reimplementar paquetes ni lógica de hijos. Reutilizar summarizeBusinessTurn para evidencias descriptivas; no convertir accepted_unconfirmed en confirmado.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.
## R3 vinculante — entrega integrada
Circuitos documentales: C08,C09. Coaceptar decisión con AG05/11 y resultado causal con AG07; prueba del runner del padre, no solo ejecutor aislado. Alinear cierre de 4 MT con ronda límite.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT acordar contrato y contraparte, entregar código y conexión, pruebas focales e integrada desde padre, commits y recibo único; convergente integra candidato y ambos dueños verifican SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño, no transferir desarrollo pendiente a AG12/convergente. MT00 fija símbolos, pruebas y límites definitivos.