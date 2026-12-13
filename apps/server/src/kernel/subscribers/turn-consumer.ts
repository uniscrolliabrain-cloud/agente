// KERNEL_TURN_CONSUMER_V2 - indice global por tenant.

import { backgroundFailure } from "../../log.ts";
import type { Store } from "../../db.ts";
import type { SystemEvent } from "../../engine/events/types.ts";
import { globalSubscribers } from "../../engine/events/subscriber.ts";

export function startKernelTurnConsumer(
  db: Store,
  _owners: string[] = [],
): { stop(): void } {
  const handle = globalSubscribers.subscribeAll((event: SystemEvent) => {
    if (event.type !== "kernel.turn.opened") return;
    const p = event.payload as Record<string, unknown>;
    const turnId = typeof p.turnId === "string" ? p.turnId : "";
    if (!turnId) return;
    void db
       .insertIfAbsent(event.tenantId, "kernel-turn-index", {
        id: turnId,
        tenantId: event.tenantId,
        owner: event.owner,
        triggers: Array.isArray(p.triggers) ? p.triggers : [],
        openedAt: event.emittedAt,
      })
      .catch((error: unknown) => { backgroundFailure("kernel.turn.projection", error); });
  });
  return {
    stop() {
      handle.unsubscribe();
    },
  };
}
