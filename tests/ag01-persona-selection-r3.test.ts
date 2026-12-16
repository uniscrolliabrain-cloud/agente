import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { personasRoutes } from "../apps/server/src/engine/agents/personas/routes.ts";
import { agentPersonaSchema, agentStatsSchema } from "../packages/domain/src/agent-persona.ts";
import type { Store } from "../apps/server/src/db.ts";

test("C02: directory exposes stable selectable IDs, rejects ambiguous identities and preserves tenant scope", async () => {
  const registry = new PersonaRegistry();
  const stats = agentStatsSchema.parse({ archetype: "assistant" });
  const register = (tenantId: string, id: string, identityId: string, revision = 1, enabled = true, owners = ["human"]) => {
    registry.register(tenantId, agentPersonaSchema.parse({
      id, displayName: "Ana", role: "Assistant", personality: { tone: "Clear" },
      capabilities: { scope: "descriptive" }, metadata: { identityId, revision, digest: "a".repeat(64) },
    }), stats, { enabled, owners });
  };
  register("A", "ana-one", "identity-one");
  register("A", "ana-two", "identity-two");
  register("A", "bad-revision", "identity-invalid", 0);
  register("A", "disabled", "identity-disabled", 1, false);
  register("A", "other-owner", "identity-other", 1, true, ["other"]);
  register("B", "foreign", "identity-one");
  // Exercise the existing HTTP producer consumed by PersonaSelector; middleware
  // is a synthetic authenticated scope, not a claim of production authorization.
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.use("*", async (c, next) => {
    c.set("owner", "human"); c.set("ctx", { tenantId: "A" }); await next();
  });
  app.route("/api/agent-personas", personasRoutes({ registry, db: {} as Store }));
  const selectable = async () => {
    const response = await app.request("/api/agent-personas");
    assert.equal(response.status, 200);
    const body = await response.json() as { tenantId: string; personas: { personaId: string; chatSelectable: boolean }[] };
    assert.equal(body.tenantId, "A");
    assert.ok(!body.personas.some(p => p.personaId === "foreign"));
    return body.personas.filter(p => p.chatSelectable).map(p => p.personaId).sort();
  };
  assert.deepEqual(await selectable(), ["ana-one", "ana-two"], "homonymous display names remain distinct stable IDs");
  register("A", "ana-duplicate", "identity-one");
  assert.deepEqual(await selectable(), ["ana-two"], "ambiguous identity is not advertised");
  registry.remove("A", "ana-duplicate");
  assert.deepEqual(await selectable(), ["ana-one", "ana-two"]);
  register("A", "ana-one", "identity-one", 1, false);
  assert.deepEqual(await selectable(), ["ana-two"], "revoked cache activation is not advertised");
});
