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

test("accounting distinguishes rejected input from accepted discarded samples", async () => {
  const sink = startBatchTelemetrySink(async () => {}, {capacity:1,batchSize:1});
  try {
    observeKernel({stage:"bus.commit",status:"ok",durationMs:1});
    observeKernel({stage:"bus.commit",status:"ok",durationMs:1});
    sink.stop();
    const s = sink.stats();
    assert.equal(s.received,2);
    assert.equal(s.rejected,1);
    assert.equal(s.discarded,1);
    assert.equal(s.accepted,s.exported+s.discarded+s.uncertain+s.queued+s.inFlight);
  } finally { sink.stop(); }
});
test("non-cooperative transport stays single-flight and exposes stall", async () => {
  let release!: () => void;
  let calls = 0;
  const sink = startBatchTelemetrySink(async () => {
    calls++;
    await new Promise<void>(resolve => { release = resolve; });
  }, {capacity:2,batchSize:1,timeoutMs:5});
  try {
    observeKernel({stage:"bus.commit",status:"ok",durationMs:1});
    await tick();
    await new Promise(resolve => setTimeout(resolve,30));
    observeKernel({stage:"bus.commit",status:"ok",durationMs:1});
    observeKernel({stage:"bus.commit",status:"ok",durationMs:1});
    assert.equal(sink.stats().stalled,true);
    assert.equal(calls,1);
    assert.equal(sink.stats().rejected,1);
    sink.stop();
    release();
    await tick();
    assert.equal(sink.stats().uncertain,1);
    assert.equal(sink.stats().discarded,1);
    assert.equal(sink.stats().inFlight,0);
  } finally { sink.stop(); release?.(); }
});
