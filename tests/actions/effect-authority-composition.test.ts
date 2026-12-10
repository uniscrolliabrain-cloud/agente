// B01 R01: revalidate the real approving actor at the composed effect boundary.
// No mock of ActionService, authorization or workspace; only a failing read
// is injected in the unavailable-identity case. Effects remain sample-local.
import assert from "node:assert/strict";
import { test } from "node:test";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import type { ActionProposal } from "../../packages/domain/src/index.ts";

test("B01 R01: a durable membership cannot substitute for a verified approving user", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const company = await h.json<{ members: { userId: string; role: string }[] }>("a", "/api/company");
  const owner = company.members.find(m => m.role === "owner")?.userId;
  assert.ok(owner);
  const tenantId = EMPRESAS.a;
  const tenants = new TenantService(h.db, h.server.agent.config);
  const execute = t.mock.method(h.server.workspace, "executeEffect");
  const fixtures = ["active", "inactive", "deleted", "read-failure"] as const;
  for (const kind of fixtures) {
    await t.test(kind, async (sub) => {
      const signer = await h.server.users.create({
        email: `b01-${kind}@capacidades.local`,
        password: "fixture-password-123",
        name: `Signer ${kind}`,
        role: "user",
      });
      await tenants.addMembership(signer.id, tenantId, "owner");
      assert.equal((await tenants.findMembership(signer.id, tenantId))?.role, "owner");
      assert.equal(await tenants.hasDurableMemberships(tenantId), true);
      const proposal = await h.json<ActionProposal>("a", "/api/actions", {
        method: "POST",
        body: { kind: "email.send", data: {
          to: ["fixture@example.com"], subject: `B01 R01 ${kind}`, body: "Sample only.",
        } },
      });
      assert.equal(proposal.status, "awaiting_review");
      if (kind === "inactive") {
        const row = await h.db.get<{ id: string; data: { active: boolean } }>("system", "users", signer.id);
        assert.ok(row);
        await h.db.put("system", "users", { ...row, data: { ...row.data, active: false } });
      }
      if (kind === "deleted") {
        await h.db.remove("system", "users", signer.id);
        assert.equal(await h.server.users.getById(signer.id), null);
      }
      if (kind === "read-failure") {
        const getById = h.server.users.getById.bind(h.server.users);
        sub.mock.method(h.server.users, "getById", async (id: string) => {
          if (id === signer.id) throw new Error("fixture: identity store unavailable");
          return getById(id);
        });
      }
      // This call exercises the service boundary after route admission:
      // a user may disappear between admission and the final provider dispatch.
      const before = execute.mock.callCount();
      const result = await runInTenantScope({ tenantId, actorId: signer.id }, () =>
        h.server.actions.decide(owner, proposal.id, proposal.hash, "approve", signer.id));
      if (kind === "active") {
        assert.equal(result.status, "succeeded", String(result.error ?? ""));
        assert.equal(execute.mock.callCount(), before + 1);
      } else {
        assert.equal(result.status, "failed", "an unverified signer must not dispatch");
        assert.match(String(result.error), /EFFECT_AUTHORITY_REVOKED|EFFECT_AUTHORITY_UNVERIFIED/);
        assert.equal(execute.mock.callCount(), before, "zero provider calls on denied authority");
      }
      assert.equal((await tenants.findMembership(signer.id, tenantId))?.role, "owner");
    });
  }
});
