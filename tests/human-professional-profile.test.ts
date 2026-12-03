import assert from "node:assert/strict";
import { test } from "node:test";
import { humanProfessionalProfileSchema } from "../packages/domain/src/actor.ts";

test("G03: professional profiles are tenant-specific and cannot carry grants", () => {
  const profile = { id: "u1", userId: "u1", tenantId: "company-a", profession: "Diseño", positionRefs: [], responsibilities: ["Diseño"], competencies: ["Tipografía"], revision: 1 };
  assert.equal(humanProfessionalProfileSchema.parse(profile).tenantId, "company-a");
  assert.equal(humanProfessionalProfileSchema.parse({ ...profile, tenantId: "company-b", profession: "Formación" }).profession, "Formación");
  assert.equal(humanProfessionalProfileSchema.safeParse({ ...profile, role: "owner" }).success, false);
});


import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { readOwnProfessionalProfile, persistReviewedProfessionalProfile } from "../apps/server/src/engine/actors/professional-profile.ts";
import { testConfig } from "./helpers/config.ts";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("G03.02: tenant-specific profiles, revision conflict and revocation", async () => {
  const directory = await mkdtemp(join(tmpdir(), "agntes-profile-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  try {
    const config = testConfig({ dataDir: directory });
    const tenants = new TenantService(db, config);
    const user = await new UserService(db).create({ email: "human@example.test", name: "Human", password: "fixture-password" });
    for (const tenantId of ["company-a", "company-b"]) {
      await tenants.addMembership(user.id, tenantId);
      const profile = { id: user.id, userId: user.id, tenantId, profession: tenantId, positionRefs: [], responsibilities: [], competencies: [], revision: 1 };
      await runInTenantScope({ tenantId, actorId: user.id }, async () => {
        await persistReviewedProfessionalProfile(db, config, profile, 0, async () => {});
        await assert.rejects(() => persistReviewedProfessionalProfile(db, config, profile, 0, async () => {}), /REVISION_CONFLICT/);
        assert.equal((await readOwnProfessionalProfile(db, tenants, { tenantId, userId: user.id }))?.profession, tenantId);
      });
    }
    await tenants.removeMembership(user.id, "company-a");
    await runInTenantScope({ tenantId: "company-a", actorId: user.id }, async () => {
      assert.equal(await readOwnProfessionalProfile(db, tenants, { tenantId: "company-a", userId: user.id }), null);
    });
    await runInTenantScope({ tenantId: "company-b", actorId: user.id }, async () => {
      assert.equal((await readOwnProfessionalProfile(db, tenants, { tenantId: "company-b", userId: user.id }))?.profession, "company-b");
      assert.equal(await readOwnProfessionalProfile(db, tenants, { tenantId: "company-a", userId: user.id }), null);
    });
  } finally { await db.close(); await rm(directory, { recursive: true, force: true }); }
});


test("G03.04: profile reader requires a matching authenticated scope", async () => {
  // No store access is permitted when scope is absent.
  const unavailable = new Proxy({}, { get() { throw Error("unexpected store access"); } });
  assert.equal(await readOwnProfessionalProfile(unavailable as Parameters<typeof readOwnProfessionalProfile>[0], unavailable as Parameters<typeof readOwnProfessionalProfile>[1], { tenantId: "company-a", userId: "u1" }), null);
});
