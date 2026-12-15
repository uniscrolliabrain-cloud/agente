# AG12 — Composición global
Estado NO_INICIADO; 3 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Reconciliar puntos comunes, fijar firmas con propietarios y preservar cambios concurrentes.
- MT02: Materializar conexiones delegadas de Fast/Slow/autoridad/contexto/entregas.
- MT03: Completar composición API, worker, worker cognitivo y web; verificar montaje y barreras.

## Ámbito de escritura candidato
- `apps/server/src/app.ts`
- `apps/server/src/engine/cognition/v2/runtime.ts`
- `apps/server/src/worker-entry.ts`
- `apps/server/src/cognition-worker-entry.ts`
- `apps/web/src/App.tsx`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT02/03/07/11/12; CORE12 CONV01, B33, AGENTS.md; viva-composition-boundary.

## Aceptación y límites
E01–E12 según interfaces. No retirar barrera shared RLS; no modificar Store sin revisión.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.
