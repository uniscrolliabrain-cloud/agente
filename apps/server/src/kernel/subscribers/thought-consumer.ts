// KERNEL_THOUGHT_CONSUMER_V2 - indice global por tenant.
//
// Antes se suscribia por cada owner de una lista fija. Con owner != tenantId
// (usuario != empresa) el evento no llegaba y el indice quedaba vacio.
// Ahora subscribeAll + event.tenantId: no depende del arranque.

import { backgroundFailure } from "../../log.ts";
import type { Store } from "../../db.ts";
import type { SystemEvent } from "../../engine/events/types.ts";
import { globalSubscribers } from "../../engine/events/subscriber.ts";

const KERNEL_THOUGHT_TYPES = new Set([
  "kernel.thought.action",
  "kernel.thought.response",
  "kernel.thought.reflection",
  "kernel.thought.critic",
  "kernel.thought.delegation",
]);

export function startKernelThoughtConsumer(
  db: Store,
  _owners: string[] = [],
): { stop(): void } {
  const handle = globalSubscribers.subscribeAll((event: SystemEvent) => {
    if (!KERNEL_THOUGHT_TYPES.has(event.type)) return;
    const p = event.payload as Record<string, unknown>;
    const thoughtId = typeof p.thoughtId === "string" ? p.thoughtId : "";
    if (!thoughtId) return;
    void db
      .insertIfAbsent(event.tenantId, "kernel-thought-index", {
        id: thoughtId,
        tenantId: event.tenantId,
        owner: event.owner,
        type: event.type,
        turnId: typeof p.turnId === "string" ? p.turnId : "",
        role: typeof p.role === "string" ? p.role : "",
        indexedAt: event.emittedAt,
      })
      .catch((error: unknown) => { backgroundFailure("kernel.thought.projection", error); });
  });
  return {
    stop() {
      handle.unsubscribe();
    },
  };
}
