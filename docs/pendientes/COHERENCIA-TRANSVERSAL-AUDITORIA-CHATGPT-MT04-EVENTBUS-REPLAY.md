# MT04 — Event Bus, consumers, replay y recuperación
## Auditoría transversal ChatGPT · macroturno 04

- Repositorio: `uniscrolliabrain-cloud/agente`
- Rama: `audit/chatgpt-coherencia-transversal-mt04-eventbus-replay`
- Base: MT03 runtime/receipts
- Fecha: 2026-12-28
- Tipo: inspección estática de Event Bus, sink, subscriber registry y almacenamiento Cognition V2.
- Cambios funcionales, configuración y producción: ninguno.
- Tests y replay real: **NO ejecutados**.

## 1. Diagnóstico ejecutivo

El Event Bus actual es una infraestructura persistente de eventos empresariales con schemas, causal envelope, scope tenant, dedupe explícito, publication keys y sink append-only. El almacenamiento puede asignar secuencia en el mismo append/transacción. El Bus diferencia persistencia durable de entrega live: el evento puede estar comprometido aunque un subscriber falle. Esta separación es correcta, pero significa que el live subscriber registry no es una cola durable, no confirma procesamiento y no garantiza que consumidores reiniciados reciban lo perdido.

Cognition V2 declara al Event Bus como fuente y añade estructuras durables de secuencia, eventos, cursors, inbox, leases/fences, slow jobs y proyecciones. Existe una dirección arquitectónica de replay y proyección durable, pero no se certifica aquí que cada evento tenga consumidor montado, que cada cursor avance después de una proyección atómica, o que todos los consumers tengan retry/DLQ/reconciliación completa.

## 2. Evidencias directas

### E01 — EventBus exige contratos y tenant coherente
Archivo: `apps/server/src/engine/events/bus.ts` (blob SHA `a380ae2cf60c2b83cf1e567978e1b4ea73d9f6fd`)

- Valida tipo, source, causal link y payload con schemas.
- `publicationKey` exige clave válida, tenant explícito, no combinar dedupeKey ni notify, y transacción compartida con sink.
- Rechaza tenant de emisión que contradiga el request scope.
- Actor causal se distingue humano/servicio y el código documenta que actorId aportado no autentica por sí mismo; el perfil causal usa contexto autorizado o principal de servicio.
- Distingue dedupe TTL de ruido frente a publicación factual: sin dedupeKey, los hechos no se descartan por una clave general owner/type/source.
- EmitResult distingue persistido, entregado, duplicado y commit outcome desconocido.

**Valoración:** contratos útiles contra atribución falsa, mezcla de tenant y pérdida de eventos factuales por dedupe indiscriminado. Confirmar que los producers privilegiados usan el perfil causal/publicationKey y no el modo legacy permisivo.

### E02 — StoreSink append-only y secuencia transaccional
Archivo: `apps/server/src/engine/events/sinks/store.ts` (blob SHA `3bf4b0b6338e769a55623ead8b6b5caa38a20550`)

- Sink usa insertIfAbsent; no put/remove para el event log.
- Si Store no ofrece nextSequence, escribe sin posición y declara que replay es scan histórico, no cursor.
- Con secuencia, obtiene contador por tenant y escribe evento en misma transacción; si no hay transacción de llamador abre una.
- No promete orden/cursor en adaptadores que no garantizan secuencia.

**Valoración:** el modo degradado está explícito, no falsea garantía. Debe impedirse que una composición productiva que necesita replay/cursor arranque con un store legacy sin secuencia.

### E03 — Subscriber registry live es best-effort, no durable ack
Archivo: `apps/server/src/engine/events/subscriber.ts` (blob SHA `6f33f10a0f61d8cad7020a3e94dbd12e0fd137a6`)

- Suscripciones por owner, owner+tenant, tenant y global.
- Publicación tras persistencia; errores sync/async se registran pero no revierten el evento.
- `bufferSize` se documenta como hint legacy; registry no bufferiza ni acknowledgea.
- Un subscriber puede recibir el evento live, pero no hay cursor durable ni ack en este registry.

**Hallazgo clave:** no confundir “delivered: 1” con consumer processed, projection committed, graph updated o cognition complete. Para garantizar recuperación debe existir consumidor durable que escanee/replay desde journal y mantenga inbox/cursor.

### E04 — Cognition V2 añade almacenamiento durable para replay/proyecciones
Archivo: `apps/server/src/engine/cognition/v2/storage.ts` (blob SHA `1d41ae58389950c57812040862e23a20918bee33`)

Se ven contratos/DDL para:
- event sequence y event journal por tenant;
- cursors por tenant+consumer con sequence, fence, lease owner y lease_until;
- inbox por tenant+consumer+eventId con attempts, status, digest y next_at;
- objetos/versiones y edges con source_event_id/sequence/digest;
- slow jobs durables con fence, attempts, lease, next_at, output y classification;
- unique input event en chat runs para evitar duplicar observación;
- tablas de egress receipts y quotas.

`prepareCognitionStorage` exige RLS verificado en recordsRls; si MULTI_TENANT_SHARED=true sin ese perfil, falla en vez de instalar DDL inseguro. Composición conserva responsabilidad por autorización y scope de workers.

**Valoración:** buen sustrato durable. DDL no demuestra consumidor, transacción de proyección, retención, mantenimiento, replay de cada tipo ni despliegue de migraciones.

### E05 — Slow cognitivo usa evidencia tenant-bound y job durable
Archivo: `apps/server/src/engine/cognition/v2/slow.ts` (blob SHA `88911eb0e7943e83692e4630619b389cec711a00`)

- Job input estricto con identity, prompt, origin opcional y evidence.
- Evidencia debe pertenecer al mismo tenant que la identidad.
- Origin enlaza threadId, runId e inputEventId.
- Slow produce deliberación/propuestas, no es autoridad final.
- Usa InferenceLane, context digest, output schema y propuestas operativas tipadas.

**Pendiente:** demostrar end-to-end admission event → unique input event → durable job → inference → output digest → review/operation proposal → cursor/inbox completion; crash/retry no debe generar propuesta duplicada ni perder origen.

### E06 — InferenceLane controla cuota, slots, timeout y uncertainty
Archivo: `apps/server/src/engine/cognition/v2/inference.ts` (blob SHA `aa341ac92d7a519a46d33d6cb34de4dbd4058135`)

- Admisión de capacidad y daily limit por tenant/profile con locks transaccionales.
- Slots con expiración; limpia slots expirados.
- Timeout aborta; si ya se dispatchó y queda abortado, clasifica incertidumbre y conserva el slot hasta que termine realmente la promesa.
- No hace cross-profile fallback; circuit breaker y límites explícitos.

**Riesgo a validar:** provider que no coopera con abort puede dejar recurso/cupo retenido; el comportamiento de finally/freeSlot y el cierre del proceso necesitan pruebas de saturación, timeout y reinicio.

## 3. Hallazgos

| ID | Hallazgo | Estado | Cierre |
|---|---|---|---|
| MT04-F01 | Event journal append-only y tenant-scoped | Confirmado en código | Test de transacción/rollback, secuencia y conflicto en Postgres |
| MT04-F02 | Live subscriber no tiene buffer ni durable ack | Confirmado en código | Consumers productivos deben usar cursor/inbox/replay |
| MT04-F03 | Emit persisted y delivered son garantías diferentes | Confirmado en contrato | UI/telemetría debe exponer durable publication vs consumer completion |
| MT04-F04 | PublicationKey exige transacción/sink compartido | Confirmado en código | Inventariar todos los productores de transiciones de negocio |
| MT04-F05 | Causal actor/tenant envelope existe | Confirmado en código | Buscar producers legacy y emisiones sin actor/correlation/source receipt |
| MT04-F06 | Dedupe TTL puede filtrar ruido; hechos sin key no se deduplican | Confirmado en código | Probar expiración, LRU, replay, key reuse y productores con semantics equivocadas |
| MT04-F07 | Cognition V2 tiene tablas cursor/inbox/fence y proyección | Confirmado como esquema | No prueba consumers montados, migración efectiva ni recovery completo |
| MT04-F08 | Slow origin/evidence está tenant-bound | Confirmado en contrato | Verificar source receipt, origin freshness y duplicate input handling |
| MT04-F09 | Inference timeout puede dejar trabajo externo en incertidumbre | Confirmado en código | Tests de provider no cooperativo, cancelación, restart y slots stale |
| MT04-F10 | Retención/purga y event sequence deben coordinar cursor | Pendiente | Verificar purge minimum sequence, cursor gaps, dead consumers y replay limit |

## 4. Invariantes de integración

1. Evento factual durable se escribe una vez con ID/publication key estable y causal link correcto.
2. Dedupe de ruido no puede borrar actualizaciones factual distintas ni convertir reintento en hecho nuevo.
3. Persistencia del evento no significa que consumer lo procesó; la UX nunca afirma “memoria actualizada” por delivered.
4. Consumer confirma inbox/cursor solo cuando proyección y resultado son durablemente coherentes.
5. Crash después de proyección y antes de cursor no duplica efectos; crash antes de proyección no pierde el evento.
6. Replay conserva tenant, actor, source, correlation, causation, eventId y digest; no usa evento replay como nuevo root.
7. Cursor/fence/lease evita que worker viejo finalice o avance después del takeover.
8. Purge no elimina eventos necesarios para consumers retrasados, auditoría o reconstrucción.
9. Proyección Cognition/Graph/RAG registra sourceEventId/sequence/digest y mantiene revisión/epistemic status.
10. Error de subscriber live activa recovery durable; no se oculta porque el EventBus ya devolvió persisted.
11. Inference output, card proposal, memory fact y operation proposal son tipos distintos; Slow no publica hechos/acciones como ejecutados.
12. RLS, tenant scope y actor context se mantienen en query, replay, inbox, projection y maintenance.

## 5. Próximo trabajo

- MT05: fichas y conocimiento empresarial. Seguir publicación/compiler → fuentes → revisions → graph/records → RAG/Views y verificar tenant/provenance.
- En paralelo, antes del cierre final, hacer inventario de cada SystemEventType con producer, schema, consumer, durable ack, replay, projection, owner y tests.
- Ejecutar test suites EventBus, event schema, stress, SSE, cognition projection, cursor/inbox, tenant RLS y crash recovery.
- No añadir otro Event Bus ni otro outbox: reparar consumers y composición sobre el journal nativo.

## 6. Fuentes revisadas

- `apps/server/src/engine/events/bus.ts`
- `apps/server/src/engine/events/subscriber.ts`
- `apps/server/src/engine/events/sinks/store.ts`
- `apps/server/src/engine/events/index.ts`
- `apps/server/src/engine/cognition/v2/storage.ts`
- `apps/server/src/engine/cognition/v2/slow.ts`
- `apps/server/src/engine/cognition/v2/inference.ts`
- `tests/event-bus-stress.test.ts`
- `docs/mapa/codigo/pruebas.md`

## 7. Limitaciones

Inspección estática con GitHub fetch/search. No tests, migraciones, PostgreSQL, múltiples workers, provider ni replay real. El test de stress existente promete 500 emisiones sin pérdida, pero no se ejecutó ni cubre durable consumer processing. Auditoría parcial y no certificación productiva.
