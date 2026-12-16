import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "../apps/server/src/app.ts";
import { createStore } from "../apps/server/src/db.ts";
import { testConfig } from "./helpers/config.ts";
import type { ProfessionalProjectionSource } from "../apps/server/src/engine/capabilities/professional-projection.ts";
import type { CognitiveIdentity } from "../packages/domain/src/cognition-v2.ts";

test("R3 C14: actual parent composition binds only a supplied professional source and keeps missing evidence absent", async t => {
  const keys = ["COGNITION_V2_TENANTS","VIVA_DOMAIN_PUBLICATION_REQUIRED","TENANT_CAPABILITY_BUNDLES","CAPABILITY_RUNNER_PROFILE","MULTI_TENANT_SHARED","TASK_WORKER_ENABLED","OBSERVER_LLM_ENABLED"] as const;
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  t.after(() => { for (const key of keys) { if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key]; } });
  for (const key of keys) delete process.env[key];
  process.env.COGNITION_V2_TENANTS = "r3-c14";
  process.env.TASK_WORKER_ENABLED = "false";
  process.env.OBSERVER_LLM_ENABLED = "false";
  const db = await createStore();
  try {
    let calls = 0;
    const source: ProfessionalProjectionSource = {
      read: async () => { calls++; return null; },
      assertAuthorized: async () => { throw Error("FIXTURE_DENIED"); },
      canDisclose: async () => false,
    };
    const server = await createApp(db, testConfig(), { professionalProjectionSource: source });
    const runtime = server.agent.cognitionV2;
    assert.ok(runtime);
    assert.ok(runtime.professionalProjectionPorts);
    const identity: CognitiveIdentity = { tenantId: "r3-c14", actorId: "fixture-actor", owner: "fixture-actor", purpose: "chat", policyRevision: "1" };
    assert.equal(await runtime.professionalProjectionPorts.read(identity), null);
    assert.equal(calls, 1);
    await assert.rejects(() => runtime.professionalProjectionPorts!.assertAuthorized(identity), /FIXTURE_DENIED/);
    assert.deepEqual(server.installedCapabilityEvidence, []);
    assert.ok(Object.isFrozen(server.installedCapabilityEvidence));
  } finally { await db.close(); }
});
