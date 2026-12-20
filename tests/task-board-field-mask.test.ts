import assert from "node:assert/strict";
import { test } from "node:test";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import type { AuthzDeps, PolicyContext } from "../apps/server/src/engine/authz/pdp.ts";
import { readTaskBoard } from "../apps/server/src/engine/task-board-read.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

const scope = { tenantId: "tenant-a", actorId: "owner-a" };
const ctx = {
  tenantId: scope.tenantId,
  actor: { kind: "human", id: scope.actorId, userId: scope.actorId, tenantId: scope.tenantId, roles: ["owner"], active: true },
} as PolicyContext;

function fixture(revoke = false) {
  let checks = 0;
  let masks = 0;
  const db = Object.assign(Object.create(TenantScopedStore.prototype) as TenantScopedStore, {
    listPaged: async () => Array.from({ length: 51 }, (_, n) => ({
      data: { id: String(n), tenantId: scope.tenantId, title: "Test", status: "queued", assignedTo: "private" },
      updatedAt: "2026-01-01T00:00:00Z",
    })),
  });
  const authz: AuthzDeps = {
    pdp: { can: async () => { checks++; return "allow"; } },
    fieldFilter: { filter: async (_ctx, _resource, shape) => {
      masks++;
      return { ...shape, assignedTo: "[REDACTED]", ...(revoke && masks === 2 ? { title: "[REDACTED]" } : {}) };
    } },
  };
  return { read: () => runInTenantScope(scope, () => readTaskBoard(db, authz, ctx, scope.actorId, {})),
    counts: () => ({ checks, masks }) };
}

test("task page reuses its field mask for 50 rows and preserves redaction and cursor", async () => {
  const sut = fixture();
  const result = await sut.read();
  assert.equal(result.items.length, 50);
  assert.equal(result.items[49]?.title, "Test");
  assert.equal(result.items[49]?.assignedTo, "[REDACTED]");
  assert.equal(result.nextCursor?.cursorId, "49");
  assert.deepEqual(sut.counts(), { checks: 2, masks: 2 });
});

test("task page fails closed when field visibility changes before response", async () => {
  await assert.rejects(fixture(true).read(), /access changed/);
});
