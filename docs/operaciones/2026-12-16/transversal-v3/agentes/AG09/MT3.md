# AG09 — MT3: endurecimiento y riesgos
## Implementación existente
- deliveries/index.ts: SqlDeliveryInbox, ensureSchema, renderPendingDeliveries, toNotification.
- tests/transversal/ag09/delivery.test.ts y delivery-store.test.ts.
## Garantías pendientes de certificación
- El SSE existente permite a laia ver avisos de otros destinatarios mediante notificationVisible. Para entregas transversales se debe usar exclusivamente unread(identity, limit) y verificar tenantId y recipientActorId; no aplicar el bypass de supervisor.
- La identidad debe proceder de autorización vigente, nunca del payload ni de Fast. El productor debe obtener una identidad autorizada del destinatario; no fabricar identidades.
- El hook afterCommit emite únicamente al insertar. Si falla el bus después del commit, el buzón continúa siendo fuente durable; no se garantiza reemisión. El polling debe recuperar la entrega incluso sin evento. Evaluar recuperación de eventos con infraestructura existente durante cableado.
- No marcar leído por emisión SSE ni por render Fast. Solo acción explícita autenticada.
- La paginación del puerto congelado es por lotes de pendientes con ACK explícito; no ofrece cursor para recorrer sin marcar. No presentar esa limitación como paginación por cursor.
- La prueba de reinicio crea otra instancia sobre el mismo Store, no certifica reinicio de proceso.
- El texto summary es dato no confiable; conservar effectState como campo independiente, no instrucciones.
## Verificación
NOT_RUN: typecheck, ownership, tests locales y contrato (excepción autorizada por fundador).
TODO: RLS Postgres con rol restringido, integración SSE y prueba E09 real.
No se modifica ningún archivo compartido.
