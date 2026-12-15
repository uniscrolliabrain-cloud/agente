# AG02 — Fast y prompts
Estado NO_INICIADO; 6 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Contrastar ensamblado V1/V2 y C16, preservar fast path.
- MT02: Completar instrucciones generales y profesionales mediante publicación revisada.
- MT03: Conectar identidad humana y contexto situacional autorizado con AG01/10.
- MT04: Integrar contribuciones pertinentes de AG03 y pasado AG08.
- MT05: Reconciliar presupuestos reales en bytes/tokens, omisiones críticas y degradación explícita.
- MT06: Verificar envelope exacto enviado al proveedor, digest, referencias y pruebas focales.

## Ámbito de escritura candidato
- `apps/server/src/engine/cognition/v2/prompts.ts`
- `apps/server/src/engine/cognition/v2/professional-prompt.ts`
- `apps/server/src/engine/cognition/v2/provider.ts`
- `apps/server/src/engine/context/assembly.ts`
- `apps/server/src/engine/context/budget.ts`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT01/02/04/11; MASTER cognitivo y anexos; cognition-v2-prompt-runtime.test.ts, trans02-human-journal.test.ts. runtime.ts pertenece a AG12.

## Aceptación y límites
E03,E04,E05,E07,E11. Sin tools de efecto en Fast ni copia indiscriminada de Markdown.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.
