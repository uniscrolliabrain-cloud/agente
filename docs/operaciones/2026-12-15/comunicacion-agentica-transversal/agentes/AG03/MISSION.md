# AG03 — Memorias, RAG, atención y tarjetas
Estado R2 provisional, BLOQUEADO hasta MT00; 6 MT. Leer [prompt maestra](../../PROMPT-MAESTRA.md), [contratos](../../CONTRATOS.md), [patrimonio](../../PATRIMONIO-RECUPERABLE.md), [aceptación](../../ESCENARIOS-ACEPTACION.md) e investigación íntegra. La base funcional auditada es 0ce7b12e; fijar base vigente al inicio.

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

## Revisión R2 vigente (prevalece sobre el alcance anterior)
No reconstruir inventario profesional ni resumen de recibos en tarjetas. Contrastar fuentes y deduplicar por identidad/revisión/procedencia, conservar semántica y referencias. MT01–06 limitados a brechas reales de cinco memorias, longitudinal, RAG, atención y entrega. Si Codex ya cerró un cambio histórico, marcar equivalente. No ampliar presupuesto para esconder duplicidad.
Leer ../../R2-DOGFOODING.md, ../../MT00.md y ../../MAPA-RONDAS.md. Cada MT entrega equivalencias y evidencia de montaje; no ejecutar trabajo ya resuelto.
## R3 vinculante — entrega integrada
Circuitos documentales: C03,C15. Conectar cada productor de memoria/RAG/tarjetas a ContextServingFacade y AG02; coaceptar snapshot y prompt, dedupe/omisión/revocación.
Leer ../../PROTOCOLO-ENTREGA-INTEGRADA.md y ../../MATRIZ-CIRCUITOS.md. En cada MT acordar contrato y contraparte, entregar código y conexión, pruebas focales e integrada desde padre, commits y recibo único; convergente integra candidato y ambos dueños verifican SHA. No declarar completo sin coaceptación. Si falta dependencia, bloquear circuito y asignar dueño, no transferir desarrollo pendiente a AG12/convergente. MT00 fija símbolos, pruebas y límites definitivos.