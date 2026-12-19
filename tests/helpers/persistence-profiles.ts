import type { Store } from "../../apps/server/src/db.ts";
import { withTenantRls } from "../../apps/server/src/db-rls.ts";

export async function seedPersistenceTenant(db: Store, tenantId: string, actorId: string): Promise<void> {
  const owner = `${tenantId}:${actorId}`;
  await withTenantRls(db, tenantId, () => db.transaction(async () => {
    await db.put(owner, "user-tenants", { id: tenantId, tenantId, userId: actorId, role: "owner" });
    await db.put(owner, "tasks", { id: "pf001-task", tenantId, status: "queued" });
    for (const sequence of [1, 2]) {
      await db.put(owner, "system-events", { id: `pf001-event-${sequence}`, tenantId, sequence });
    }
  }));
  await addPersistenceThreads(db, tenantId, actorId, 1, 2);
}

export async function addPersistenceThreads(
  db: Store, tenantId: string, actorId: string, first: number, last: number,
): Promise<void> {
  const owner = `${tenantId}:${actorId}`;
  await withTenantRls(db, tenantId, () => db.transaction(async () => {
    for (let index = first; index <= last; index++) {
      await db.put(owner, "threads", {
        id: `pf001-thread-${index}`, tenantId, title: `Fixture thread ${index}`,
      });
    }
  }));
}
