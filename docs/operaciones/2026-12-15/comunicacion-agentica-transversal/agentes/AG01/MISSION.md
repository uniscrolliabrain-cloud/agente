# AG01 — Identidades y organización
Estado R2 provisional, BLOQUEADO hasta MT00; 5 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Reconciliar identidad humana y digital, resolver homónimos mediante ID estable.
- MT02: Completar compilación/publicación/activación de componentes revisados, no grants.
- MT03: Conectar perfiles humanos y organización mixta con autorización.
- MT04: Completar resolución de interlocutor y skin; distinguir handoff laboral.
- MT05: Entregar perfil, conocimiento y representaciones vigentes al consumidor.

## Ámbito de escritura candidato
- `packages/domain/src/actor.ts`
- `packages/domain/src/actors/`
- `apps/server/src/engine/actors/`
- `apps/server/src/engine/agents/personas/`
- `scripts/actors/`
- `scripts/pmv-agentes.ts`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT01/02/05; ACTORS MASTER, FRACTAL, AGNTES ledger; compiler, actor-knowledge, conversation-profile, organization-instances. Coordinar professional-assignments con AG11.

## Aceptación y límites
E01,E02,E03,E04,E06. No runtime por persona ni activación automática.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.

## Revisión R2 vigente (prevalece sobre el alcance anterior)
Reutilizar professional-inventory, compileProfessionalAssignments y prepareProfessionalProjection de DOGFOODING-02; no reconstruir asignaciones ni inventario. Verificar posición/rol durable y canDisclose. MT01 comprueba equivalencia pos-Codex; MT02–05 limitados a identidad, publicación profesional, resolución humana/digital, relaciones y perfil que sigan pendientes. El productor de proyección permanece bajo contrato compartido AG11/12; no duplicarlo.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.