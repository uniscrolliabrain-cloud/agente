import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { createPersonaActivationReconciler, loadInstalledPersonas } from "../apps/server/src/kernel/personas-bootstrap.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { agentPersonaSchema, agentStatsSchema } from "../packages/domain/src/agent-persona.ts";

const off = { enabled: false, owners: [], sopIds: [] };
const on = { enabled: true, owners: ["human"], sopIds: ["sop"] };
const bus = { replayTenant: async () => { throw Error("historical replay must not confer authority"); } };
function persona(id: string, governed = true) {
  return agentPersonaSchema.parse({ id, displayName: id, role: "Assistant",
    personality: { tone: "Clear" }, capabilities: { scope: "descriptive" },
    metadata: governed ? { identityId: id, revision: 1, digest: "a".repeat(64) } : {} });
}
const stats = agentStatsSchema.parse({ archetype: "assistant" });
function row(tenantId: string, personaId: string, activation: typeof on = off, governed = true) {
  return { id: tenantId + ":" + personaId, tenantId, personaId, persona: persona(personaId, governed), activation };
}

test("two independent registries discover disabled publication, activation and deletion without events", async () => {
  const db = await createStore();
  try {
    const a = new PersonaRegistry(), b = new PersonaRegistry();
    const ra = createPersonaActivationReconciler(a, db, bus);
    const rb = createPersonaActivationReconciler(b, db, bus);
    await ra("A"); await rb("A");
    await db.put("system", "persona-instances", row("A", "agent"));
    await ra("A"); await rb("A");
    assert.equal(a.activation("A", "agent")?.enabled, false);
    assert.equal(b.activation("A", "agent")?.enabled, false);
    await db.put("system", "persona-instances", row("A", "agent", on));
    await ra("A"); await rb("A");
    assert.equal(a.canStartWork("A", "agent", { owner: "human", sopId: "sop" }).allowed, true);
    assert.equal(b.activation("A", "agent")?.enabled, true);
    await db.put("system", "persona-instances", row("A", "agent"));
    await ra("A"); await rb("A");
    assert.equal(a.canStartWork("A", "agent", { owner: "human" }).allowed, false);
    assert.equal(b.activation("A", "agent")?.enabled, false);
    await db.remove("system", "persona-instances", "A:agent");
    await ra("A"); await rb("A");
    assert.equal(a.has("A", "agent"), false); assert.equal(b.has("A", "agent"), false);
  } finally { await db.close(); }
});

test("snapshot removes installed legacy rows but preserves independent static legacy and other tenants", async () => {
  const db = await createStore();
  try {
    const registry = new PersonaRegistry();
    registry.register("A", persona("static", false), stats);
    registry.register("A", persona("orphan"), stats, on);
    registry.register("B", persona("agent"), stats, on);
    await db.put("system", "persona-instances", row("A", "installed", on, false));
    await loadInstalledPersonas(registry, db);
    const reconcile = createPersonaActivationReconciler(registry, db, bus);
    await reconcile("A");
    assert.equal(registry.has("A", "orphan"), false);
    assert.equal(registry.has("A", "installed"), true);
    await db.remove("system", "persona-instances", "A:installed");
    await reconcile("A");
    assert.equal(registry.has("A", "installed"), false);
    assert.equal(registry.has("A", "static"), true);
    assert.equal(registry.activation("B", "agent")?.enabled, true);
    await assert.rejects(runInTenantScope({ tenantId: "B", actorId: "human" }, () => reconcile("A")), /PERSONA_INSTANCE_SCOPE_INVALID/);
  } finally { await db.close(); }
});

test("malformed physical binding invalidates tenant cache; corrected snapshot recovers", async () => {
  const db = await createStore();
  try {
    const registry = new PersonaRegistry();
    const reconcile = createPersonaActivationReconciler(registry, db, bus);
    await db.put("system", "persona-instances", row("A", "agent", on));
    await reconcile("A");
    await db.put("system", "persona-instances", { ...row("B", "intruder", on), id: "A:intruder" });
    await assert.rejects(reconcile("A"), /PERSONA_INSTANCE_SCOPE_INVALID/);
    assert.equal(registry.has("A", "agent"), false);
    assert.equal(registry.has("A", "intruder"), false);
    await db.remove("system", "persona-instances", "A:intruder");
    await reconcile("A");
    assert.equal(registry.activation("A", "agent")?.enabled, true);
  } finally { await db.close(); }
});

test("a queued reconciliation reads again instead of sharing an older snapshot", async () => {
  const registry = new PersonaRegistry();
  let calls = 0, release!: () => void, started!: () => void;
  const barrier = new Promise<void>(resolve => { release = resolve; });
  const ready = new Promise<void>(resolve => { started = resolve; });
  const fake = {
    transaction: async (fn: (tx: Store) => Promise<void>) => fn(fake as unknown as Store),
    rawQuery: async () => [],
    select: async () => {
      const n = ++calls;
      if (n === 1) { started(); await barrier; }
      const data = row("A", "agent", n === 1 ? on : off);
      return [{ id: data.id, data }];
    },
  } as unknown as Store;
  const reconcile = createPersonaActivationReconciler(registry, fake, bus);
  const first = reconcile("A"); await ready;
  const second = reconcile("A"); release();
  await Promise.all([first, second]);
  assert.equal(calls, 2);
  assert.equal(registry.activation("A", "agent")?.enabled, false);
});
