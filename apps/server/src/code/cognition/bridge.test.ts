import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createCodeBridge } from "../bridge.ts";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { join } from "node:path";
import { writeControls } from "../control.ts";

const token = "test-token-not-a-real-secret-0123456789";
const models = { pi: "vendor/model-a", opencode: "openrouter/vendor/model-b" };
const auth = { Authorization: "Bearer " + token, "Content-Type": "application/json" };

describe("private CODE bridge", () => {
  it("denies unauthenticated API requests", async () => {
    const app = createCodeBridge(token, models);
    assert.equal((await app.request("/health")).status, 401);
    assert.equal((await app.request("/models", { headers: { Authorization: "Bearer wrong" } })).status, 401);
  });
  it("exposes only configured model names, never credentials", async () => {
    const app = createCodeBridge(token, models, ["vendor/model-c"]);
    const response = await app.request("/models", { headers: auth });
    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.deepEqual(payload.models, ["vendor/model-a", "vendor/model-b", "vendor/model-c"]);
    assert.equal(payload.provider, "openrouter");
    assert.equal(typeof payload.configured, "boolean");
    assert.equal(Object.keys(payload).sort().join(","), "configured,defaults,models,provider");
  });
  it("rejects malformed or arbitrary engine requests before spawning", async () => {
    const app = createCodeBridge(token, models);
    for (const body of [
      { sessionId: "../other", checkout: "agente", engine: "pi", prompt: "test" },
      { sessionId: "s1", checkout: "agente", engine: "shell", prompt: "test" },
      { sessionId: "s1", checkout: "agente", engine: "pi", prompt: "test", args: ["--anything"] },
    ]) {
      const response = await app.request("/runs", { method: "POST", headers: auth, body: JSON.stringify(body) });
      assert.equal(response.status, 400);
    }
  });
  it("reports the provider as configured exactly when the process key is present", async () => {
    const saved = process.env.OPENROUTER_API_KEY;
    try {
      delete process.env.OPENROUTER_API_KEY;
      const absent = createCodeBridge(token, models);
      assert.equal((await (await absent.request("/models", { headers: auth })).json()).configured, false);
      process.env.OPENROUTER_API_KEY = "synthetic-not-a-real-key";
      const present = createCodeBridge(token, models);
      assert.equal((await (await present.request("/models", { headers: auth })).json()).configured, true);
    } finally {
      if (saved === undefined) delete process.env.OPENROUTER_API_KEY;
      else process.env.OPENROUTER_API_KEY = saved;
    }
  });
  it("fails closed on missing bridge configuration", () => {
    assert.throws(() => createCodeBridge("", models), /CODE_BRIDGE_CONFIG_REQUIRED/);
    assert.throws(() => createCodeBridge(token, { pi: "", opencode: "vendor/model" }), /CODE_BRIDGE_CONFIG_REQUIRED/);
  });
});

it("rejects disabled bridge operations before touching engines or tmux",async()=>{
 const root=await mkdtemp(join(tmpdir(),"code-bridge-control-"));
 const previous=process.env.CODE_STATE_ROOT;
 process.env.CODE_STATE_ROOT=root;
 try{
  await writeControls(root,{engineRuns:false,terminal:false,sprints:false});
  const app=createCodeBridge(token,models);
  const post=(path:string,body:unknown)=>app.request(path,{method:"POST",headers:auth,body:JSON.stringify(body)});
  assert.equal((await app.request("/controls")).status,401);
  assert.equal((await app.request("/sprint")).status,401);
  assert.equal((await post("/runs",{sessionId:"test",checkout:"agente",engine:"pi",prompt:"test"})).status,403);
  assert.equal((await post("/terminal/open",{checkout:"agente"})).status,403);
  assert.equal((await post("/terminal/input",{text:"test",key:"Enter"})).status,403);
  await writeControls(root,{engineRuns:true,terminal:false,sprints:false});
  assert.equal((await post("/runs",{sessionId:"test",checkout:"agente",engine:"pi",prompt:"test",sprint:{minutes:20,maxTurns:2,continuation:"next"}})).status,403);
 }finally{
  if(previous===undefined)delete process.env.CODE_STATE_ROOT;else process.env.CODE_STATE_ROOT=previous;
  await rm(root,{recursive:true,force:true});
 }
});


it("recovers accepted turns and stops automatic continuation at its turn limit",async t=>{
 const root=await mkdtemp(join(tmpdir(),"code-bridge-receipt-"));
 const state=join(root,"state"), repos=join(root,"repos"), bin=join(root,"bin");
 t.after(()=>rm(root,{recursive:true,force:true}));
 const env={
  CODE_STATE_ROOT:state,CODE_REPOS_ROOT:repos,CODE_ALLOWED_CHECKOUT:"agente",
  OPENROUTER_API_KEY:"synthetic-not-a-real-key",PATH:bin+":"+process.env.PATH,
  CODE_SANDBOX_REQUIRED:"0",CODE_SANDBOX_LAUNCHER:undefined,
 };
 const saved=new Map(Object.keys(env).map(key=>[key,process.env[key]]));
 for(const [key,value] of Object.entries(env)){
  if(value===undefined)delete process.env[key];else process.env[key]=value;
 }
 t.after(()=>{for(const [key,value] of saved){if(value===undefined)delete process.env[key];else process.env[key]=value;}});
 await Promise.all([mkdir(join(repos,"agente"),{recursive:true}),mkdir(bin)]);
 await writeFile(join(bin,"tmux"),"#!/bin/sh\necho 'no server running' >&2\nexit 1\n",{mode:0o755});
 await writeFile(join(bin,"pi"),"#!/bin/sh\nsleep 0.1\nprintf '%s\\n%s' '{\"type\":\"session\",\"id\":\"01a23434-4b91-73c3-9b4c-06144a6d1d77\"}' '{\"type\":\"text\",\"text\":\"fixture\"}'\n",{mode:0o755});
 await writeControls(state,{engineRuns:true,terminal:false,sprints:false});
 const first=createCodeBridge(token,models);
 const input={requestId:randomUUID(),sessionId:"session",checkout:"agente",engine:"pi",prompt:"fixture turn"};
 const send=(app:typeof first,body=input)=>app.request("/runs",{method:"POST",headers:auth,body:JSON.stringify(body)});
 const responses=await Promise.all([send(first),send(first)]);
 assert.ok(responses.some(response=>response.status===202),JSON.stringify(await Promise.all(responses.map(async response=>[response.status,await response.json()]))));
 assert.ok(responses.every(response=>response.status===202 || response.status===409));
 const staleCancel=await first.request("/sessions/session/cancel",{
  method:"POST",headers:auth,body:JSON.stringify({runId:randomUUID()}),
 });
 assert.equal(staleCancel.status,409);
 assert.equal((await staleCancel.json()).error,"code_run_changed");
 for(let attempts=0;attempts<100;attempts++){
  const health=await (await first.request("/health",{headers:auth})).json();
  if(!health.activeSession)break;
  await delay(50);
 }
 const health=await (await first.request("/health",{headers:auth})).json();
 assert.equal(health.activeSession,null);
 assert.equal(health.lastExit.runId,input.requestId);
 assert.equal(health.lastExit.code,0);
 const restarted=createCodeBridge(token,models);
 const replay=await send(restarted);
 assert.equal(replay.status,202);
 assert.equal(replay.headers.get("X-Code-Run-Id"),input.requestId);
 assert.deepEqual(await replay.json(),{accepted:true,sessionId:"session",runId:input.requestId,replayed:true});
 assert.equal((await send(restarted,{...input,prompt:"different payload"})).status,409);
 const turns=await (await restarted.request("/sessions/session/messages",{headers:auth})).json();
 assert.deepEqual(turns.map((turn:{id:string})=>turn.id),[input.requestId]);
 assert.ok(!("requestDigest" in turns[0]));
 const events=await (await restarted.request("/sessions/session/events",{headers:auth})).json();
 assert.ok(events.some((event:{eventId:string})=>event.eventId===input.requestId+":bridge_exit"));
 const output=await (await restarted.request("/sessions/session/output/"+input.requestId,{headers:auth})).json();
 assert.ok(output.records.length>0);

 const linked={...input,requestId:randomUUID(),afterRunId:input.requestId,prompt:"second"};
 assert.equal((await send(restarted,linked)).status,202);
 for(let i=0;i<100;i++){
  if(!(await (await restarted.request("/health",{headers:auth})).json()).activeSession)break;
  await delay(50);
 }
 assert.equal((await send(restarted,linked)).status,202);
 const stale={...linked,requestId:randomUUID()};
 assert.equal((await send(restarted,stale)).status,409);
 const chainTurns=await (await restarted.request("/sessions/session/messages",{headers:auth})).json();
 assert.deepEqual(chainTurns.map((t:{id:string})=>t.id),[input.requestId,linked.requestId]);
 const bounded={...input,sessionId:"bounded",requestId:randomUUID(),loop:true};
 assert.equal((await send(restarted,bounded)).status,202);
 let loop;
 for(let attempts=0;attempts<200;attempts++){
  loop=await (await restarted.request("/loop",{headers:auth})).json();
  if(loop.status!=="running")break;
  await delay(50);
 }
 assert.equal(loop?.status,"limit_reached");
 assert.equal(loop?.turn,12);
 const boundedTurns=await (await restarted.request("/sessions/bounded/messages",{headers:auth})).json();
 assert.equal(boundedTurns.length,12);
});

it("CODE_RUN_WATCHDOG_V1: a silent engine is stopped as a failure with its cause, and every run reports its timing",async t=>{
 const root=await mkdtemp(join(tmpdir(),"code-bridge-watchdog-"));
 const state=join(root,"state"), repos=join(root,"repos"), bin=join(root,"bin");
 t.after(()=>rm(root,{recursive:true,force:true}));
 const env={
  CODE_STATE_ROOT:state,CODE_REPOS_ROOT:repos,CODE_ALLOWED_CHECKOUT:"agente",
  OPENROUTER_API_KEY:"synthetic-not-a-real-key",PATH:bin+":"+process.env.PATH,
  CODE_SANDBOX_REQUIRED:"0",CODE_SANDBOX_LAUNCHER:undefined,CODE_RUN_IDLE_MS:"1500",
 };
 const saved=new Map(Object.keys(env).map(key=>[key,process.env[key]]));
 for(const [key,value] of Object.entries(env)){
  if(value===undefined)delete process.env[key];else process.env[key]=value;
 }
 t.after(()=>{for(const [key,value] of saved){if(value===undefined)delete process.env[key];else process.env[key]=value;}});
 await Promise.all([mkdir(join(repos,"agente"),{recursive:true}),mkdir(bin)]);
 await writeFile(join(bin,"tmux"),"#!/bin/sh\necho 'no server running' >&2\nexit 1\n",{mode:0o755});
 // The engine writes one line and then hangs without output.
 await writeFile(join(bin,"pi"),"#!/bin/sh\nprintf '%s\\n' '{\"type\":\"text\",\"text\":\"pensando\"}'\nexec sleep 60\n",{mode:0o755});
 await writeControls(state,{engineRuns:true,terminal:false,sprints:false});
 const app=createCodeBridge(token,models);
 const input={requestId:randomUUID(),sessionId:"silent",checkout:"agente",engine:"pi",prompt:"cuelga"};
 const started=Date.now();
 assert.equal((await app.request("/runs",{method:"POST",headers:auth,body:JSON.stringify(input)})).status,202);
 let health;
 for(let attempts=0;attempts<200;attempts++){
  health=await (await app.request("/health",{headers:auth})).json();
  if(!health.activeSession&&health.lastExit)break;
  await delay(50);
 }
 assert.equal(health.activeSession,null,"the Computer is free again");
 assert.ok(Date.now()-started<9000,"stopped by the idle watchdog, not by the engine");
 assert.equal(health.lastExit.timing.stoppedBy,"idle");
 assert.equal(typeof health.lastExit.timing.firstOutputMs,"number","first output is measured");
 const events=await (await app.request("/sessions/silent/events",{headers:auth})).json();
 const exit=events.find((event:{eventId:string})=>event.eventId===input.requestId+":bridge_exit");
 assert.ok(exit,"a watchdog stop is an exit, not a human cancellation");
 assert.equal(exit.kind,"failed");
 const denied=await app.request("/runs",{method:"POST",headers:auth,body:JSON.stringify({...input,requestId:randomUUID(),afterRunId:input.requestId})});
 assert.equal(denied.status,409);
 assert.equal((await denied.json()).error,"chain_not_confirmed");
 assert.match(exit.message,/no output for 2 s|no output for 1 s/);
 assert.ok(!events.some((event:{eventId:string})=>event.eventId===input.requestId+":bridge_cancelled"));
});

it("Plan is a text-only inference with a validated model, never a run",async t=>{
 const root=await mkdtemp(join(tmpdir(),"code-plan-"));
 const prior={CODE_STATE_ROOT:process.env.CODE_STATE_ROOT,OPENROUTER_API_KEY:process.env.OPENROUTER_API_KEY};
 t.after(async()=>{
  for(const [key,value] of Object.entries(prior)) if(value===undefined)delete process.env[key];else process.env[key]=value;
  await rm(root,{recursive:true,force:true});
 });
 process.env.CODE_STATE_ROOT=root;
 process.env.OPENROUTER_API_KEY="fixture";
 const model="qwen/qwen3-coder-next";
 const app=createCodeBridge(token,models,[model]);
 const plan={engine:"pi",model,prompt:"Revisa el cambio"};
 const post=(body:unknown)=>app.request("/plan",{method:"POST",headers:auth,body:JSON.stringify(body)});
 const calls:string[]=[];
 t.mock.method(globalThis,"fetch",async (_url:unknown,init:RequestInit)=>{
  calls.push(String(init.body));
  return Response.json({id:"test",model,created:1,object:"chat.completion",choices:[{index:0,finish_reason:"stop",message:{role:"assistant",content:"Propuesta"}}]});
 });
 assert.equal((await post({...plan,loop:true})).status,400);
 assert.equal((await post({...plan,attachments:[]})).status,400);
 assert.equal((await post({...plan,model:"unlisted"})).status,403);
 assert.equal(calls.length,0);
 const response=await post(plan);
 assert.equal(response.status,200);
 assert.deepEqual(await response.json(),{text:"Propuesta"});
 assert.equal(calls.length,1);
 assert.equal(JSON.parse(calls[0]!).tools,undefined);
 assert.equal(JSON.parse(calls[0]!).messages[1].content,plan.prompt);
 assert.deepEqual(await (await app.request("/chats",{headers:auth})).json(),[]);
 assert.equal((await (await app.request("/health",{headers:auth})).json()).activeSession,null);
});
