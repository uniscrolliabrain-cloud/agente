import assert from "node:assert/strict";
import {test} from "node:test";
import {setTimeout as delay} from "node:timers/promises";
import {startOtelExporter} from "../apps/server/src/engine/events/exporters/otel.ts";
import {startSentryExporter} from "../apps/server/src/engine/events/exporters/sentry.ts";
import {startProcessTelemetry} from "../apps/server/src/engine/observability/lifecycle.ts";
import {observeKernel} from "../apps/server/src/engine/observability/hooks.ts";
import {globalMetrics} from "../apps/server/src/metrics/registry.ts";

const privateObservation={stage:"runtime.result" as const,status:"failed" as const,durationMs:12,
  correlationId:"PRIVATE_CORRELATION",capabilityId:"PRIVATE_CAPABILITY",errorClass:"PRIVATE_SECRET",prompt:"PRIVATE_PROMPT"};
async function until(predicate:()=>boolean){
  for(let i=0;i<1000;i++){if(predicate())return;await delay(2);}
  assert.fail("telemetry condition did not settle");
}
const config={endpoint:"https://collector.example/v1/metrics",serviceName:"agente.api",capacity:8,batchSize:8,timeoutMs:1000};

test("OTLP groups observations, bounds cardinality and does not expose business identifiers",async()=>{
  let body:unknown;
  const transport:typeof fetch=async(url,init)=>{
    assert.equal(String(url),config.endpoint);assert.equal(init?.redirect,"error");
    body=JSON.parse(String(init?.body));
    return new Response("{}",{status:200});
  };
  const exporter=startOtelExporter({...config,transport});
  try{
    observeKernel(privateObservation);observeKernel(privateObservation);
    observeKernel({...privateObservation,status:"ok",durationMs:2});
    await until(()=>exporter.stats().exported===3);
    const payload=body as {resourceMetrics:{scopeMetrics:{metrics:{histogram:{dataPoints:{count:string;bucketCounts:string[]}[]}}[]}[]}[]};
    const points=payload.resourceMetrics[0]!.scopeMetrics[0]!.metrics[0]!.histogram.dataPoints;
    assert.equal(points.length,2);
    assert.deepEqual(points.map(p=>p.count),["2","1"]);
    assert.equal(points[0]!.bucketCounts.reduce((n,x)=>n+Number(x),0),2);
    assert.equal(JSON.stringify(body).includes("PRIVATE_"),false);
  }finally{exporter.stop();}
});

test("OTLP partial data-point rejection never guesses which individual samples were accepted",async()=>{
  for(const [response,rejected,uncertain,exported] of [
    [{partialSuccess:{rejectedDataPoints:"1"}},0,3,0],
    [{partialSuccess:{rejectedDataPoints:"2"}},3,0,0],
    [{partialSuccess:{rejectedDataPoints:"0",errorMessage:"warning"}},0,0,3],
    [{partialSuccess:{rejectedDataPoints:"3"}},0,3,0],
    [{partialSuccess:{rejectedDataPoints:"bad"}},0,3,0],
    [null,0,3,0],
  ] as const){
    const exporter=startOtelExporter({...config,transport:async()=>new Response(JSON.stringify(response),{status:200})});
    try{
      observeKernel(privateObservation);observeKernel(privateObservation);observeKernel({...privateObservation,status:"ok"});
      await until(()=>exporter.stats().queued===0&&exporter.stats().transportInFlight===0);
      assert.equal(exporter.stats().discarded,rejected);
      assert.equal(exporter.stats().uncertain,uncertain);
      assert.equal(exporter.stats().exported,exported);
    }finally{exporter.stop();}
  }
});
test("OTLP 429 and 503 stay uncertain with no retries; credentials and redirects constrained",async()=>{
  for(const status of [429,503]){
    let calls=0;
    const exporter=startOtelExporter({...config,transport:async()=>{calls++;return new Response("secret error",{status});}});
    try{
      observeKernel(privateObservation);await until(()=>exporter.stats().uncertain===1);
      await delay(10);assert.equal(calls,1);
    }finally{exporter.stop();}
  }
  assert.throws(()=>startOtelExporter({...config,headers:{"X-Private":"secret"}}),/OTEL_HEADER_DENIED/);
  assert.throws(()=>startOtelExporter({...config,endpoint:"http://collector.example/v1/metrics"}),/OTEL_ENDPOINT_INVALID/);
});

test("Sentry sends only sampled technical failure messages in a bounded envelope",async()=>{
  let body="",destination="";
  const exporter=startSentryExporter({dsn:"https://publickey@sentry.example/42",allowedOrigin:"https://sentry.example",
    serviceName:"agente.api",sampleRate:1,transport:async(url,init)=>{
      destination=String(url);body=String(init?.body);assert.equal(init?.redirect,"error");
      return new Response("{}",{status:200});
    }});
  try{
    observeKernel({...privateObservation,status:"ok"});observeKernel(privateObservation);
    await until(()=>exporter.stats().exported===1);
    assert.equal(destination,"https://sentry.example/api/42/envelope/");
    const [header,item,event]=body.trimEnd().split("\n");
    const payload=JSON.parse(event!);
    assert.equal(JSON.parse(header!).event_id,payload.event_id);
    assert.equal(JSON.parse(item!).length,Buffer.byteLength(event!));
    assert.deepEqual(payload.tags,{service:"agente.api",stage:"runtime.result",status:"failed"});
    assert.equal(body.includes("PRIVATE_"),false);
    assert.equal(payload.exception,undefined);assert.equal(payload.user,undefined);
    assert.equal(exporter.stats().filtered,1);
    assert.equal(exporter.stats().observed,2);
  }finally{exporter.stop();}
});
test("Sentry disabled sampling and origin denial produce no transport",async()=>{
  let calls=0;
  const cfg={dsn:"https://publickey@sentry.example/42",allowedOrigin:"https://sentry.example",serviceName:"agente.api",
    sampleRate:0,transport:async()=>{calls++;return new Response("{}");}};
  const exporter=startSentryExporter(cfg);
  try{
    observeKernel(privateObservation);assert.equal(exporter.stats().sampledOut,1);
    assert.equal(exporter.stats().received,0);assert.equal(calls,0);
  }finally{exporter.stop();}
  assert.throws(()=>startSentryExporter({...cfg,allowedOrigin:"https://other.example"}),/SENTRY_DSN_INVALID/);
});

test("lifecycle defaults disabled, isolates invalid configuration, exposes only aggregate health and does not duplicate registration",async()=>{
  let calls=0;
  const transport:typeof fetch=async()=>{calls++;return new Response("{}");};
  const disabled=startProcessTelemetry("api",{},transport);
  assert.equal(disabled.status,"disabled");assert.equal(disabled.sentryStatus,"disabled");disabled.stop();
  const invalid=startProcessTelemetry("api",{AGENTE_OTEL_ENABLED:"true",AGENTE_OTEL_METRICS_ENDPOINT:"https://collector.example/v1/metrics",
    AGENTE_OTEL_ALLOWED_ORIGIN:"https://other.example",AGENTE_SENTRY_ENABLED:"yes"},transport);
  assert.equal(invalid.status,"invalid_configuration");assert.equal(invalid.sentryStatus,"invalid_configuration");invalid.stop();
  const env={AGENTE_OTEL_ENABLED:"true",AGENTE_OTEL_METRICS_ENDPOINT:config.endpoint,
    AGENTE_OTEL_ALLOWED_ORIGIN:"https://collector.example",AGENTE_SENTRY_ENABLED:"true",SENTRY_DSN:"https://publickey@sentry.example/42",
    AGENTE_SENTRY_ALLOWED_ORIGIN:"https://sentry.example",AGENTE_SENTRY_SAMPLE_RATE:"1"};
  const live=startProcessTelemetry("api",env,transport);
  try{
    assert.equal(startProcessTelemetry("api",env,transport),live);
    assert.throws(()=>startProcessTelemetry("task-worker",env,transport),/TELEMETRY_ROLE_CONFLICT/);
    observeKernel(privateObservation);
    await until(()=>live.stats()?.exported===1&&live.sentryStats()?.exported===1);
    live.publishHealth();
    const rendered=globalMetrics.renderAggregate();
    assert.match(rendered,/agente_otel_exported 1/);assert.match(rendered,/agente_sentry_exported 1/);
    assert.equal(rendered.includes("sentry.example"),false);
    assert.equal(calls,2);
  }finally{live.stop();}
});
