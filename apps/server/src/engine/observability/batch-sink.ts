import { registerKernelTelemetrySink, type KernelObservation } from "./hooks.ts";

export type TelemetrySample = Readonly<Pick<KernelObservation, "stage" | "status" | "durationMs">>;
/** Explicit transport accounting. A void fulfillment preserves the existing
 * transport contract: it asserts acceptance of the entire batch by the next
 * hop, not durable delivery to Grafana or any downstream consumer. */
export type TelemetryExportResult = Readonly<{
  accepted: number;
  rejected: number;
  uncertain: number;
}>;
const stages = new Set(["kernel.decision","kernel.denial","runtime.claim","runtime.result","runtime.reconciliation","bus.commit","bus.rollback"]);
const statuses = new Set(["ok","denied","failed","unknown"]);
type Flight={
  size:number;
  controller:AbortController;
  timer?:ReturnType<typeof setTimeout>;
  state:"pending"|"settled"|"timeout"|"stopped";
};

export function startBatchTelemetrySink(
  send: (batch: readonly TelemetrySample[], signal: AbortSignal) => Promise<void|TelemetryExportResult>,
  options: { capacity?: number; batchSize?: number; timeoutMs?: number; statusFilter?: readonly KernelObservation["status"][]; sampleRate?: number } = {},
) {
  const { capacity = 1024, batchSize = 64, timeoutMs = 5000, sampleRate=1 } = options;
  if(!Number.isFinite(sampleRate)||sampleRate<0||sampleRate>1||options.statusFilter?.some(s=>!statuses.has(s)))throw Error("TELEMETRY_CONFIG_INVALID");
  const filter=options.statusFilter?new Set(options.statusFilter):null;
  if (![capacity,batchSize,timeoutMs].every(Number.isSafeInteger) || capacity < 1 || capacity > 10000 ||
      batchSize < 1 || batchSize > capacity || timeoutMs < 1 || timeoutMs > 60000) throw Error("TELEMETRY_CONFIG_INVALID");
  const queue: TelemetrySample[] = [];
  let stopped=false,scheduled:ReturnType<typeof setImmediate>|undefined,flight:Flight|undefined;
  let accepted=0,exported=0,rejected=0,discarded=0,uncertain=0,invalid=0,overflow=0;
  let filtered=0,sampledOut=0;
  let timedOutBatches=0,failedBatches=0,invalidResults=0,partialBatches=0,lateSettlements=0;
  function schedule(){
    // Hold physical flight capacity even if transport ignores abort.
    if(stopped||flight||scheduled||!queue.length)return;
    scheduled=setImmediate(()=>{scheduled=undefined;void drain();});
    scheduled.unref();
  }
  function finishUncertain(current:Flight,state:"timeout"|"stopped"){
    if(current.state!=="pending")return;
    current.state=state;
    uncertain+=current.size;
    if(state==="timeout")timedOutBatches++;
    clearTimeout(current.timer);
    // Account before invoking abort listeners. They may execute synchronously.
    current.controller.abort();
  }
  function acceptResult(current:Flight,result:void|TelemetryExportResult){
    if(current.state!=="pending"){lateSettlements++;return;}
    current.state="settled";
    if(result===undefined){exported+=current.size;return;}
    try{
      const a=result.accepted,r=result.rejected,u=result.uncertain;
      if(![a,r,u].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=current.size)||a+r+u!==current.size)
        throw Error("TELEMETRY_EXPORT_RESULT_INVALID");
      exported+=a;discarded+=r;uncertain+=u;
      if(r+u>0&&a>0)partialBatches++;
    }catch{
      invalidResults++;uncertain+=current.size;
    }
  }
  async function drain(){
    if(stopped||flight||!queue.length)return;
    const batch=Object.freeze(queue.splice(0,batchSize));
    const current:Flight={size:batch.length,controller:new AbortController(),state:"pending"};
    flight=current;
    current.timer=setTimeout(()=>finishUncertain(current,"timeout"),timeoutMs);
    current.timer.unref();
    try{
      acceptResult(current,await send(batch,current.controller.signal));
    }catch{
      if(current.state==="pending"){current.state="settled";uncertain+=current.size;failedBatches++;}
      else lateSettlements++;
    }finally{
      clearTimeout(current.timer);
      if(flight===current)flight=undefined;
      schedule();
    }
  }
  const unregister=registerKernelTelemetrySink({record(o){
    if(stopped)return;
    if(!stages.has(o.stage)||!statuses.has(o.status)||!Number.isFinite(o.durationMs)||o.durationMs<0){
      rejected++;invalid++;return;
    }
    if(filter&&!filter.has(o.status)){filtered++;return;}
    if(sampleRate===0||(sampleRate<1&&Math.random()>=sampleRate)){sampledOut++;return;}
    if(queue.length+(flight?.size??0)>=capacity){rejected++;overflow++;return;}
    queue.push(Object.freeze({stage:o.stage,status:o.status,durationMs:o.durationMs}));
    accepted++;schedule();
  }});
  return {
    stats:()=>{
      // Logical pending and physical retention are deliberately distinct.
      const inFlight=flight?.state==="pending"?flight.size:0,transportInFlight=flight?.size??0;
      return {observed:accepted+rejected+filtered+sampledOut,filtered,sampledOut,received:accepted+rejected,accepted,exported,dropped:rejected+discarded,rejected,discarded,uncertain,
        queued:queue.length,inFlight,transportInFlight,retained:queue.length+transportInFlight,capacity,
        stopped,stalled:flight?.state==="timeout"||flight?.state==="stopped",
        invalid,overflow,timedOutBatches,failedBatches,invalidResults,partialBatches,lateSettlements};
    },
    stop(){
      if(stopped)return;
      stopped=true;unregister();
      if(scheduled)clearImmediate(scheduled);
      scheduled=undefined;discarded+=queue.length;queue.length=0;
      if(flight)finishUncertain(flight,"stopped");
    },
  };
}
