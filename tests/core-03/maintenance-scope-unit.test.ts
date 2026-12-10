import assert from "node:assert/strict";
import { test } from "node:test";
import { AgentService } from "../../apps/server/src/engine/service.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import type { Store } from "../../apps/server/src/db.ts";
import { currentTenantScope, runInTenantScope } from "../../apps/server/src/tenant-scope.ts";

test("physical discovery includes unseen tenants after restart, and scopes request scans", async () => {
  const values = [{owner:"A:shared",value:{id:"a",status:"queued"}},{owner:"B:shared",value:{id:"b",status:"queued"}}];
  const raw = {
    scan: async () => values,
    scanByStatus: async () => values,
    scanByOwnerPrefix: async (_kind:string,prefix:string) => values.filter(r=>r.owner.startsWith(prefix)),
    scanByStatusWithCursor: async (_kind:string,_statuses:string[],_limit:number,_at?:string,_id?:string,prefix?:string) => values.filter(r=>!prefix||r.owner.startsWith(prefix)),
    put: async (_owner:string,_kind:string,v:unknown)=>v,
  } as unknown as Store;
  const db = new TenantScopedStore(raw,async()=>currentTenantScope()?.tenantId??"A");
  await db.put("shared","tasks",{id:"a",status:"queued"});
  assert.deepEqual((await db.scanByStatusWithTenant("tasks",["queued"])).map(r=>r.tenantId),["A","B"]);
  assert.deepEqual((await db.scanWithTenant("tasks")).map(r=>r.tenantId),["A","B"]);
  await runInTenantScope({tenantId:"B",actorId:"shared"},async()=>{
    assert.deepEqual((await db.scanByStatusWithTenant("tasks",["queued"])).map(r=>r.tenantId),["B"]);
    assert.deepEqual((await db.scanWithTenant("tasks")).map(r=>r.tenantId),["B"]);
  });
});

test("maintenance keeps both companies separate and rejects contradictory or unpartitioned rows", async () => {
  const seen:string[]=[];
  const now=new Date().toISOString();
  const old="2001-01-01T00:00:00Z";
  const row=(tenantId:string|null,value:Record<string,unknown>)=>({tenantId,owner:"shared",value});
  const rows:Record<string,ReturnType<typeof row>[]> = {
    actions:[row("B",{id:"expire",expiresAt:old}),row("A",{id:"active",expiresAt:"2099-01-01T00:00:00Z"}),row("B",{id:"bad",tenantId:"A",expiresAt:old}),row(null,{id:"legacy",expiresAt:old})],
    tasks:[row("B",{id:"task",tenantId:"B",status:"queued"})],
    monitors:[row("B",{id:"monitor",status:"active"})],
    "rag-chunks":[row("A",{embedding:null}),row("B",{embedding:null}),row("B",{embedding:[]})],
    memories:[row("A",{id:"m"}),row("B",{id:"m"}),row("B",{id:"m2"})],
    ideas:[row("B",{id:"idea",status:"accepted",taskId:"missing"})],
    "agent-settings":[row("B",{id:"identity",lastIdeasAt:old})],
  };
  const mark=(operation:string)=>seen.push(operation+":"+currentTenantScope()?.tenantId);
  const db={
    scanByStatusWithTenant:async(kind:string)=>rows[kind]??[],
    scanWithTenant:async(kind:string)=>rows[kind]??[],
    recoverInterruptedActions:async()=>{},
    compareAndSwap:async(_o:string,_k:string,id:string)=>{mark("expire-"+id);return {};},
    get:async()=>null, put:async()=>{},purgeOlderThan:async()=>0,
  };
  const agent=Object.assign(Object.create(AgentService.prototype),{
    db,capabilityMode:"published",actions:{reconcileDispatchIntents:async()=>0},
    memory:{retryMissingEmbeddings:async()=>mark("embedding"),dedupMemories:async()=>mark("memory")},
    collectActiveTenants:async()=>[],publishOutcome:async()=>mark("publish"),
    activateMonitor:async()=>mark("monitor"),decideIdea:async()=>mark("idea"),
    refreshIdeas:async()=>mark("refresh"),evaluateSopTriggers:async()=>{},
    runMetaLoop:async()=>{},runConsolidateLoop:async()=>{},
  }) as {maintain():Promise<void>};
  await agent.maintain();
  assert.deepEqual(seen.sort(),["expire-expire:B","publish:B","monitor:B","embedding:A","embedding:B","memory:A","memory:B","refresh:B"].sort());
  assert.equal(currentTenantScope(),undefined);
  void now;
});

test("maintainTenant does not resolve a secondary owner back to the primary company",async()=>{
  const seen:string[]=[];
  const agent=Object.assign(Object.create(AgentService.prototype),{
    db:{scanByPrefix:async()=>[{owner:"shared",value:{id:"identity"}}]},
    tenantService:{tenantIdFor:async()=>"A"},
    maintainOwner:async(owner:string)=>seen.push(owner+":"+currentTenantScope()?.tenantId),
  }) as {maintainTenant(tenantId:string):Promise<void>};
  await agent.maintainTenant("B");
  assert.deepEqual(seen,["shared:B"]);
});
