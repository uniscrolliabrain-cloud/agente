# AG02 — Fast y prompts
Estado R2 provisional, BLOQUEADO hasta MT00; 6 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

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

## Revisión R2 vigente (prevalece sobre el alcance anterior)
Preservar runtime.ts de DOGFOODING-02, prepareProfessionalProjection, retainedOrigins y summarizeBusinessTurn. Proyección hasta 20 filas/6000 bytes, resumen previo 2000 bytes, presupuesto global 32000 bytes en corte observado: no convertir cifras en nuevos requisitos. Comprobar omisiones, no repetir recibos en memoria/tarjetas, registrar procedencia de cada segmento sin exponer datos privados. MT01 caracteriza prompt pos-Codex; MT02–06 solo fuentes faltantes, relevancia, instrucciones revisadas y verificación exacta. Usar matriz E03 R2.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.
## R3 vinculante — entrega integrada
Circuitos documentales: C01,C03,C04,C05,C06,C12,C15. Coaceptar cada fuente con su productor; verificar PromptEnvelope y proveedor real del harness, no solo render local. Coordinar montaje con AG12.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT acordar contrato y contraparte, entregar código y conexión, pruebas focales e integrada desde padre, commits y recibo único; convergente integra candidato y ambos dueños verifican SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño, no transferir desarrollo pendiente a AG12/convergente. MT00 fija símbolos, pruebas y límites definitivos.