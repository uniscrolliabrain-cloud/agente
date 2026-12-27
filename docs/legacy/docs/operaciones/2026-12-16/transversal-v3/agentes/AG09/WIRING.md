# AG09 — Cableado
Base de campaña: main 410be41a. No aplicar durante el carril.
1. engine/cognition/v2/storage.ts: en instalación de esquemas importar ensureSchema desde ../../transversal/deliveries/index.ts. Ejecutar mediante rol de migración, no rol de aplicación.
2. engine/cognition/v2/rls.ts: registrar y verificar transversal_ag09_deliveries con política específica tenant + recipient. NO introducirla en el bucle de políticas solo-tenant; reemplazaría la garantía de destinatario. Verificar rol restringido, FORCE RLS, ausencia de BYPASSRLS y políticas inesperadas.
3. engine/events/schemas.ts: payloadSchemas (línea 38), y engine/events/types.ts: registrar transversal.delivery.created con deliveryId, recipientActorId, tenantId. Adaptar TransversalEventSink al bus existente, sin incluir summary.
4. engine/transversal/index.ts: construir SqlDeliveryInbox(db, clock, events); inyectar en deliveries. Reutilizar identidad vigente resuelta por backend; nunca construir identidad desde payload. El productor autorizado de AG08 debe resolver el destinatario antes de record.
5. apps/server/src/notifications-stream.ts: notificationsStreamRoutes, tick, antes de paginar avisos legacy. Inyectar inbox y resolver identidad vigente desde principal autenticado. Activar solo si bandera maestra y tenant permitidos. Leer unread(identity, 500); aplicar filtro estricto tenant/recipient, sin bypass laia. Transformar con toNotification y emitir SSE notification con id estable. No marcar leído por emisión. Implementar ACK autenticado explícito.
6. engine/cognition/v2/runtime.ts: antes de componer Fast, leer pendientes del actor autorizado y renderPendingDeliveries como segmento de datos no confiables, con presupuesto y sin alterar effectState. No marcar leído por render.
7. Si falla el bus, la entrega durable sigue consultable. No prometer reemisión garantizada.
## Certificación
Ejecutar tests/transversal/ag09/*.test.ts, contrato congelado, typecheck, ownership y escenario E09 real. PostgreSQL restringido: probar SELECT/UPDATE cruzados por actor y tenant, política forzada y revocación. Probar desconexión y reconexión SSE, cambio de interlocutor, ACK y caída del bus. No afirmar Web Push con la app cerrada: el buzón recupera al volver; push de sistema requiere infraestructura adicional.
## Patch
El patch adjunto es parcial y no ejecutado; solo añade el registro de esquema del evento. El resto requiere resolución de dependencias y revisión coordinada del cableado. No declarar integración completa.
