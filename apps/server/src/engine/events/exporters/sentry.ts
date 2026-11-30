import {randomUUID} from "node:crypto";
import {startBatchTelemetrySink} from "../../observability/batch-sink.ts";

/** Minimal message-event transport, no SDK auto-instrumentation, stack, user,
 * request, baggage, breadcrumbs, attachments or business context.
 * Protocol: https://develop.sentry.dev/sdk/foundations/envelopes/ */
export function startSentryExporter(config:{
  dsn:string;allowedOrigin:string;serviceName:string;transport?:typeof fetch;
  capacity?:number;timeoutMs?:number;sampleRate?:number;
}){
  const dsn=new URL(config.dsn),allowed=new URL(config.allowedOrigin);
  if(dsn.protocol!=="https:"||allowed.protocol!=="https:"||allowed.origin!==dsn.origin||
    allowed.username||allowed.password||allowed.pathname!=="/"||allowed.search||allowed.hash||
    !/^[a-zA-Z0-9]{1,128}$/.test(dsn.username)||dsn.password||dsn.search||dsn.hash||
    !/^\/(?:[A-Za-z0-9_-]+\/)*[0-9]+\/?$/.test(dsn.pathname))throw Error("SENTRY_DSN_INVALID");
  if(!/^agente\.(?:api|task-worker|cognition-worker)$/.test(config.serviceName))throw Error("SENTRY_SERVICE_INVALID");
  const parts=dsn.pathname.replace(/\/$/,"").split("/");
  const project=parts.pop();
  const endpoint=dsn.origin+parts.join("/")+"/api/"+project+"/envelope/";
  const send=config.transport??fetch;
  return startBatchTelemetrySink(async(batch,signal)=>{
    const sample=batch[0]!;
    const event_id=randomUUID().replace(/-/g,""),timestamp=new Date().toISOString();
    const event=JSON.stringify({event_id,timestamp,platform:"node",level:"error",
      message:"Agente technical observation: "+sample.stage+" / "+sample.status,
      tags:{service:config.serviceName,stage:sample.stage,status:sample.status},
      fingerprint:["agente-technical",sample.stage,sample.status]});
    const envelope=JSON.stringify({event_id,dsn:dsn.toString(),sent_at:timestamp})+"\n"+
      JSON.stringify({type:"event",length:Buffer.byteLength(event,"utf8")})+"\n"+event+"\n";
    const response=await send(endpoint,{method:"POST",headers:{"Content-Type":"application/x-sentry-envelope"},
      body:envelope,signal,redirect:"error"});
    void response.body?.cancel().catch(()=>{});
    if(response.status!==200)throw Error("SENTRY_EXPORT_FAILED");
    signal.throwIfAborted();
  },{capacity:config.capacity??256,batchSize:1,timeoutMs:config.timeoutMs,statusFilter:["failed","unknown"],sampleRate:config.sampleRate??0.1});
}
