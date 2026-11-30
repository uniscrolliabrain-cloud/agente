import {startKernelMetricsSink} from "./hooks.ts";
import {globalMetrics} from "../../metrics/registry.ts";
import {startOtelExporter,type OtelExporter} from "../events/exporters/otel.ts";
import {startSentryExporter} from "../events/exporters/sentry.ts";

type Role="api"|"task-worker"|"cognition-worker";
type Status="disabled"|"enabled"|"invalid_configuration";
type Exporter=OtelExporter;
const fields=["observed","received","accepted","exported","rejected","discarded","uncertain","queued","inFlight","transportInFlight","retained","capacity","filtered","sampledOut","invalid","overflow","timedOutBatches","failedBatches","invalidResults","partialBatches","lateSettlements"] as const;
function flag(value:string|undefined){
  if(value===undefined||value==="false"||value==="")return false;
  if(value==="true")return true;
  throw Error("TELEMETRY_FLAG_INVALID");
}
function number(env:NodeJS.ProcessEnv,key:string,fallback:number,min:number,max:number,integer=true){
  const raw=env[key];if(raw===undefined)return fallback;
  if(!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(raw))throw Error("TELEMETRY_CONFIG_INVALID");
  const n=Number(raw);
  if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isSafeInteger(n)))throw Error("TELEMETRY_CONFIG_INVALID");
  return n;
}
let running:ReturnType<typeof createProcessTelemetry>|undefined;
function createProcessTelemetry(role:Role,env:NodeJS.ProcessEnv,transport?:typeof fetch){
  const local=startKernelMetricsSink(globalMetrics);
  let exporter:Exporter|undefined,sentry:Exporter|undefined;
  let status:Status="disabled",sentryStatus:Status="disabled";
  try{
    if(flag(env.AGENTE_OTEL_ENABLED)){
      const endpoint=new URL(env.AGENTE_OTEL_METRICS_ENDPOINT??""),allowed=new URL(env.AGENTE_OTEL_ALLOWED_ORIGIN??"");
      if(allowed.protocol!=="https:"||allowed.origin!==endpoint.origin||allowed.username||allowed.password||allowed.pathname!=="/"||allowed.search||allowed.hash||
         endpoint.username||endpoint.password||endpoint.search||endpoint.hash||!endpoint.pathname.endsWith("/v1/metrics"))throw Error("OTEL_ORIGIN_DENIED");
      const token=env.AGENTE_OTEL_BEARER_TOKEN,basic=env.AGENTE_OTEL_BASIC_AUTH;
      if(token&&basic)throw Error("OTEL_AUTH_AMBIGUOUS");
      if(token&&!/^[A-Za-z0-9._~+\/=-]{1,4096}$/.test(token)||basic&&!/^[A-Za-z0-9+/]{1,4096}={0,2}$/.test(basic))
        throw Error("OTEL_AUTH_INVALID");
      exporter=startOtelExporter({endpoint:endpoint.toString(),serviceName:"agente."+role,
        headers:token?{Authorization:"Bearer "+token}:basic?{Authorization:"Basic "+basic}:undefined,transport,
        capacity:number(env,"AGENTE_OTEL_CAPACITY",1024,1,10000),
        batchSize:number(env,"AGENTE_OTEL_BATCH_SIZE",64,1,10000),
        timeoutMs:number(env,"AGENTE_OTEL_TIMEOUT_MS",5000,1,60000)});
      status="enabled";
    }
  }catch{status="invalid_configuration";console.warn("[telemetry] OTLP configuration rejected");}
  try{
    if(flag(env.AGENTE_SENTRY_ENABLED)){
      sentry=startSentryExporter({dsn:env.SENTRY_DSN??"",allowedOrigin:env.AGENTE_SENTRY_ALLOWED_ORIGIN??"",
        serviceName:"agente."+role,transport,capacity:number(env,"AGENTE_SENTRY_CAPACITY",256,1,10000),
        timeoutMs:number(env,"AGENTE_SENTRY_TIMEOUT_MS",5000,1,60000),
        sampleRate:number(env,"AGENTE_SENTRY_SAMPLE_RATE",0.1,0,1,false)});
      sentryStatus="enabled";
    }
  }catch{sentryStatus="invalid_configuration";console.warn("[telemetry] Sentry configuration rejected");}
  const providers=[{prefix:"agente_otel_",status,exporter},{prefix:"agente_sentry_",status:sentryStatus,exporter:sentry}] as const;
  for(const p of providers){
    for(const field of fields)globalMetrics.gauge(p.prefix+field.toLowerCase(),"Process-local telemetry "+field);
    for(const flag of ["enabled","config_invalid","stalled"])globalMetrics.gauge(p.prefix+flag,"Process-local telemetry "+flag);
  }
  function publishHealth(){
    for(const p of providers){
      const stats=p.exporter?.stats();
      for(const field of fields)globalMetrics.set(p.prefix+field.toLowerCase(),stats?.[field]??0);
      globalMetrics.set(p.prefix+"enabled",p.status==="enabled"&&!stats?.stopped?1:0);
      globalMetrics.set(p.prefix+"config_invalid",p.status==="invalid_configuration"?1:0);
      globalMetrics.set(p.prefix+"stalled",stats?.stalled?1:0);
    }
  }
  publishHealth();const timer=setInterval(publishHealth,1000);timer.unref();
  let stopped=false;
  return {role,status,sentryStatus,stats:()=>exporter?.stats(),sentryStats:()=>sentry?.stats(),publishHealth,stop(){
    if(stopped)return;
    stopped=true;clearInterval(timer);exporter?.stop();sentry?.stop();local.stop();publishHealth();
    // Do not register another flight while a cancelled exporter remains retained.
  },get stopped(){return stopped;}};
}
export function startProcessTelemetry(role:Role,env:NodeJS.ProcessEnv=process.env,transport?:typeof fetch){
  if(running){
    if(!running.stopped){
      if(running.role!==role)throw Error("TELEMETRY_ROLE_CONFLICT");
      return running;
    }
    if((running.stats()?.transportInFlight??0)||(running.sentryStats()?.transportInFlight??0))throw Error("TELEMETRY_TRANSPORT_STILL_RETAINED");
  }
  running=createProcessTelemetry(role,env,transport);
  return running;
}

/** Fresh process-only snapshot; never expose destinations or credentials. */
export function readProcessTelemetryHealth(){
  const current=running;
  if(!current)return null;
  return {scope:"process" as const,role:current.role,asOf:new Date().toISOString(),
    otlp:{status:current.status,stats:current.stats()??null},
    sentry:{status:current.sentryStatus,stats:current.sentryStats()??null},
    stopped:current.stopped,authority:"none" as const};
}
