import assert from "node:assert/strict";
import { test } from "node:test";
import { readOrganizationInstances } from "../apps/server/src/engine/agents/personas/organization-instances.ts";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

test("G06.02: unresolved organization references never become publication evidence", async () => {
  const scope = { tenantId: "company-a", actorId: "u1" };
  const composition = { tenantId: scope.tenantId, digest: "a".repeat(64), positions: [{ occupants: [{ kind: "agent", identityId: "agntia-laia" }] }] } as Parameters<typeof readOrganizationInstances>[3];
  const db = { select: async () => { throw Error("unexpected database read"); } };
  const registry = new PersonaRegistry();
  let checks = 0;
  const read = () => readOrganizationInstances(db, registry, scope, composition, new Map(), async () => { checks++; });
  await assert.rejects(read, /AGNTES_ORG_SCOPE/);
  const result = await runInTenantScope(scope, read);
  assert.deepEqual(result.instances, [{ identityId: "agntia-laia", status: "unresolved" }]);
  assert.equal(checks, 2);
  assert.equal(result.authority, "none");
});
