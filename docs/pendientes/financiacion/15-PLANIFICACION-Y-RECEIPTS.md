# Planificación durable, incremental y de bajo coste
Extensión de 05/09. Especificación ilustrativa; no script ni schedule instalado. El mantenimiento de AgentService ya se ejecuta por intervalos y SOPs tienen triggers declarativos: no añadir daemon independiente. Hacer revisión de ruta C5/publicación antes de implementar.
 
## Modelo temporal
Persistir occurrenceKey = digest(tenantId, sourceId, sourceRevision, scheduleVersion, slotStartUtc, purpose). Un slot tiene scheduledAt, dueAt, deadline soft, cutoff, admittedTaskId, status. Horario del digest en Atlantic/Canary (con DST). Novedades urgentes pueden producir slot aparte, dedupe por entityRevision y destinatario. Tick selecciona dueAt <= now en orden estable cursor (dueAt,id), límite por empresa y circuito de presupuesto. Transacción de admisión por C5; si dos ticks compiten, unique/CAS de occurrence y gate idempotency evita doble tarea. No claim costoso antes de kernel. Desactivar trigger/rol/rule cancela pendientes, revalidar en dispatch. 
- El cron histórico sólo comprueba minuto UTC, por eso no basta para cubrir caída. En reinicio, enumerar due slots pendientes o compactar ventanas perdidas a un único catch-up por fuente con watermark previo y rango explícito; no lanzar todos los slots omitidos.
- En ventana parcial, conservar nextCursor y run checkpoints por página. Cuando llega al final de paginación con receipts válidos, avanzar lastCompleteAt/watermark. Conflicto de versión o cursor expirado → reiniciar en ventana solapada, dedupe. 
- ETag/Last-Modified cuando servidor lo permite: 304 registra observación/cobertura correcta sólo para mismo scope/query y revisión, sin procesamiento nuevo. ETag no prueba que una URL distinta esté igual. Para listados con cambios de orden, ventana de solape y reconcile periódico. No cerrar calls desaparecidas sin publicación oficial o confirmación.
 
## Horario de referencia — configuración candidata
| Ventana local | Tarea | Frecuencia |
|---|---|---|
| 00–06 | ingesta por lotes de fuentes con menor prioridad, backfill limitado | diario/rotatorio |
| 06–07:45 | revalidación críticas, cierres cercanos y pendientes | diario |
| 08:00 | brief de Juan (fuentes no completas explícitas) | diario |
| Cada 4 h | APIs P0 y FSTP según reglas y presupuesto | escalonado |
| 18:00 | opcional delta material interno | diario solo si cambio |
| Sábado | descubrimiento de autoridades/datasets y reporte cobertura | semanal |
| Inicio de mes | revisión presupuestos/licencia/salud, fuentes legales y calendario | mensual |
 
La hora exacta puede configurarla el propietario; no asumir que todo portal publica diario. Separar caché de fuente y evaluación por perfil: leer una vez un recurso público autorizado, evaluar localmente por tenant. No compartir proyecciones privadas entre empresas. Si el mismo host tiene 12 colecciones, gestionar cuota host además de cuota collection. Prioridad A (P0) con reserva, B (UE) con slots distribuidos, C (resto) round robin. Evitar sincronizar a minuto 00 todos los proveedores. Un error no frena Juan ni API.
 
## Escenario de volumen (estimación, no medición)
Para 250 fuentes autorizadas, una consulta de lista diaria por fuente: 250 llamadas. Si las 10 P0 se consultan 6 veces al día, +50; si un 10% de las listas generan 2 detalles relevantes, +60; total ilustrativo 360 solicitudes/día. Paginación y correcciones pueden elevarlo, por ello medir p50/p95 y aplicar cap diario de 1.000 inicialmente. No asumir 250 fuentes tendrán una sola página. Si se agota, reservar P0, diferir las demás y marcar coverage parcial. Usar cálculo real de límites/rate policy. Embeddings y OCR de shortlist sólo cuando versión cambie; presupuesto de modelos independiente, no gastar por cada página.
 
## Receipt propuesto (usar contratos existentes, no inventar resultado confirmado)
Campos mínimos de observación: tenantScope, operationId/receiptId, sourceId, approvedRevision, parserVersion, slot, beforeCursor, afterCursor, request IDs, observedCount, persistedUnique, materialRevisions, unchanged, pendingEvidence, outcome, partialReason, bytes, providerCalls, elapsed, nextDueAt, observedAt. Correlation IDs enlazan gate/task/attempt/snapshots y report. Resultado confirmado sólo al persistir y leer recibo, no por HTTP. Distinguir blocked (legal/permisos), retryable error (red/rate), invalid parser, partial, complete/unchanged y reconciled.
 
## Auditoría diaria
Emitir un run agregado con referencias a todos los recibos de fuentes, expectedDue y excludedReason. Digest inmutable por date+revision; observaciones nuevas después de 08:00 son nueva revisión de informe o delta, no editar lo ocurrido. Mostrar disponibilidad y antigüedad de evidencia. Verificar por prueba de crash después de recibir pero antes de persistir, y después de persistir antes del ACK. 
