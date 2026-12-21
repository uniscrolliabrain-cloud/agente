# MT02 — Identidad profesional: corte de disciplina computacional

Base de campaña eafa2faa8874eb2b7a9539243f6545797ceec24e. Inspección adicional de main 03701788fc11a96c94d9680ebf2d8fddc5fdff23 no implica integración.

## Circuito vivo
- app.ts: carga inicial, middleware agent-personas, refresh individual después de activar.
- kernel/personas-bootstrap.ts: snapshot completo bajo advisory lock, cola por tenant, fail closed.
- cognition/v2/runtime.ts: perfil, contexto profesional, verificación Slow, RAG, comprobaciones de vigencia.
- personas/actor-knowledge.ts: una sentencia MVCC con cinco joins; validación de publicación, plan, instancia, head y recibo.
- personas/screen-reader.ts: dos lecturas completas para detectar cambio durante proyección.
- transversal: usa el reconciliador existente.

## Restricciones verificadas
tests/viva-persona-reconciliation.test.ts exige descubrir cambios externos sin eventos y una lectura nueva para solicitudes en cola. No sustituir por TTL, single-flight ni invalidación exclusivamente local. tests/fast-stream-latency.test.ts limita reconciliaciones a menos de 40 para 120 deltas; no es una medición de SQL real.

## Primer cambio
Eliminar digest de fila completa sin consumidor y reutilizar canonicalización de persona y activación dentro de la misma lectura. No cambiar SQL, autoridad, formato de recibo, RAG ni semántica de revocación.

## Pendiente
Medir SQL por operación con Store real; identificar contrato de revisión durable compatible con todos los escritores y campañas de persistencia antes de sustituir reconciliación completa. No afirmar reducción de consultas en este corte. Ejecutar pruebas de reconciliación, contexto profesional, Fast y transversal. Sin pruebas ejecutadas en este corte.
