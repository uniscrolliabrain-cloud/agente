// EVENTS_CONSUMER_AUDIT_V1 — consumidor del bus que escribe audit entries
// para tipos de evento que no pasan por el kernel.
//
// El kernel ya escribe audit para turn/thought. Este consumidor cubre
// auth, policy, system y state transitions, que hoy no van a audit.
//
// Ver: docs/audits/08-bus-de-eventos/miniaudit.md,
// roadmap §8 ("3 consumidores reales además de ReactionEngine").

import { globalSubscribers } from "../subscriber.ts";
import type { Store } from "../../../db.ts";
import type { SystemEvent } from "../types.ts";
import { backgroundFailure } from "../../../log.ts";

  // AUDIT_CONSUMER_EXCLUDES_KERNEL_V1
const AUDITED_TYPES = new Set([
  "auth.login",
  "auth.login_failed",
  "policy.denied",
  "state.changed",
  "state.transition_denied",
  "system.google_disconnected",
  "system.error",
]);

// A journal observation is not a cryptographically chained kernel audit entry.
// Keep the original journal identity and never fabricate a hash or actor.
export async function projectBusAuditObservation(db: Store, event: SystemEvent): Promise<void> {
  if (!AUDITED_TYPES.has(event.type)) return;
  const owner = db.recordsRls ? event.tenantId + ":" + event.tenantId : event.tenantId;
  const apply = async () => {
    await db.insertIfAbsent(owner, "bus-audit-observations", {
      id: "bus-audit-" + event.id,
      tenantId: event.tenantId,
      owner: event.owner,
      sourceEventId: event.id,
      type: event.type,
      source: event.source,
      actorId: event.actorId ?? null,
      actorKind: event.actorKind ?? null,
      payload: event.payload,
      emittedAt: event.emittedAt,
      correlationId: event.correlationId ?? null,
      evidence: "journal-observation",
    });
  };
  if (db.recordsRls) await db.withRecordsTenant(event.tenantId, apply);
  else await apply();
}

export interface AuditConsumerHandle {
  stop(): void;
}

export function startAuditConsumer(
  owners: string[],
  db: Store,
): AuditConsumerHandle {
  const allowedOwners = new Set(owners);
  const handle = globalSubscribers.subscribeAll(async event => {
    if (!allowedOwners.has(event.owner)) return;
    try { await projectBusAuditObservation(db, event); }
    catch (error) { backgroundFailure("event.audit.observation", error); }
  }, { types: [...AUDITED_TYPES] });
  return { stop() { handle.unsubscribe(); } };
}
