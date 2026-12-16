// EVENTS_CONSUMER_NOTIFICATIONS_V1 — consumidor que genera notificaciones
// para eventos que el usuario debe ver (task.failed, task.waiting_approval,
// monitor.changed, etc).
//
// A diferencia de `publishOutcome` en service.ts (que ya escribe notificaciones),
// este consumidor unifica todos los eventos relevantes en un único sitio.
//
// Ver: docs/audits/08-bus-de-eventos/miniaudit.md,
// roadmap §8 ("3 consumidores reales además de ReactionEngine").

import { globalSubscribers } from "../subscriber.ts";
import { backgroundFailure } from "../../../log.ts";
import type { Store } from "../../../db.ts";
import type { SystemEvent } from "../types.ts";

  // NOTIFICATIONS_CONSUMER_EXCLUDES_KERNEL_V1
const NOTIFY_TYPES: Record<string, (e: SystemEvent) => { title: string; body: string } | null> = {
  "action.outcome_unknown": (e) => ({
    title: "Acción con resultado incierto",
    body: String((e.payload as { title?: string }).title ?? "Revisa la acción."),
  }),
  "monitor.changed": (e) => ({
    title: "Cambio detectado",
    body: String((e.payload as { excerpt?: string }).excerpt ?? "Un monitor detectó un cambio."),
  }),
  "system.google_disconnected": () => ({
    title: "Google desconectado",
    body: "El agente no puede leer tu correo ni preparar correos. Reconecta Google.",
  }),
};

export interface NotificationsConsumerHandle {
  stop(): void;
}

export function startNotificationsConsumer(
  owners: string[],
  db: Store,
): NotificationsConsumerHandle {
  const allowedOwners = new Set(owners);
  const handle = globalSubscribers.subscribeAll((event: SystemEvent) => {
      if (!allowedOwners.has(event.owner) || !event.tenantId || !event.id) return;
      // EVENTS_CONSUMERS_NOTIFY_SKIP_KERNEL_V1
      const builder = NOTIFY_TYPES[event.type];
      if (!builder) return;
      const content = builder(event);
      if (!content) return;
      const storageOwner = db.recordsRls ? `${event.tenantId}:${event.owner}` : event.owner;
      const apply = async () => {
        const prefs = await db.get<{disabled:string[]}>(storageOwner,"notification-prefs","default");
        if(prefs?.disabled.includes(event.type))return;
        await db.insertIfAbsent(storageOwner, "notifications", {
          id: `bus-notif-${event.id}`,
          tenantId: event.tenantId,
          assignedTo: event.owner,
          eventId: event.id,
          ...(event.correlationId ? {correlationId:event.correlationId}:{}),
          ...(event.causationId ? {causationId:event.causationId}:{}),
          title: content.title.slice(0, 200),
          body: content.body.slice(0, 2000),
          createdAt: event.emittedAt,
          read: false,
        });
      };
      void (db.recordsRls ? db.withRecordsTenant(event.tenantId, apply) : apply())
        .catch(error => backgroundFailure("event.notification.projection", error));
    });

  return {
    stop() {
      handle.unsubscribe();
    },
  };
}
