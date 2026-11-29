import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { bindCanonicalOwner, CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { testConfig } from "./helpers/config.ts";

test("canonical GitHub owner leaves ACME without deleting its historical data", async () => {
  const dir = await mkdtemp(join(tmpdir(), "canonical-owner-"));
  const db = await createStore({ dataDir: dir });
  try {
    const tenants = new TenantService(db, testConfig({ dataDir: dir }));
    const owner = { id: "existing-owner", email: CANONICAL_OWNER_EMAIL };
    await tenants.addMembership(owner.id, "acme", "owner");
    await tenants.setMembership(owner.id, "acme");
    await db.put("acme:" + owner.id, "sops", { id: "legacy" });
    assert.equal(await tenants.tenantIdFor(owner.id), "acme");
    await bindCanonicalOwner(db, tenants, owner);
    await bindCanonicalOwner(db, tenants, owner);
    assert.equal(await tenants.tenantIdFor(owner.id), CANONICAL_TENANT_ID);
    assert.equal((await tenants.findMembership(owner.id, CANONICAL_TENANT_ID))?.role, "owner");
    assert.equal(await tenants.findMembership(owner.id, "acme"), null);
    assert.ok(await db.get("acme:" + owner.id, "sops", "legacy"));
    await assert.rejects(bindCanonicalOwner(db, tenants, { id: "other", email: "other@example.test" }));
    await assert.rejects(bindCanonicalOwner(db, tenants, { id: "other", email: CANONICAL_OWNER_EMAIL }));
    assert.equal(await tenants.findMembership("other", CANONICAL_TENANT_ID), null);
  } finally {
    await db.close();
    await rm(dir, { recursive: true, force: true });
  }
});
