// CORE03 R16: background recovery must retain physical tenant identity.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { currentTenantScope, runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { ActionService, type ActionDispatchIntent } from "../../apps/server/src/actions.ts";
import type { ActionProposal } from "../../packages/domain/src/index.ts";

test("B01 CORE03 R16: recover secondary company without touching same-ID primary dispatch", async (t) => {
  const db = await createStore();
  t.after(() => db.close());
  const owner = "shared-actor", a = "recovery-company-a", b = "recovery-company-b";
  const tdb = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? a);
  let providerCalls = 0;
  const service = new ActionService(tdb, {
    connected: async () => true,
    execute: async () => { providerCalls++; return "unexpected effect"; },
  });
  const seed = async (tenantId: string, id: string, expired: boolean, declaredTenant = tenantId) => {
    const now = new Date();
    const before = "2001-01-01T00:00:00Z";
    const action = {
      id, title: "Recovery fixture", kind: "email.send", data: {},
      tenantId, status: "executing", hash: "same-reviewed-hash",
      createdAt: before, expiresAt: new Date(now.getTime() + 3600000).toISOString(),
    } as unknown as ActionProposal;
    const intent = {
      id, actionId: id, tenantId: declaredTenant, status: "pending",
      hash: action.hash, workerId: "fixture-worker", attemptId: tenantId + ":" + id,
      decidedBy: owner, decidedAt: before,
      leaseExpiresAt: expired ? before : new Date(now.getTime() + 3600000).toISOString(),
    } satisfies ActionDispatchIntent;
    await runInTenantScope({ tenantId, actorId: owner }, async () => {
      await tdb.put(owner, "actions", action);
      await tdb.put(owner, "action-dispatch", intent);
    });
    return { action, intent };
  };

  const primary = await seed(a, "shared-id", false);
  await seed(b, "shared-id", true);
  // A contradictory durable tenant is not evidence to select another company.
  const malformed = await seed(b, "mismatched-id", true, a);
  assert.equal(currentTenantScope(), undefined);
  const recovered = await service.reconcileDispatchIntents();
  assert.equal(recovered, 1, "only the expired, correctly scoped secondary attempt is recoverable");
  assert.deepEqual(await db.get(`${a}:${owner}`, "actions", "shared-id"), primary.action);
  assert.deepEqual(await db.get(`${a}:${owner}`, "action-dispatch", "shared-id"), primary.intent);
  assert.equal((await db.get<ActionProposal>(`${b}:${owner}`, "actions", "shared-id"))?.status, "outcome_unknown");
  assert.equal((await db.get<ActionDispatchIntent>(`${b}:${owner}`, "action-dispatch", "shared-id"))?.status, "reconciled");
  assert.deepEqual(await db.get(`${b}:${owner}`, "actions", "mismatched-id"), malformed.action);
  assert.deepEqual(await db.get(`${b}:${owner}`, "action-dispatch", "mismatched-id"), malformed.intent);
  assert.equal(await service.reconcileDispatchIntents(), 0, "repeated recovery is idempotent");
  assert.equal(providerCalls, 0, "recovery never dispatches an effect");
  assert.equal(currentTenantScope(), undefined);
});
