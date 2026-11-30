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
  const session = { token: "synthetic-reused", mode: "live" } as const;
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
