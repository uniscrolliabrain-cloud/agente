import assert from "node:assert/strict";
import { test } from "node:test";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { agentPersonaSchema, type AgentStats } from "../packages/domain/src/agent-persona.ts";

test("G06: exact instance references are tenant scoped and descriptive", () => {
  const registry = new PersonaRegistry();
  const digest = "a".repeat(64);
  const persona = (id: string) => agentPersonaSchema.parse({ id, displayName: id, role: "Assistant", personality: { tone: "Clear" }, capabilities: { scope: "descriptive" }, metadata: { identityId: "agntia-laia", revision: 1, digest } });
  registry.register("company-a", persona("laia-a"), {} as AgentStats, { enabled: false });
  registry.register("company-b", persona("laia-b"), {} as AgentStats, { enabled: true });
  const expected = { revision: 1, digest };
  assert.equal(registry.describeIdentityInstance("company-a", "agntia-laia", expected)?.personaId, "laia-a");
  assert.equal(registry.describeIdentityInstance("company-b", "agntia-laia", expected)?.personaId, "laia-b");
  assert.equal(registry.describeIdentityInstance("company-a", "agntia-laia", expected)?.authority, "none");
  assert.equal(registry.describeIdentityInstance("company-c", "agntia-laia", expected), undefined);
  assert.throws(() => registry.describeIdentityInstance("company-a", "agntia-laia", { ...expected, revision: 2 }), /REVISION_MISMATCH/);
  registry.remove("company-a", "laia-a");
  assert.equal(registry.describeIdentityInstance("company-a", "agntia-laia", expected), undefined);
  assert.equal(registry.describeIdentityInstance("company-b", "agntia-laia", expected)?.personaId, "laia-b");
});
