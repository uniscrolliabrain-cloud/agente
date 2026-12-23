// KERNEL_NOTIFICATIONS_CONSUMER_V2 - notificaciones globales por tenant.

import type { Store } from "../../db.ts";
import type { SystemEvent } from "../../engine/events/types.ts";
import { globalSubscribers } from "../../engine/events/subscriber.ts";

const NOTIFY: Record<string, (e: SystemEvent) => { title: string; body: string } | null> = {
  "kernel.thought.critic": () => {
    return {
      title: "Una respuesta necesita revisión",
      body: "La comprobación interna ha puesto reparos a una respuesta.",
    };
  },
  "verification.disagreement": () => {
    return {
      title: "Un resultado no está claro",
      body: "Las comprobaciones no coinciden. Revísalo antes de darlo por bueno.",
    };
  },
  "policy.denied": (e) => {
    const p = e.payload as Record<string, unknown>;
    return { title: "Acción no permitida", body: String(p.reason ?? "Las normas de tu empresa no permiten esa acción.") };
  },
};

export async function projectKernelNotificationEvent(db: Pick<Store, "insertIfAbsent">, event: SystemEvent): Promise<void> {
    const builder = NOTIFY[event.type];
    if (!builder) return;
    const content = builder(event);
    if (!content) return;
    await db
      .insertIfAbsent(event.owner, "notifications", {
        id: `kn-${event.id}`,
        title: content.title.slice(0, 200),
        body: content.body.slice(0, 2000),
        createdAt: event.emittedAt,
        read: false,
      });
}

export function startKernelNotificationsConsumer(
  db: Store,
  _owners: string[] = [],
  durableTenants: ReadonlySet<string> = new Set(),
): { stop(): void } {
  const handle = globalSubscribers.subscribeAll((event: SystemEvent) => {
    if (durableTenants.has(event.tenantId)) return;
    void projectKernelNotificationEvent(db, event).catch(() => {});
  });
  return {
    stop() {
      handle.unsubscribe();
    },
  };
}
