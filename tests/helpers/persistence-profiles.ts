import type { Store } from "../../apps/server/src/db.ts";
import { withTenantRls } from "../../apps/server/src/db-rls.ts";

export const PERSISTENCE_FIXTURE_AT = "2026-12-19T00:00:00.000Z";

export async function seedPersistenceTenant(db: Store, tenantId: string, actorId: string): Promise<void> {
  const owner = `${tenantId}:${actorId}`;
  await withTenantRls(db, tenantId, () => db.transaction(async () => {
    await db.put(owner, "user-tenants", {
      id: tenantId, tenantId, userId: actorId, role: "owner", createdAt: PERSISTENCE_FIXTURE_AT,
    });
    await db.put(owner, "tasks", {
      id: "pf001-task", tenantId, title: "Fixture task", kind: "task", status: "queued",
      updatedAt: PERSISTENCE_FIXTURE_AT,
    });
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
      const id = `pf001-thread-${index}`;
      await db.put(owner, "threads", {
        id, tenantId, title: `Fixture thread ${index}`,
        createdAt: PERSISTENCE_FIXTURE_AT, updatedAt: PERSISTENCE_FIXTURE_AT, messageCount: 1,
      });
      await db.put(owner, "conversations", {
        id,
        messages: [{
          id: `pf001-message-${index}`, role: "assistant",
          content: `Fixture message ${index}`, timestamp: PERSISTENCE_FIXTURE_AT,
        }],
      });
    }
  }));
}

// Directory reads use the real production key prefix for global users, registry
// and memberships. Seeded with a provisioning fixture only; never production data.
export async function seedPersistenceDirectory(
  db: Store, tenants: readonly string[], actorId: string,
): Promise<void> {
  await db.put("system", "users", {
    id: actorId,
    data: {
      id: actorId, email: `${actorId}@fixture.test`, name: "Persistence Owner",
      role: "user", setup: { sopIds: [], allowedTools: [], greeting: "" }, active: true,
      createdAt: PERSISTENCE_FIXTURE_AT, updatedAt: PERSISTENCE_FIXTURE_AT,
    },
    passwordHash: "fixture-only",
  });
  for (const tenantId of tenants) {
    await db.put("system", "tenant-membership", {
      id: tenantId, tenantId, displayName: `Fixture ${tenantId}`,
    });
    await db.put(actorId, "user-tenants", {
      id: tenantId, tenantId, userId: actorId, role: "owner", createdAt: PERSISTENCE_FIXTURE_AT,
    });
  }
}
