# AG05 — Kernel, autoridad y aprobaciones
Estado R2 provisional, BLOQUEADO hasta MT00; 5 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Recuperar 1ed475c1,3cb11187,b2423863,5f9ce7b4,8f9d8553 según equivalencia.
- MT02: Reconciliar binding, conexión/generación y principal; contrastar slow-read vs revisión obligatoria.
- MT03: Completar contenido exacto autorizado/redactado de revisión; digest solo insuficiente.
- MT04: Conectar decisión humana desde superficies, lenguaje natural inequívoco y revisión exacta.
- MT05: Revalidar release, dispatch, caducidad, revocación, CAS y carreras.

## Ámbito de escritura candidato
- `apps/server/src/engine/authority/gate.ts`
- `apps/server/src/engine/authority/adapters.ts`
- `apps/server/src/engine/authority/routes.ts`
- `apps/server/src/engine/authority/slow-proposals.ts`
- `apps/server/src/engine/authority/defaults.ts`
- `packages/domain/src/operation-proposal.ts`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT03/09/11/12; CORE12 AG03, B33; tests/kernel/gate.test.ts, trans01-approval-binding.test.ts, viva-c10-positive-slice.test.ts.

## Aceptación y límites
E08,E12. No autoaprobación ni rebajar revisión. Coordinar AG04/06/09/11.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.

## Revisión R2 vigente (prevalece sobre el alcance anterior)
No reabrir contratos C8, identidad, cuenta/generación y aprobación ya certificados sin defecto reproducido. Comparar cambios DOGFOODING en authority/adapters.ts y operations.ts, Google read y binding. MT01 verifica equivalencia de cinco commits históricos; MT02–05 solo brechas demostradas de revisión informada, decisión desde conversación y revalidación. No relajar autoridad para completar E12.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.
## R3 vinculante — entrega integrada
Circuitos documentales: C07,C08,C13. Coaceptar propuesta/revisión con AG04/09 y dispatch con AG06/11; verificar decisión exacta y negativos en kernel/runner del padre.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT acordar contrato y contraparte, entregar código y conexión, pruebas focales e integrada desde padre, commits y recibo único; convergente integra candidato y ambos dueños verifican SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño, no transferir desarrollo pendiente a AG12/convergente. MT00 fija símbolos, pruebas y límites definitivos.