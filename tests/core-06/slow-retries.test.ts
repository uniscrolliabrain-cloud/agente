import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { CognitiveProjectionStore, DurableEventSink, installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { ContextServingFacade } from "../../apps/server/src/engine/cognition/v2/context.ts";
import { SlowCognitionQueue } from "../../apps/server/src/engine/cognition/v2/slow.ts";
import { record } from "../fixtures/cognition-v2/record.ts";

for (const reason of ["LANE_SATURATED", "LANE_BUDGET_EXHAUSTED", "invalid-json"]) {
  test("Slow distingue espera y salida inválida: " + reason, async () => {
    const db = await createStore();
    try {
      await installCognitionV2(db);
      const store = new CognitiveProjectionStore(db);
      await store.apply(record(), "1");
      const context = new ContextServingFacade(store, { authorize: async () => true });
      let now = Date.now();
      const queue = new SlowCognitionQueue(db, new DurableEventSink(db, db, new Set(["A"])), context,
        { infer: async () => { throw new SyntaxError("invalid JSON"); } }, undefined, () => now);
      if (reason !== "invalid-json") queue.lane.run = async () => { throw Error(reason); };
      const job = await queue.enqueue({ identity: { tenantId: "A", owner: "alice", actorId: "alice", purpose: "chat", policyRevision: "1" },
        prompt: "local", evidence: [{ tenantId: "A", kind: "card", id: "card-1", revision: 1 }] }, reason);
      await queue.tick("A");
      const [row] = await db.rawQuery<{ state: string; attempts: number; next_at: string; failure_code: string }>(
        "SELECT state,attempts,next_at,failure_code FROM cognition_v2_slow_jobs WHERE tenant='A' AND id=$1", [job.id]);
      assert.equal(row.state, reason === "invalid-json" ? "failed" : "queued");
      assert.equal(row.attempts, reason === "invalid-json" ? 1 : 0);
      assert.equal(row.failure_code, reason === "invalid-json" ? "SLOW_INVALID_OUTPUT" : reason);
      if (reason === "LANE_BUDGET_EXHAUSTED") {
        const tomorrow = new Date(now); tomorrow.setUTCHours(24, 0, 0, 0);
        assert.equal(new Date(row.next_at).getTime(), tomorrow.getTime());
      }
    } finally { await db.close(); }
  });
}
