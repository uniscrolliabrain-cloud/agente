import assert from "node:assert/strict";
import test from "node:test";
import { type PolicyContext, PolicyDecisionPoint } from "../../apps/server/src/engine/authz/pdp.ts";
import { defaultPolicies } from "../../apps/server/src/engine/authz/policies.ts";
import type { Policy } from "../../packages/domain/src/policy.ts";

const human = {
  kind: "human",
  id: "u1",
  userId: "u1",
  tenantId: "t1",
  roles: ["employee"],
  profile: { name: "u1", language: "es" },
  active: true,
} as unknown as PolicyContext["actor"];
const ctx: PolicyContext = { tenantId: "t1", actor: human };
const base = { subject: { kind: "human" }, action: "read", resource: "task" } as const;
const allowOwned: Policy = { id: "allow-owned", ...base, effect: "allow", condition: { kind: "ownedBy" } } as Policy;
const allowAll: Policy = { id: "allow-all", ...base, effect: "allow" } as Policy;
const denySecret: Policy = {
  id: "deny-secret",
  ...base,
  effect: "deny",
  condition: { kind: "hasClassification", value: "secret" },
} as Policy;

test("a deny whose condition is false does not grant access", async () => {
  const pdp = new PolicyDecisionPoint(defaultPolicies());
  assert.equal(await pdp.can(ctx, "read", "task", "outcome", { classification: "internal" }), "deny");
});

test("a deny whose condition is true still denies", async () => {
  const pdp = new PolicyDecisionPoint(defaultPolicies());
  assert.equal(await pdp.can(ctx, "read", "task", "outcome", { classification: "secret" }), "deny");
});

test("a conditional allow that does not apply leaves an unconditional allow in force", async () => {
  const pdp = new PolicyDecisionPoint([allowOwned, allowAll]);
  assert.equal(await pdp.can(ctx, "read", "task", undefined, { ownerId: "someone-else" }), "allow");
});

test("a conditional allow that does not apply alone yields the fail-closed default", async () => {
  const pdp = new PolicyDecisionPoint([allowOwned]);
  assert.equal(await pdp.can(ctx, "read", "task", undefined, { ownerId: "someone-else" }), "deny");
  assert.equal(await pdp.can(ctx, "read", "task", undefined, { ownerId: "u1" }), "allow");
});

test("an applicable deny overrides any number of allows", async () => {
  const pdp = new PolicyDecisionPoint([allowAll, allowOwned, denySecret, { ...denySecret, id: "deny-2" }]);
  assert.equal(await pdp.can(ctx, "read", "task", undefined, { ownerId: "u1", classification: "secret" }), "deny");
  assert.equal(await pdp.can(ctx, "read", "task", undefined, { ownerId: "u1", classification: "internal" }), "allow");
});

test("no applicable policy denies", async () => {
  const pdp = new PolicyDecisionPoint([]);
  assert.equal(await pdp.can(ctx, "read", "task", undefined, {}), "deny");
});
