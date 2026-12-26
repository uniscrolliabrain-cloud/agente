# MT03 — EventBus, causalidad, consumidores y replay
Fecha: 2026-12-13. Snapshot main: 0fe95df65b606e43ad23ca0852f32f7ce06946cd. Continuación de [MT02](04-TRAZADO-NUCLEO-MT02.md). Lectura estática de recorridos concretos, no certificación ni pruebas nuevas.

## Recorridos
| Productor | Consumidor | Contrato |
|---|---|---|
| createApp (195–266) | EventBus(tdb, cognitionV2?.sink) | V2 opt-in por tenants completos o de personas; los demás usan journal principal. |
| EventBus.emit | schemas → causal envelope → sink | Valida tipo, payload, identidad causal y tenant; copia JSON, límite 1 MiB. |
| StoreSink.write | nextSequence → insertIfAbsent | Secuencia por tenant y append en misma transacción; no actualiza hechos existentes. |
| DurableEventSink.write | StoreSink + cognition_v2_events | Doble append atómico sobre Store compartido; secuencias propias de cada journal. |
| EventBus.emit | afterCommit → globalSubscribers.publish | Entrega local tras commit; resultado persisted/pendingCommit/commitOutcome/delivered. |
| StoreQuery.pageTenant | replayTenant | Cursor basado en seq, filtros SQL antes de límite, página máxima 200. |
| DurableProjector | cursor → journal → apply → inbox → cursor | Fencing, digest, transacción por evento, sin I/O externo. |
| CognitiveProjector | CognitiveProjectionStore | Propuestas, resultados terminales de Slow, revocaciones, aristas de evidencia. |
| KernelReceiptProjector | projectKernelAuditEvent y projectKernelNotificationEvent | Recibos del kernel para tenants V2 con cursor durable. |
| index.ts | metrics/audit/notifications live | Lista inicial construida a partir de tenantId y comparada con owner. |
| AgentService.registerKernelListeners | seis consumidores kernel | SubscribeAll; audit/notificaciones live excluyen tenants V2. |

## Descubrimientos
- **D023 — orden de commit.** StoreSink asigna secuencia monotónica por empresa con contador bloqueado hasta commit; replayTenant usa seq, no reloj ni ULID como posición. No implica retención ilimitada ni que todos los lectores usen ese cursor.
- **D024 — doble journal atómico.** DurableEventSink comprueba Store compartido, serializa por tenant, escribe journal principal y V2 en una transacción. Repetir ID exige igualdad de digest entre candidato y ambos registros. Evento fuera de tenants V2 solo va al principal. No equiparar numéricamente las dos secuencias.
- **D025 — causalidad gobernada.** Perfil causal exige tenant y correlationId explícitos, actor de contexto o principal de servicio autenticado, raíz explícita o antecedente existente del mismo owner/tenant/correlación y perfil. Persona no es actor. El perfil causal es opcional en emit; no asumir que todos los productores lo usan.
- **D026 — proyección recuperable.** DurableProjector comprueba fence/lease, watermark, continuidad de secuencia, digest del recibo anterior y del inbox. Proyección local, recibo y cursor comparten transacción. No promete exactly-once de efectos externos.
- **D027 — deduplicación durable acotada.** reserveDedupe usa fila LRU con versión escalar CAS y TTL configurable (60s por defecto, 64 entradas por defecto). Solo con dedupeKey explícita. Reserva y append comparten transacción; no sustituye idempotencia permanente de efectos.
- **D028 — entrega no equivale a ACK.** globalSubscribers es registro en memoria del proceso, entrega clones y captura errores asíncronos sin revertir journal. delivered cuenta despacho, no confirmación durable. API y workers separados no comparten este registro. Trazar consumidores de efectos antes de depender de él.
- **D029 — diferencia de owner/tenant en consumidores generales.** index.ts 203–211 obtiene tenantId de memberships y lo pasa a startMetricsConsumer/startAuditConsumer/startNotificationsConsumer. Los tres filtran por event.owner, no tenantId. Si no coinciden, ese consumidor no recibe/proyecta el evento correspondiente; además es local al proceso. Confirmar configuración real y consumidores alternativos; no inferir ausencia global de métricas o auditoría.
- **D030 — separación de observación y auditoría.** projectBusAuditObservation conserva ID del journal y evidencia journal-observation, no inventa hash. No equivale al StoreAuditStore encadenado. KernelReceiptProjector cubre consumidores específicos del kernel, no necesariamente todas las observaciones generales.
- **D031 — tres semánticas de lectura.** recent usa emittedAt/ULID para consulta por owner; replayEvents es histórico acotado (199 + lookahead); replayTenant usa secuencia. Cursor de página no equivale a inbox durable. Si no hay SQL, replayTenant filtrado falla explícitamente. Rastrear rutas SSE y retención antes de afirmar continuidad UI.
- **D032 — bloqueo ante dead-letter.** DurableProjector reintenta y al quinto fallo marca dead_letter; no avanza por encima. Evita presentar estado obsoleto tras una revocación fallida. Rastrear herramienta de reconciliación y exposición en Observación; no asumir que existe recuperación automática.
- **D033 — conocimiento con procedencia.** CognitiveProjector impide que propuesta se declare verified_fact o runtimeOutcome; resultados Slow proceden de recibos. CognitiveProjectionStore fija revisiones, verifica ciclos de dependencias existentes y genera aristas derived_from con digest de evento/secuencia. Revocación transitiva con tombstones impide resurrección por replay. No es un motor universal de propagación.
- **D034 — fronteras de error.** EventBus devuelve EmitResult negativo en muchos errores en vez de lanzar; transacción externa puede devolver pendingCommit y hook modificar resultado después. Dedupe fallido dentro de transacción compartida propaga error. Auditar productores críticos que verifican o ignoran el resultado; no convertir todos los errores de emisión en éxitos de negocio.

## Próximo trazado
Seguir AuthorityGate, OperationExecutor, CapabilityRunner y ActionService desde propuesta hasta recibo, incluyendo qué productores emiten eventos y con qué garantías. Luego Fast/Slow/JEV y lectores de contexto. Prioridad preliminar: D029 y D034 merecen seguimiento para dogfooding observable; D023–D026 son propiedades favorables del diseño, no certificación de despliegue.

## Fuentes exactas
- [app.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/app.ts)
- [index.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/index.ts)
- [engine/service.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/service.ts)
- [engine/events/bus.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/events/bus.ts)
- [engine/events/sinks/store.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/events/sinks/store.ts)
- [engine/events/replay.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/events/replay.ts)
- [engine/events/subscriber.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/events/subscriber.ts)
- [engine/events/consumers/metrics.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/events/consumers/metrics.ts)
- [engine/events/consumers/audit.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/events/consumers/audit.ts)
- [engine/events/consumers/notifications.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/events/consumers/notifications.ts)
- [engine/cognition/v2/storage.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/cognition/v2/storage.ts)
- [engine/cognition/v2/projector.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/cognition/v2/projector.ts)
- [engine/cognition/v2/kernel-receipts.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/0fe95df65b606e43ad23ca0852f32f7ce06946cd/apps/server/src/engine/cognition/v2/kernel-receipts.ts)
