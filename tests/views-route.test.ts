import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { ALL_WORKSPACES } from "../packages/workspaces/src/index.ts";
import { WorkspaceModuleRegistry } from "../apps/server/src/engine/workspaces/registry.ts";
import { WorkspaceDispatcher } from "../apps/server/src/engine/workspaces/dispatcher.ts";
import { viewsRoutes } from "../apps/server/src/routes/views.ts";
import { findWorkspaceView,workspacesRoutes } from "../apps/server/src/routes/workspaces.ts";
import {runInTenantScope} from "../apps/server/src/tenant-scope.ts";
import {parseViewEnvelope} from "../packages/domain/src/view-envelope.ts";
import type {WorkspaceModule,WorkspaceContext} from "../packages/workspaces/src/contracts/index.ts";

const store = {
  get: async () => null,
  put: async <T extends { id: string }>(_owner: string, _kind: string, value: T) => value,
  list: async () => [],
  insertIfAbsent: async () => null,
  remove: async () => {},
};

test("POST /api/views/resolve returns a workspace envelope", async () => {
  const hubspot = ALL_WORKSPACES.find((workspace) => workspace.manifest.id === "hubspot");
  assert.ok(hubspot);
  const registry = new WorkspaceModuleRegistry();
  registry.register(hubspot);
  const dispatcher = new WorkspaceDispatcher({ db: store as never },{authorizeRead:async()=>true});
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string; actorId:string } } }>();
  app.use("*", async (c, next) => {
    c.set("owner", "owner-1");
    c.set("ctx", { tenantId: "tenant-1",actorId:"owner-1" });
    await runInTenantScope({tenantId:"tenant-1",actorId:"owner-1"},next);
  });
  app.route("/api/views", viewsRoutes(registry, dispatcher));

  const response = await app.request("/api/views/resolve", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ workspaceId: "hubspot" }),
  });
  assert.equal(response.status, 200);
  const body = (await response.json()) as {
    view: { spec: { kind: string }; tenantId: string; source: { workspaceId?: string } };
  };
  assert.equal(body.view.tenantId, "tenant-1");
  assert.equal(body.view.source.workspaceId, "hubspot");
  assert.equal(body.view.spec.kind, "table");
});

test("a workspace view request with unknown intent does not serve the default data", async () => {
  const hubspot = ALL_WORKSPACES.find((workspace) => workspace.manifest.id === "hubspot");
  assert.ok(hubspot);
  const registry = new WorkspaceModuleRegistry();
  registry.register(hubspot);
  const dispatcher = new WorkspaceDispatcher({ db: store as never },{authorizeRead:async()=>true});
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string; actorId:string } } }>();
  app.use("*", async (c, next) => {
    c.set("owner", "owner-1");
    c.set("ctx", { tenantId: "tenant-1",actorId:"owner-1" });
    await runInTenantScope({tenantId:"tenant-1",actorId:"owner-1"},next);
  });
  app.route("/api/views", viewsRoutes(registry, dispatcher));
  const response = await app.request("/api/views/resolve", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ workspaceId: "hubspot", intent: "una vista que no existe" }),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { view: null });
});

test("workspace view matching abstains on ambiguity and whitespace", () => {
  const view = { kind: "table", query: "invoices.list" } as const;
  const first = { ...view, actions: [], id: "issued", title: "Facturas emitidas", intent: "facturas emitidas" };
  const second = { ...view, actions: [], id: "pending", title: "Facturas pendientes", intent: "facturas pendientes" };
  const views = [first, second];
  assert.equal(findWorkspaceView(views, "facturas"), undefined);
  assert.equal(findWorkspaceView(views, "  "), undefined);
  assert.equal(findWorkspaceView(views, "  Ver facturas pendientes  "), second);
  assert.equal(findWorkspaceView(views, undefined), first);
});


test("all workspace catalogue endpoints reject missing, mismatched or revoked membership",async()=>{
  const registry=new WorkspaceModuleRegistry();registry.registerAll(ALL_WORKSPACES);
  let active=true;
  const dispatcher=new WorkspaceDispatcher({db:store as never},{authorizeRead:async()=>active});
  const app=new Hono<{Variables:{owner:string;tenantId?:string;ctx:{tenantId:string;actorId:string}}}>();
  app.use("*",async(c,next)=>{
    c.set("owner","owner-1");
    const mode=c.req.header("x-fixture");
    if(mode!=="missing")c.set("ctx",{tenantId:"tenant-1",actorId:mode==="actor"?"other":"owner-1"});
    if(mode==="tenant")c.set("tenantId","tenant-2");
    await runInTenantScope({tenantId:mode==="scope"?"tenant-2":"tenant-1",actorId:"owner-1"},next);
  });
  app.route("/api/workspaces",workspacesRoutes(registry,dispatcher));
  app.route("/api/views",viewsRoutes(registry,dispatcher));
  for(const path of ["/api/workspaces","/api/workspaces/hubspot","/api/workspaces/hubspot/capabilities","/api/workspaces/hubspot/views","/api/workspaces/hubspot/events"]){
    for(const mode of ["missing","actor","tenant","scope"])
      assert.equal((await app.request(path,{headers:{"x-fixture":mode}})).status,403);
    assert.equal((await app.request(path)).status,200);
    active=false;assert.equal((await app.request(path)).status,403);active=true;
  }
  const command=await app.request("/api/workspaces/hubspot/command",{method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({id:"cmd",command:"crm.upsert_lead"})});
  assert.equal(command.status,503);
  const mixed=await app.request("/api/workspaces/hubspot/query",{method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({id:"q",workspaceId:"gmail",query:"hubspot.empty"})});
  assert.equal(mixed.status,403);
  const legacy=await app.request("/api/views/resolve",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({intent:"lead"})});
  assert.equal(legacy.status,503);
});
test("dispatcher prevents direct commands, query writes, foreign owners, namespace overlap and forged rows",async()=>{
  const base=ALL_WORKSPACES.find(m=>m.manifest.id==="hubspot")!;
  let writes=0,reads=0,commands=0;
  const db={...store,list:async()=>{reads++;return [];},put:async <T extends {id:string}>(_owner:string,_kind:string,value:T)=>{writes++;return value;}};
  const ctx:WorkspaceContext={workspaceId:"hubspot",tenantId:"tenant-1",owner:"owner-1",actorId:"owner-1",actorKind:"user",permissions:[],correlationId:"req"};
  const envelope={id:"q",workspaceId:"hubspot",query:"test",version:1,parameters:{},limit:50};
  const dispatcher=new WorkspaceDispatcher({db:db as never},{authorizeRead:async()=>true,workspaceIds:()=>["hubspot","hubspot-extra"]});
  const module:WorkspaceModule={...base,commands:{test:{commandId:"test",version:1,handle:async()=>{commands++;return {status:"ok"};}}},
    queries:{test:{queryId:"test",version:1,handle:async()=>({status:"empty",items:[]})}}};
  const run=<T>(fn:()=>Promise<T>)=>runInTenantScope({tenantId:"tenant-1",actorId:"owner-1"},fn);
  const result=await run(()=>dispatcher.dispatchCommand(module,ctx,{id:"cmd",workspaceId:"hubspot",command:"test",version:1,payload:{}}));
  assert.equal(result.reason,"WORKSPACE_GOVERNED_COMMAND_REQUIRED");assert.equal(commands,0);
  const withQuery=(handle:WorkspaceModule["queries"][string]["handle"]):WorkspaceModule=>({...module,queries:{test:{queryId:"test",version:1,handle}}});
  await assert.rejects(run(()=>dispatcher.dispatchQuery(withQuery(async(s)=>{await s.db.put("owner-1","ws-hubspot-test",{id:"x"});return {status:"empty",items:[]};}),ctx,envelope)),/WORKSPACE_QUERY_READ_ONLY/);
  for(const [owner,kind] of [["other","ws-hubspot-test"],["owner-1","credentials"],["owner-1","ws-hubspot-extra-test"]])
    await assert.rejects(run(()=>dispatcher.dispatchQuery(withQuery(async(s)=>{await s.db.list(owner!,kind!);return {status:"empty",items:[]};}),ctx,envelope)),/WORKSPACE_QUERY_SCOPE_DENIED/);
  await assert.rejects(run(()=>dispatcher.dispatchQuery(withQuery(async()=>({status:"ok",items:[{tenantId:"other"}]})),ctx,envelope)),/WORKSPACE_QUERY_RESULT_SCOPE_INVALID/);
  assert.equal(writes,0);assert.equal(reads,0);
  assert.equal((await dispatcher.dispatchQuery(module,ctx,envelope)).status,"forbidden");
  assert.equal((await run(()=>dispatcher.dispatchQuery(module,ctx,envelope))).status,"empty");
});
test("view envelope fails closed on missing permission, false freshness or mixed source",()=>{
  const now=new Date().toISOString();
  const base={id:"view",tenantId:"tenant-1",workspaceId:"hubspot",spec:{kind:"table",title:"Table",columns:[],rows:[]},
    provenance:[{source:"workspace"}],freshness:{generatedAt:now},permissions:{},source:{provider:"workspace",workspaceId:"hubspot"},generatedAt:now};
  const view=parseViewEnvelope(base);
  assert.equal(view?.permissions.canView,false);assert.equal(view?.freshness.stale,true);
  assert.equal(parseViewEnvelope({...base,source:{provider:"workspace",workspaceId:"gmail"}}),null);
  assert.equal(parseViewEnvelope({...base,freshness:{generatedAt:now,stale:false}}),null);
  assert.equal(parseViewEnvelope({...base,permissions:{canView:false,canAct:["write"]}}),null);
});

test("mounted views endpoint serves only an exact authorized entity result", async () => {
  const normalized = new WorkspaceModuleRegistry();
  normalized.register(ALL_WORKSPACES.find(m => m.manifest.id === "hubspot")!);
  const original = normalized.get("hubspot")!;
  const declaration = original.views[0]!;
  assert.ok(declaration);
  const handler = original.queries[declaration.query]!;
  assert.ok(handler);
  const module: WorkspaceModule = {
    ...original,
    queries: {
      ...original.queries,
      [declaration.query]: {
        ...handler,
        handle: async (_services, _context, envelope) => {
          const id = envelope.parameters.entityId;
          if (id === "missing") return { status: "empty", items: [], total: 0 };
          if (id === "foreign") return { status: "forbidden", items: [] };
          const row = { id: "entity-1", name: "Authorized entity", tenantId: "tenant-1" };
          if (id === "aggregate") return { status: "ok", items: [{ ...row, id }], total: 2 };
          if (id === "paged") return { status: "ok", items: [{ ...row, id }], nextCursor: "next" };
          return { status: "ok", items: [row], total: 1 };
        },
      },
    },
  };
  const registry = new WorkspaceModuleRegistry();
  registry.register(module);
  let active = true;
  const dispatcher = new WorkspaceDispatcher({ db: store as never }, { authorizeRead: async () => active });
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string; actorId: string } } }>();
  app.use("*", async (c, next) => {
    c.set("owner", "owner-1");
    c.set("ctx", { tenantId: "tenant-1", actorId: "owner-1" });
    await runInTenantScope({ tenantId: "tenant-1", actorId: "owner-1" }, next);
  });
  app.route("/api/views", viewsRoutes(registry, dispatcher));
  const resolve = (entityId: string) => app.request("/api/views/resolve", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ workspaceId: module.manifest.id, viewId: declaration.id, entityId }),
  });
  const positive = await resolve("entity-1");
  assert.equal(positive.status, 200);
  const served = parseViewEnvelope((await positive.json() as { view: unknown }).view);
  assert.equal(served?.source.entityId, "entity-1");
  assert.equal(served?.tenantId, "tenant-1");
  assert.equal(served?.permissions.canView, true);
  assert.deepEqual(served?.permissions.canAct, []);
  for (const id of ["missing", "other", "aggregate", "paged", " "]) {
    const response = await resolve(id);
    assert.equal(response.status, 422, id);
    const body = await response.json() as { view?: unknown };
    assert.equal(body.view, undefined);
  }
  assert.equal((await resolve("foreign")).status, 403);
  active = false;
  assert.equal((await resolve("entity-1")).status, 403);
});
