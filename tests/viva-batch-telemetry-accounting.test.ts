import assert from "node:assert/strict";
import {test} from "node:test";
import {setImmediate as immediate,setTimeout as delay} from "node:timers/promises";
import {startBatchTelemetrySink,type TelemetryExportResult,type TelemetrySample} from "../apps/server/src/engine/observability/batch-sink.ts";
import {observeKernel,type KernelObservation} from "../apps/server/src/engine/observability/hooks.ts";

type Sink=ReturnType<typeof startBatchTelemetrySink>;
type Stats=ReturnType<Sink["stats"]>;
const sample:KernelObservation={stage:"runtime.result",status:"ok",durationMs:5};
const emit=(count=1)=>{for(let i=0;i<count;i++)observeKernel(sample);};
const barrier=<T>()=>{
  let resolve!:(value:T)=>void,reject!:(error:unknown)=>void;
  const promise=new Promise<T>((a,b)=>{resolve=a;reject=b;});
  return {promise,resolve,reject};
};
function invariant(s:Stats){
  assert.equal(s.received,s.accepted+s.rejected);
  assert.equal(s.accepted,s.exported+s.discarded+s.uncertain+s.queued+s.inFlight);
  assert.equal(s.dropped,s.rejected+s.discarded);
  assert.equal(s.rejected,s.invalid+s.overflow);
  assert.equal(s.retained,s.queued+s.transportInFlight);
  assert.ok(s.retained<=s.capacity);
  assert.ok(s.inFlight<=s.transportInFlight);
  assert.ok(Object.values(s).filter(v=>typeof v==="number").every(v=>Number.isSafeInteger(v)&&v>=0));
}
async function until(predicate:()=>boolean){
  for(let i=0;i<1000;i++){if(predicate())return;await delay(2);}
  assert.fail("telemetry condition did not settle");
}

test("bounded queue counts rejected input and exports only allowed metadata",async()=>{
  const observed:TelemetrySample[][]=[];
  const sink=startBatchTelemetrySink(async batch=>{observed.push([...batch]);},{capacity:4,batchSize:2});
  try{
    observeKernel({...sample,correlationId:"private-id",capabilityId:"private-capability",errorClass:"private-error"});
    observeKernel({...sample,durationMs:NaN});
    observeKernel({...sample,status:"invalid"} as unknown as KernelObservation);
    emit(5);
    invariant(sink.stats());
    assert.equal(sink.stats().accepted,4);
    assert.equal(sink.stats().invalid,2);
    assert.equal(sink.stats().overflow,2);
    await until(()=>sink.stats().exported===4);
    invariant(sink.stats());
    assert.deepEqual(observed.map(b=>b.length),[2,2]);
    assert.deepEqual(observed[0]?.[0],sample);
    assert.ok(Object.isFrozen(observed[0]?.[0]));
  }finally{sink.stop();}
});
test("timeout classifies uncertain while keeping a physical single-flight reservation",async()=>{
  const first=barrier<void>();
  let sends=0,signal:AbortSignal|undefined;
  const sink=startBatchTelemetrySink(async(_batch,s)=>{
    sends++;
    if(sends===1){signal=s;return first.promise;}
  },{capacity:4,batchSize:2,timeoutMs:20});
  try{
    emit(4);
    await until(()=>sends===1);
    await until(()=>sink.stats().stalled);
    let s=sink.stats();invariant(s);
    assert.equal(s.uncertain,2);assert.equal(s.inFlight,0);
    assert.equal(s.transportInFlight,2);assert.equal(s.queued,2);
    assert.equal(s.retained,4);assert.equal(signal?.aborted,true);
    emit(3);
    assert.equal(sink.stats().overflow,3);assert.equal(sends,1);
    first.resolve(undefined);
    await until(()=>sink.stats().exported===2);
    s=sink.stats();invariant(s);
    assert.equal(s.uncertain,2);assert.equal(s.lateSettlements,1);
    assert.equal(s.timedOutBatches,1);assert.equal(s.transportInFlight,0);
    assert.equal(sends,2);
  }finally{first.resolve(undefined);sink.stop();}
});
test("stop during ignored cancellation accounts queued and dispatched samples exactly once",async()=>{
  const held=barrier<void>();
  let sends=0,signal:AbortSignal|undefined;
  const sink=startBatchTelemetrySink(async(_batch,s)=>{sends++;signal=s;return held.promise;},
    {capacity:5,batchSize:2,timeoutMs:5000});
  try{
    emit(5);
    await until(()=>sends===1);
    sink.stop();sink.stop();
    const stopped=sink.stats();invariant(stopped);
    assert.equal(stopped.discarded,3);assert.equal(stopped.uncertain,2);
    assert.equal(stopped.inFlight,0);assert.equal(stopped.transportInFlight,2);
    assert.equal(stopped.stalled,true);assert.equal(signal?.aborted,true);
    emit(4);assert.equal(sink.stats().received,5);
    held.reject(Error("late transport failure"));
    await until(()=>sink.stats().transportInFlight===0);
    invariant(sink.stats());
    assert.equal(sink.stats().uncertain,2);
    assert.equal(sink.stats().lateSettlements,1);
    assert.equal(sends,1);
  }finally{held.resolve(undefined);sink.stop();}
});
test("stop before dispatch discards queue and never calls transport",async()=>{
  let sends=0;
  const sink=startBatchTelemetrySink(async()=>{sends++;},{capacity:3,batchSize:3});
  emit(3);sink.stop();
  await immediate();
  invariant(sink.stats());assert.equal(sink.stats().discarded,3);assert.equal(sends,0);
});
test("partial success distinguishes next-hop acceptance, explicit rejection and uncertainty",async()=>{
  const sink=startBatchTelemetrySink(async()=>({accepted:2,rejected:1,uncertain:1}),
    {capacity:4,batchSize:4});
  try{
    emit(4);await until(()=>sink.stats().transportInFlight===0&&sink.stats().queued===0);
    const s=sink.stats();invariant(s);
    assert.equal(s.exported,2);assert.equal(s.discarded,1);
    assert.equal(s.uncertain,1);assert.equal(s.partialBatches,1);
  }finally{sink.stop();}
});
test("malformed exporter result and transport exception are uncertain, not exported or retried",async()=>{
  let sends=0;
  const sink=startBatchTelemetrySink(async()=>{
    sends++;
    if(sends===1)return {accepted:4,rejected:0,uncertain:0} satisfies TelemetryExportResult;
    throw Error("opaque failure");
  },{capacity:4,batchSize:2});
  try{
    emit(4);await until(()=>sink.stats().uncertain===4&&sink.stats().transportInFlight===0);
    invariant(sink.stats());
    assert.equal(sink.stats().invalidResults,1);assert.equal(sink.stats().failedBatches,1);
    assert.equal(sink.stats().exported,0);assert.equal(sends,2);
  }finally{sink.stop();}
});
test("invalid configuration fails before registration",()=>{
  for(const options of [{capacity:0},{capacity:10001},{capacity:1,batchSize:2},{timeoutMs:0},{timeoutMs:60001},{batchSize:1.5}]){
    assert.throws(()=>startBatchTelemetrySink(async()=>{},options),/TELEMETRY_CONFIG_INVALID/);
  }
});
