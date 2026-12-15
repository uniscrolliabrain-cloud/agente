# AG04 — Slow, JEV y deliberación
Estado R2 provisional, BLOQUEADO hasta MT00; 5 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Recuperar selectivamente 2d8584a8,c9d93889,f9c6df41; comprobar equivalencia y legado.
- MT02: Reconciliar observación, cola, origen y catálogo por rol explícito.
- MT03: Completar consentimiento, clasificación local y reconciliación egress sin reenvío.
- MT04: Conectar cierre de deliberación a presentación/admisión según frontera humana vigente; coordinar AG05/12.
- MT05: Conectar evidencias y proyecciones con AG03/07; probar degradación y revocación.

## Ámbito de escritura candidato
- `apps/server/src/engine/cognition/v2/slow.ts`
- `apps/server/src/engine/cognition/v2/slow-observation.ts`
- `apps/server/src/engine/cognition/v2/jev-egress.ts`
- `apps/server/src/engine/cognition/v2/jev-composition.ts`
- `apps/server/src/engine/cognition/v2/jev-classifier.ts`
- `apps/server/src/engine/cognition/v2/workers.ts`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT02/03/11/12; CORE12 AG06 MT02/03, B33, 992f28b8 y 4830f29b presentes. viva-c10-positive-slice.test.ts.

## Aceptación y límites
E07,E08,E09,E10. No convertir observación en autorización; no cambiar intervención humana sin aprobación.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.

## Revisión R2 vigente (prevalece sobre el alcance anterior)
Preservar catálogo AuthorityGate.slowCatalog y su intersección con capacidades instaladas. Verificar nuevos productores/consumidores pos-Codex antes de recuperar commits CORE12. No remitir automáticamente borradores si frontera humana vigente lo impide. MT01–05 centrados en deltas de deliberación, JEV y presentación útil de requisitos; evitar otro catálogo, otro worker o doble propuesta.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.
## R3 vinculante — entrega integrada
Circuitos documentales: C05,C06,C07,C13. Coaceptar catálogo AG11, origen AG08/02, montaje AG12 y revisión AG05/09. Probar worker y propuesta desde padre sin saltar intervención humana.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT acordar contrato y contraparte, entregar código y conexión, pruebas focales e integrada desde padre, commits y recibo único; convergente integra candidato y ambos dueños verifican SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño, no transferir desarrollo pendiente a AG12/convergente. MT00 fija símbolos, pruebas y límites definitivos.