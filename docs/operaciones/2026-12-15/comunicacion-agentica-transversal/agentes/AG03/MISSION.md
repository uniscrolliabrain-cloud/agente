# AG03 — Memorias, RAG, atención y tarjetas
Estado NO_INICIADO; 6 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

## Macroturnos
- MT01: Reconciliar productores de cinco memorias y consumidores.
- MT02: Recuperar ec8fb79a y patrimonio TRANS05 longitudinal; probar procedencia y revocación.
- MT03: Conectar preparación RAG y referencias profesionales exactas fuera de camino crítico cuando corresponda.
- MT04: Reconciliar ranking, grafo, feedback y presupuestos con AG02.
- MT05: Completar ciclo de tarjetas, reservas, ACK y recuperación sin inventar recepción browser.
- MT06: Integrar ContextServingFacade y fuentes; verificar aislamiento, vigencia y omisiones.

## Ámbito de escritura candidato
- `apps/server/src/engine/cognition/v2/context.ts`
- `apps/server/src/engine/cognition/v2/memory.ts`
- `apps/server/src/engine/cognition/v2/attention.ts`
- `apps/server/src/engine/cognition/v2/rag.ts`
- `apps/server/src/engine/cognition/v2/longitudinal/`
- `apps/server/src/engine/cognition/v2/receipt-memory.ts`
- `apps/server/src/engine/cognition/v2/delivery-recovery.ts`
- `apps/server/src/engine/feedback/`
Verificar paths reales antes de editar. Ownership compartido según CONTRATOS.md prevalece. Si falta firma, entregar parche candidato al propietario.

## Fuentes obligatorias
MT02/04/12; SEAMS S01; CORE09, TRANS05; ec8fb79a. Pruebas cognition-v2-delivery-recovery, cognition-v2-rag, core-09/five-memory.

## Aceptación y límites
E03,E04,E05,E07,E10. Sin nuevo store ni nueva clase de memoria por defecto.
Cada MT debe producir código mínimo verificable o evidencia de equivalencia/bloqueo, regresiones y recibo con SHA, pruebas reales, pendientes, coordinación y siguiente paso. No declarar PASS sin ejecución. Sin merge/deploy ni efecto externo no autorizado.
