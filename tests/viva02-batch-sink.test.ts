import { test } from "node:test";
import assert from "node:assert/strict";
import { setImmediate as tick } from "node:timers/promises";
import { observeKernel } from "../apps/server/src/engine/observability/hooks.ts";
import { startBatchTelemetrySink } from "../apps/server/src/engine/observability/batch-sink.ts";

test("bounded export strips identifiers and accounts for overflow", async () => {
  const batches: unknown[] = [];
  const sink = startBatchTelemetrySink(async batch => { batches.push(batch); }, {capacity:2,batchSize:2});
  try {
    for(let i=0;i<3;i++) observeKernel({stage:"bus.commit",status:"ok",durationMs:1,correlationId:"private"});
    await tick(); await tick();
    assert.deepEqual(batches, [[{stage:"bus.commit",status:"ok",durationMs:1},{stage:"bus.commit",status:"ok",durationMs:1}]]);
    assert.equal(sink.stats().exported,2);
    assert.equal(sink.stats().dropped,1);
  } finally { sink.stop(); }
});
test("failed transport is uncertain and not retried", async () => {
  let calls=0;
  const sink=startBatchTelemetrySink(async()=>{calls++;throw Error("transport");});
  try {
    observeKernel({stage:"runtime.result",status:"ok",durationMs:2});
    await tick(); await tick();
    assert.equal(calls,1);
    assert.equal(sink.stats().uncertain,1);
    assert.equal(sink.stats().exported,0);
  } finally {sink.stop();}
});
test("stop discards queued records and unregisters", async()=>{
  const sink=startBatchTelemetrySink(async()=>{assert.fail("unexpected send");});
  observeKernel({stage:"bus.commit",status:"ok",durationMs:1});
  sink.stop();
  observeKernel({stage:"bus.commit",status:"ok",durationMs:1});
  await tick();
  assert.equal(sink.stats().accepted,1);
  assert.equal(sink.stats().dropped,1);
});
