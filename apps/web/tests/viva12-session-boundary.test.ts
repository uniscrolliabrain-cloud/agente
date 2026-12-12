import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { apiFetch, captureSession, clearSession, getSession, setSession, subscribeToSessionChanges } from "../src/api/client.ts";
import { streamChat } from "../src/api/chat.ts";

function mockBrowser(t: TestContext) {
  const storage = new Map<string, string>();
  const values = {
    window: new EventTarget(),
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
  };
  for (const [key, value] of Object.entries(values)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
}

test("a previous session's 401 cannot close the current session", async (t) => {
  mockBrowser(t);
  t.mock.method(globalThis, "fetch", async () => {
    setSession({ token: "synthetic-next", mode: "live",tenantId:"B" });
    return new Response(null, { status: 401 });
  });
  setSession({ token: "synthetic-previous", mode: "live",tenantId:"A" });
  await assert.rejects(apiFetch("/api/workspaces"), { status: 409 });
  assert.equal(getSession()?.token, "synthetic-next");
});

test("logout invalidates the old stream even when the same token is restored", async (t) => {
  mockBrowser(t);
  const session = { token: "synthetic-reused", mode: "live", tenantId:"A" } as const;
  setSession(session);
  const captured = captureSession();
  let invalidations = 0;
  const unsubscribe = subscribeToSessionChanges(() => { invalidations += 1; });
  try {
    t.mock.method(globalThis, "fetch", async () => {
      clearSession();
      setSession(session);
      return new Response("data: {\"type\":\"TEXT_MESSAGE_CONTENT\",\"delta\":\"old\"}\n\n");
    });
    const events: unknown[] = [];
    await assert.rejects(streamChat({ threadId: "thread", runId: "run", messages: [] },
      (event) => events.push(event), new AbortController().signal), { status: 409 });
    assert.equal(captured.isCurrent(), false);
    assert.equal(invalidations, 2);
    assert.deepEqual(events, []);
  } finally {
    unsubscribe();
  }
});

test("same-token company change rejects late workspace response",async t=>{
  mockBrowser(t);
  setSession({token:"same",mode:"live",tenantId:"A"});
  const before=captureSession();
  t.mock.method(globalThis,"fetch",async(_path:unknown,init:RequestInit)=>{
    assert.equal(new Headers(init.headers).get("X-Tenant-Id"),"A");
    setSession({token:"same",mode:"live",tenantId:"B"});
    return new Response("[]",{headers:{"Content-Type":"application/json","X-Tenant-Id":"A"}});
  });
  await assert.rejects(apiFetch("/api/workspaces"),{status:409});
  assert.equal(before.isCurrent(),false);
  assert.equal(getSession()?.tenantId,"B");
});
test("missing and foreign tenant response headers fail closed; denied response never becomes a fixture",async t=>{
  mockBrowser(t);
  setSession({token:"live",mode:"live",tenantId:"A"});
  let status=200,tenant:string|null=null,calls=0;
  t.mock.method(globalThis,"fetch",async()=>{
    calls++;
    return new Response("{}",{status,headers:{"Content-Type":"application/json",...(tenant?{"X-Tenant-Id":tenant}:{})}});
  });
  await assert.rejects(apiFetch("/api/views/resolve"),{status:409});
  tenant="B";await assert.rejects(apiFetch("/api/views/resolve"),{status:409});
  tenant="A";assert.deepEqual(await apiFetch("/api/views/resolve"),{});
  status=403;await assert.rejects(apiFetch("/api/views/resolve"),{status:403});
  await assert.rejects(apiFetch("/api/workspaces?tenantId=B"),{status:403});
  await assert.rejects(apiFetch("/api/workspaces",{headers:{"x-tenant-id":"B"}}),{status:403});
  assert.equal(calls,4);
});
test("storage event invalidates generations even if token and tenant return to their previous values",t=>{
  mockBrowser(t);
  setSession({token:"same",mode:"live",tenantId:"A"});
  const captured=captureSession();
  let calls=0;
  const a=subscribeToSessionChanges(()=>{calls++;});
  const b=subscribeToSessionChanges(()=>{calls++;});
  try{
    const event=Object.assign(new Event("storage"),{key:"agente_auth"});
    window.dispatchEvent(event);
    assert.equal(captured.isCurrent(),false);
    assert.equal(calls,2);
  }finally{a();b();}
});
test("cancelled and unbound workspace requests cannot publish data",async t=>{
  mockBrowser(t);
  setSession({token:"live",mode:"live"});
  let calls=0;
  t.mock.method(globalThis,"fetch",async()=>{calls++;return new Response("{}");});
  await assert.rejects(apiFetch("/api/workspaces"),{status:403});
  setSession({token:"live",mode:"live",tenantId:"A"});
  const controller=new AbortController();controller.abort();
  await assert.rejects(apiFetch("/api/workspaces",{signal:controller.signal}),{name:"AbortError"});
  assert.equal(calls,0);
});
test("synthetic mode rejects a different workspace or tenant without calling the live backend",async t=>{
  mockBrowser(t);
  setSession({token:"demo:interfaz",mode:"sample"});
  let calls=0;
  t.mock.method(globalThis,"fetch",async()=>{calls++;return new Response("{}");});
  await assert.rejects(apiFetch("/api/workspaces/nonexistent"));
  await assert.rejects(apiFetch("/api/workspaces?tenantId=live"),{status:403});
  assert.equal(calls,0);
});

test("view envelope cannot cross tenant, workspace, view or source even with permission bit",async t=>{
  mockBrowser(t);
  const {requireSessionView}=await import("../src/api/workspaces.ts");
  const now=new Date().toISOString();
  const raw={id:"hubspot:default",tenantId:"A",workspaceId:"hubspot",
    spec:{kind:"table",title:"Table",columns:[],rows:[]},provenance:[{source:"workspace"}],
    freshness:{generatedAt:now,stale:true},permissions:{canView:true,canAct:[]},
    source:{provider:"workspace",workspaceId:"hubspot"},generatedAt:now};
  const session={token:"live",mode:"live" as const,tenantId:"A"};
  assert.equal(requireSessionView(raw,session,{workspaceId:"hubspot",viewId:"default"}).id,raw.id);
  for(const changed of [{...raw,tenantId:"B"},{...raw,id:"hubspot:other"},{...raw,source:{...raw.source,provider:"interfaz"}},
    {...raw,permissions:{canView:false,canAct:[]}},{...raw,spec:null}]){
    assert.throws(()=>requireSessionView(changed,session,{workspaceId:"hubspot",viewId:"default"}));
  }
  assert.throws(()=>requireSessionView(raw,session,{workspaceId:"gmail"}));
  assert.throws(()=>requireSessionView(raw,session,{entityId:"missing"}));
});


import {readDossier,askObserver,validateTelemetryHealth,validateDossierResult,setObserverConsent} from "../src/api/observer.ts";
const observerOrigin={threadId:"thread",runId:"run",inputEventId:"event"};
const observerDossier={corpus:observerOrigin,authority:"none",evidence:{inputEventId:"event",runKey:"run-key",coverage:"partial",authority:"none"},
  dossier:{schemaVersion:"1.0",sourceDigest:"a".repeat(64),coverage:"partial",authority:"none",modelAnswerClassification:"unverified-interpretation",statements:[],gaps:[]}};
test("Observer late response cannot cross same-token company switch",async t=>{
  mockBrowser(t);setSession({token:"same",mode:"live",tenantId:"A"});
  t.mock.method(globalThis,"fetch",async(_path:unknown,init:RequestInit)=>{
    assert.equal(new Headers(init.headers).get("X-Tenant-Id"),"A");
    setSession({token:"same",mode:"live",tenantId:"B"});
    return new Response(JSON.stringify(observerDossier),{headers:{"Content-Type":"application/json","X-Tenant-Id":"A"}});
  });
  await assert.rejects(readDossier(observerOrigin,new AbortController().signal),{status:409});
});
test("Observer demo never reaches live inference or local private dossier",async t=>{
  mockBrowser(t);setSession({token:"demo:interfaz",mode:"sample"});
  let calls=0;t.mock.method(globalThis,"fetch",async()=>{calls++;return new Response("{}");});
  await assert.rejects(readDossier(observerOrigin,new AbortController().signal),{status:403});
  await assert.rejects(askObserver(observerOrigin,"observer","question",new AbortController().signal),{status:403});
  assert.equal(calls,0);
});
test("diagnostic client checks exact corpus and rejects unauthorized presentation",()=>{
  assert.equal(validateDossierResult(observerDossier,observerOrigin).authority,"none");
  assert.throws(()=>validateDossierResult(observerDossier,{...observerOrigin,runId:"other"}));
  assert.throws(()=>validateDossierResult({...observerDossier,dossier:{...observerDossier.dossier,authority:"write"}},observerOrigin));
});
test("diagnostic consent and ask preserve explicit purpose and reject wrong returned purpose",async t=>{
  mockBrowser(t);setSession({token:"live",mode:"live",tenantId:"A"});
  t.mock.method(globalThis,"fetch",async(path:unknown,init:RequestInit)=>{
    const body=JSON.parse(String(init.body));
    assert.equal(body.purpose,"observer");
    const result=String(path).endsWith("/consent")?{enabled:true,purpose:"observer-semantic",corpus:observerOrigin,expiresAt:new Date(Date.now()+60000).toISOString()}:
      {...observerDossier,purpose:"observer-semantic",answer:"answer",messageId:"message"};
    return new Response(JSON.stringify(result),{headers:{"Content-Type":"application/json","X-Tenant-Id":"A"}});
  });
  const signal=new AbortController().signal;
  await assert.rejects(setObserverConsent(observerOrigin,"observer",true,signal));
  await assert.rejects(askObserver(observerOrigin,"observer","question",signal));
});
test("exporter health never presents inconsistent counters as verified",()=>{
  const stats={observed:5,received:4,accepted:3,exported:1,rejected:1,discarded:0,uncertain:1,queued:1,inFlight:0,transportInFlight:1,retained:2,capacity:4,filtered:1,sampledOut:0,stalled:true,stopped:false};
  const health={scope:"process",role:"api",asOf:new Date().toISOString(),otlp:{status:"enabled",stats},sentry:{status:"disabled",stats:null},stopped:false,authority:"none"};
  assert.equal(validateTelemetryHealth(health).otlp.stats?.uncertain,1);
  assert.throws(()=>validateTelemetryHealth({...health,otlp:{status:"enabled",stats:{...stats,exported:2}}}));
  assert.throws(()=>validateTelemetryHealth({...health,scope:"tenant"}));
});

test("three companies use exact header and never accept foreign or missing scope",async t=>{
 mockBrowser(t);
 let responseTenant:string|null=null,calls=0;
 t.mock.method(globalThis,"fetch",async(_path:unknown,init:RequestInit)=>{
  calls++;assert.equal(new Headers(init.headers).get("X-Tenant-Id"),getSession()?.tenantId);assert.equal(init.cache,"no-store");assert.equal(init.redirect,"error");
  return new Response("{}",{headers:{"Content-Type":"application/json",...(responseTenant?{"X-Tenant-Id":responseTenant}:{})}});
 });
 for(const tenant of ["A","B","C"]){setSession({token:"same",mode:"live",tenantId:tenant});for(const path of ["/api/threads","/api/projects","/api/rag/sources","/api/files","/api/tasks","/api/actions","/api/company/members","/api/analytics/overview","/api/whatsapp/inbox"]){
 responseTenant=tenant;await apiFetch(path);responseTenant=null;await assert.rejects(apiFetch(path),{status:409});responseTenant="foreign";await assert.rejects(apiFetch(path),{status:409});
 }}
 const before=calls;await assert.rejects(apiFetch("/api/projects?tenantId=C&tenantId=A"),{status:403});await assert.rejects(apiFetch("/api/../auth/me"),{status:400});await assert.rejects(apiFetch("https://example.invalid/api/projects"),{status:400});assert.equal(calls,before);
});
test("chat rejects unbound and foreign SSE before delivering any delta",async t=>{
 mockBrowser(t);let calls=0;const events:unknown[]=[];
 t.mock.method(globalThis,"fetch",async(_path:unknown,init:RequestInit)=>{calls++;assert.equal(new Headers(init.headers).get("X-Tenant-Id"),"B");return new Response('data: {"type":"TEXT_MESSAGE_CONTENT","delta":"foreign"}\n\n',{headers:{"X-Tenant-Id":"A","Content-Type":"text/event-stream"}});});
 const run=()=>streamChat({threadId:"same",runId:"same",messages:[]},e=>events.push(e),new AbortController().signal);
 setSession({token:"same",mode:"live"});await assert.rejects(run(),{status:403});assert.equal(calls,0);
 setSession({token:"same",mode:"live",tenantId:"B"});await assert.rejects(run(),{status:409});assert.deepEqual(events,[]);
});

test("AG5 MT01: current and legacy demo tokens resolve canonical synthetic envelopes; live rejects them",async t=>{
 mockBrowser(t);
 const {requireSessionView,listWorkspaces,getWorkspaceDetail,getWorkspaceView}=await import("../src/api/workspaces.ts");
 const {DEMO_TOKEN,DEMO_TENANT_ID}=await import("../src/demo/tenant.ts");
 let calls=0;t.mock.method(globalThis,"fetch",async()=>{calls++;throw Error("unexpected network");});
 for(const token of [DEMO_TOKEN,"demo:interfaz"]){
  setSession({token,mode:"sample"});
  const catalog=await listWorkspaces();
  assert.ok(catalog.length);
  const detail=await getWorkspaceDetail(catalog[0]!.id);
  const viewId=detail.viewDefinitions[0]!.id;
  const view=await getWorkspaceView(detail.manifest.id,viewId);
  assert.equal(view.source.provider,DEMO_TENANT_ID);
  assert.equal(view.tenantId,DEMO_TENANT_ID);
  assert.throws(()=>requireSessionView(view,{token:"live",mode:"live",tenantId:DEMO_TENANT_ID}));
  assert.throws(()=>requireSessionView({...view,provenance:[{source:"workspace"}]},getSession()));
 }
 assert.equal(calls,0);
});

test("AG5 MT01: company overview rejects wrong payload tenant despite correct response header",async t=>{
 mockBrowser(t);
 const {getCompanyOverview}=await import("../src/api/company.ts");
 setSession({token:"live",mode:"live",tenantId:"A"});
 let tenant="B";
 t.mock.method(globalThis,"fetch",async()=>new Response(JSON.stringify({tenant:{id:tenant,name:"Company"}}),{headers:{"Content-Type":"application/json","X-Tenant-Id":"A"}}));
 await assert.rejects(getCompanyOverview(),/no coincide/);
 tenant="A";assert.equal((await getCompanyOverview()).tenant.id,"A");
});
test("AG5 MT01: presentation action requires exact item, freshness and callback",async()=>{
 const {presentationSpec,canPresentAction}=await import("../src/lib/view-presentation.ts");
 const {parseViewEnvelope}=await import("@agente/domain/view-envelope");
 const now="2026-12-12T10:00:00Z";
 const view=parseViewEnvelope({id:"ws:queue",tenantId:"A",workspaceId:"ws",spec:{kind:"queue",title:"Queue",items:[
 {id:"one",title:"One",status:"pending",actions:[{id:"approve",label:"Approve"},{id:"deny",label:"Deny"}]},
 {id:"two",title:"Two",status:"pending",actions:[]}]},provenance:[{source:"workspace"}],freshness:{generatedAt:now,sourceAsOf:now,stale:false},permissions:{canView:true,canAct:["approve"]},source:{provider:"workspace",workspaceId:"ws"},generatedAt:now});
 assert.ok(view);
 assert.equal(canPresentAction(view,"one","approve",true),true);
 assert.equal(canPresentAction(view,"two","approve",true),false);
 assert.equal(canPresentAction(view,"one","deny",true),false);
 assert.equal(canPresentAction(view,"one","approve",false),false);
 assert.equal(canPresentAction({...view,freshness:{...view.freshness,stale:true}},"one","approve",true),false);
 assert.equal(presentationSpec({...view,permissions:{canView:false,canAct:[]}},true),null);
});
