import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { CognitiveProjectionStore, DurableEventSink, installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { ContextServingFacade } from "../../apps/server/src/engine/cognition/v2/context.ts";
import { SlowCognitionQueue } from "../../apps/server/src/engine/cognition/v2/slow.ts";
import { record } from "../fixtures/cognition-v2/record.ts";

test("Slow no conserva como reutilizable una salida con evidencia inventada", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const store = new CognitiveProjectionStore(db);
    const context = new ContextServingFacade(store, { authorize: async () => true });
    await store.apply(record(), "1");
    const identity = { tenantId: "A", owner: "alice", actorId: "alice", purpose: "chat" as const, policyRevision: "1" };
    const ref = { tenantId: "A", kind: "card" as const, id: "card-1", revision: 1 };
    const queue = new SlowCognitionQueue(db, new DurableEventSink(db, db, new Set(["A"])), context, {
      infer: async () => ({ title: "Propuesta", body: "Hipótesis", epistemic: "hypothesis", evidence: [{ ...ref, id: "inventada" }] }),
    });
    const job = await queue.enqueue({ identity, prompt: "local", evidence: [ref] }, "fabricated");
    await queue.tick("A");
    const [row] = await db.rawQuery<{ state: string; output: unknown; output_digest: string | null; failure_code: string }>(
      "SELECT state,output,output_digest,failure_code FROM cognition_v2_slow_jobs WHERE tenant='A' AND id=$1", [job.id]);
    assert.equal(row.state, "failed");
    assert.equal(row.failure_code, "FABRICATED_EVIDENCE");
    assert.equal(row.output, null);
    assert.equal(row.output_digest, null);
  } finally { await db.close(); }
});
