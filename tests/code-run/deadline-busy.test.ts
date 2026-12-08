// CODE_RUN_GOVERNED_V1 - ver harness.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./harness.ts";

test("CODE_RUN_GOVERNED_V1: a run past its deadline is cancelled on the bridge and fails", { timeout: 120000 }, async (t) => {
  const { bridge, tick, read, db, tenantId, owner } = await setup(t, { pollSeconds: 5, maxMinutes: 1 });
  await tick();
  const runId = bridge.starts[0]!.requestId;
  const current = await read();
  const state = current.state as { codeAwait: { startedAt: string } };
  await db.put(tenantId + ":" + owner.id, "tasks", { ...current, state: { ...current.state,
    codeAwait: { ...state.codeAwait, startedAt: new Date(Date.now() - 2 * 60_000).toISOString() } } });
  const after = await tick();
  assert.equal(after.status, "failed");
  assert.match(after.error ?? "", /CODE_RUN_TIMEOUT/);
  assert.deepEqual(bridge.cancels, [runId]);
});

test("CODE_RUN_GOVERNED_V1: a busy Computer delays the launch (retry-safe claim) and the retry launches exactly once", { timeout: 120000 }, async (t) => {
  const { bridge, tick, db, tenantId } = await setup(t);
  bridge.rejectNext = "busy";
  const waiting = await tick();
  assert.equal(bridge.starts.length, 0, "nothing was launched");
  assert.equal(waiting.status, "scheduled", JSON.stringify({ status: waiting.status, error: waiting.error }));
  const claims = () => db.list<{ capabilityId: string; status: string; retrySafe?: boolean; outcome?: string }>(tenantId + ":" + tenantId, "idempotency-claims");
  const rejected = (await claims()).find(c => c.capabilityId === "code_run");
  assert.equal(rejected?.status, "failed");
  assert.equal(rejected?.retrySafe, true);
  assert.equal(rejected?.outcome, "rejected_before_dispatch");
  const retried = await tick();
  assert.equal(bridge.starts.length, 1, "the retry launches once");
  assert.equal(retried.status, "scheduled");
  assert.equal((await claims()).find(c => c.capabilityId === "code_run")?.status, "done");
});

