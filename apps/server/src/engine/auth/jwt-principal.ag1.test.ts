import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { JwtMembershipActorResolver, trustedJwtTenant } from "./jwt-principal.ts";
import type { JwtPayload } from "../../../../../packages/domain/src/jwt.ts";
import type { User } from "../../users.ts";
import type { TenantMembership } from "../tenant.ts";

const claims: JwtPayload = {
  sub: "provider-sub", iss: "issuer", aud: "authenticated", exp: 9999999999,
  app_metadata: { tenant_id: "company-a" },
};
const user: User = {
  id: "human-a", authProviderId: "provider-sub", email: "example@example.test",
  name: "Human", role: "admin", active: true,
  setup: { sopIds: [], allowedTools: [], greeting: "" },
  createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
};
const member: TenantMembership = {
  id: "company-a", tenantId: "company-a", userId: "human-a",
  role: "member", createdAt: "2026-01-01T00:00:00.000Z",
};

describe("AG1 JWT authority", () => {
  it("rejects editable metadata and conflicting trusted claims", () => {
    assert.throws(() => trustedJwtTenant({ ...claims, app_metadata: undefined,
      user_metadata: { tenant_id: "company-a" } }));
    assert.throws(() => trustedJwtTenant({ ...claims, tenant_id: "company-b" }));
    assert.equal(trustedJwtTenant({ ...claims, user_metadata: { tenant_id: "company-b" } }), "company-a");
  });

  it("does not grant authority to a platform admin with no tenant membership", async () => {
    const resolver = new JwtMembershipActorResolver({
      users: { getByAuthProviderId: async () => user, getById: async () => user },
      tenants: { findMembership: async () => null, tenantState: async () => ({ suspended: false }) },
    });
    await assert.rejects(() => resolver.resolve(claims), /not a member/);
  });

  it("does not elevate tenant member from platform role", async () => {
    const resolver = new JwtMembershipActorResolver({
      users: { getByAuthProviderId: async () => user, getById: async () => user },
      tenants: { findMembership: async () => member, tenantState: async () => ({ suspended: false }) },
    });
    const actor = await resolver.resolve(claims);
    assert.deepEqual(actor.roles, ["employee"]);
    assert.equal(actor.tenantId, member.tenantId);
  });

  it("denies membership revoked while checking the company", async () => {
    let calls = 0;
    const resolver = new JwtMembershipActorResolver({
      users: { getByAuthProviderId: async () => user, getById: async () => user },
      tenants: {
        findMembership: async () => ++calls === 1 ? member : null,
        tenantState: async () => ({ suspended: false }),
      },
    });
    await assert.rejects(() => resolver.resolve(claims), /no longer valid/);
  });

  it("denies a suspended company and a deleted account", async () => {
    const suspended = new JwtMembershipActorResolver({
      users: { getByAuthProviderId: async () => user, getById: async () => user },
      tenants: { findMembership: async () => member, tenantState: async () => ({ suspended: true }) },
    });
    await assert.rejects(() => suspended.resolve(claims), /suspended/);
    const deleted = new JwtMembershipActorResolver({
      users: { getByAuthProviderId: async () => user, getById: async () => null },
      tenants: { findMembership: async () => member, tenantState: async () => ({ suspended: false }) },
    });
    await assert.rejects(() => deleted.resolve(claims), /inactive or unbound/);
  });
});

describe("AG1 tenant switching and revocation", () => {
  it("accepts only the requested durable tenant, including after last membership revocation", async () => {
    const rows = new Map<string, TenantMembership>([
      ["company-a", member],
      ["company-b", { ...member, id: "company-b", tenantId: "company-b", role: "admin" }],
    ]);
    const resolver = new JwtMembershipActorResolver({
      users: { getByAuthProviderId: async () => user, getById: async () => user },
      tenants: { findMembership: async (_id, tenantId) => rows.get(tenantId) ?? null,
        tenantState: async () => ({ suspended: false }) },
    });
    const claimsB = { ...claims, app_metadata: { tenant_id: "company-b" } };
    assert.deepEqual((await resolver.resolve(claimsB)).roles, ["manager"]);
    assert.equal((await resolver.resolve(claims)).tenantId, "company-a");
    rows.delete("company-b");
    await assert.rejects(() => resolver.resolve(claimsB), /not a member/);
    rows.delete("company-a");
    await assert.rejects(() => resolver.resolve(claims), /not a member/);
    assert.equal(rows.size, 0);
  });
});
