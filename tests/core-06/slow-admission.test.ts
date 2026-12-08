import assert from "node:assert/strict";
import { test } from "node:test";
import { cognitionV2Routes } from "../../apps/server/src/cognition-v2-routes.ts";
import type { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { Hono } from "hono";

for (const count of [0, 31]) {
  test("Slow rechaza evidencia fuera de límites: " + count, async () => {
    let calls = 0;
    const refs = Array.from({ length: Math.max(1, count) }, (_, i) => ({ id: "ref-" + i, revision: 1 }));
    const runtime = {
      identity: async () => ({ tenantId: "A", actorId: "alice", owner: "alice", purpose: "chat", policyRevision: "1" }),
      context: {
        readSnapshot: async () => ({ refs }),
        resolve: async () => ({ kind: count === 0 ? "meta_hint" : "card" }),
      },
      slow: { enqueue: async () => { calls++; return { id: "unexpected", state: "queued" }; } },
    } as unknown as CognitionV2Runtime;
    const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string; actorId: string } } }>();
    app.use("*", async (c, next) => {
      c.set("owner", "alice");
      c.set("ctx", { tenantId: "A", actorId: "alice" });
      await next();
    });
    app.route("/", cognitionV2Routes(runtime));
    const response = await app.request("/slow", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "local", snapshotId: "snapshot", key: "key" }) });
    assert.equal(response.status, 409);
    assert.equal((await response.json()).code, count === 0 ? "SLOW_EVIDENCE_REQUIRED" : "SLOW_EVIDENCE_LIMIT");
    assert.equal(calls, 0);
  });
}
