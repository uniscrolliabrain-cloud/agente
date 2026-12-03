import { randomUUID } from "node:crypto";
import { startBatchTelemetrySink } from "../../observability/batch-sink.ts";
import type { KernelObservation } from "../../observability/hooks.ts";

type Sample = Pick<KernelObservation, "stage" | "status" | "durationMs">;
export interface OtelExporter {
  stats(): ReturnType<ReturnType<typeof startBatchTelemetrySink>["stats"]>;
  stop(): void;
}

/** OTLP/HTTP metrics, not fabricated spans. Endpoint and credentials are trusted bootstrap inputs. */
export function startOtelExporter(config: {
  endpoint: string;
  headers?: Readonly<Record<string,string>>;
  serviceName: string;
  transport?: typeof fetch;
  capacity?: number;
  batchSize?: number;
  timeoutMs?: number;
}): OtelExporter {
  const endpoint = new URL(config.endpoint);
  if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash)
    throw Error("OTEL_ENDPOINT_INVALID");
  if (!/^[a-zA-Z0-9_.-]{1,80}$/.test(config.serviceName)) throw Error("OTEL_SERVICE_INVALID");
  const transport = config.transport ?? fetch;
  const headers = new Headers(config.headers);
  headers.forEach((_value, key) => {
    if (key !== "authorization") throw Error("OTEL_HEADER_DENIED");
  });
  if(headers.get("authorization")&&!/^(?:Bearer [A-Za-z0-9._~+\/=-]{1,4096}|Basic [A-Za-z0-9+/]{1,4096}={0,2})$/.test(headers.get("authorization")!))throw Error("OTEL_AUTH_INVALID");
  headers.set("Content-Type","application/json");
  headers.set("Accept","application/json");
  const instanceId = randomUUID();
  const bounds = [1,5,10,25,50,100,250,500,1000,2500,5000,10000];
  let intervalStart = BigInt(Date.now()) * 1000000n;
  return startBatchTelemetrySink(async (batch: readonly Sample[], signal) => {
    const groups = new Map<string, {stage:string;status:string;count:number;sum:number;buckets:number[]}>();
    for (const sample of batch) {
      const key = sample.stage + ":" + sample.status;
      const group = groups.get(key) ?? {stage:sample.stage,status:sample.status,count:0,sum:0,buckets:Array<number>(bounds.length+1).fill(0)};
      group.count++; group.sum += sample.durationMs;
      const bucket = bounds.findIndex(bound => sample.durationMs <= bound);
      group.buckets[bucket < 0 ? bounds.length : bucket]++;
      if (!Number.isFinite(group.sum)) throw Error("OTEL_SUM_OVERFLOW");
      groups.set(key,group);
    }
    const wallTime = BigInt(Date.now()) * 1000000n;
    const end = wallTime > intervalStart ? wallTime : intervalStart + 1n;
    const start = String(intervalStart);
    const now = String(end);
    intervalStart = end;
    const points = [...groups.values()].map(g => ({
      attributes: [{key:"stage",value:{stringValue:g.stage}},{key:"status",value:{stringValue:g.status}}],
      timeUnixNano:now, startTimeUnixNano:start, count:String(g.count), sum:g.sum,
      bucketCounts:g.buckets.map(String), explicitBounds:bounds,
    }));
    const response = await transport(endpoint.toString(), {
      method:"POST", headers, signal, redirect:"error",
      body:JSON.stringify({resourceMetrics:[{resource:{attributes:[{key:"service.name",value:{stringValue:config.serviceName}},{key:"service.instance.id",value:{stringValue:instanceId}}]},
        scopeMetrics:[{scope:{name:"agente.kernel"},metrics:[{name:"agente.kernel.stage.duration",unit:"ms",
          histogram:{aggregationTemporality:1,dataPoints:points}}]}]}]}),
    });
    if (!response.ok) {
      // No automatic retry: an intermediary may have accepted the request.
      void response.body?.cancel().catch(()=>{});
      throw Error("OTEL_EXPORT_FAILED");
    }
    const reader = response.body?.getReader();
    if (!reader) { if(response.status!==200)throw Error("OTEL_RESPONSE_INVALID");return; }
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let raw = "", bytes = 0;
    try {
      for (;;) {
        signal.throwIfAborted();
        const chunk = await reader.read();
        if (chunk.done) break;
        bytes += chunk.value.byteLength;
        if (bytes > 16384) throw Error("OTEL_RESPONSE_TOO_LARGE");
        raw += decoder.decode(chunk.value, { stream: true });
      }
      raw += decoder.decode();
    } catch (error) {
      void reader.cancel().catch(() => {});
      throw error;
    } finally { reader.releaseLock(); }
    signal.throwIfAborted();
    if(response.status!==200)throw Error("OTEL_RESPONSE_INVALID");
    if (!raw.trim()) return;
    const body:unknown=JSON.parse(raw);
    if(!body||typeof body!=="object"||Array.isArray(body))throw Error("OTEL_RESPONSE_INVALID");
    const envelope=body as Record<string,unknown>;
    if(Object.keys(envelope).some(key=>key!=="partialSuccess"))throw Error("OTEL_RESPONSE_INVALID");
    if(envelope.partialSuccess===undefined)return;
    const partial=envelope.partialSuccess;
    if(!partial||typeof partial!=="object"||Array.isArray(partial))throw Error("OTEL_RESPONSE_INVALID");
    const p=partial as Record<string,unknown>;
    if(Object.keys(p).some(key=>key!=="rejectedDataPoints"&&key!=="errorMessage")||
      (p.errorMessage!==undefined&&typeof p.errorMessage!=="string"))throw Error("OTEL_RESPONSE_INVALID");
    const rawCount=p.rejectedDataPoints??0;
    if(typeof rawCount!=="number"&&(typeof rawCount!=="string"||!/^\d+$/.test(rawCount)))throw Error("OTEL_RESPONSE_INVALID");
    const rejected=Number(rawCount);
    if(!Number.isSafeInteger(rejected)||rejected<0||rejected>points.length)throw Error("OTEL_RESPONSE_INVALID");
    if(rejected===0)return;
    // OTLP counts histogram data points (groups), not individual observations.
    // A strict subset does not identify which groups were rejected. Never guess.
    if(rejected===points.length)return {accepted:0,rejected:batch.length,uncertain:0};
    return {accepted:0,rejected:0,uncertain:batch.length};
  }, {capacity:config.capacity,batchSize:config.batchSize,timeoutMs:config.timeoutMs});
}