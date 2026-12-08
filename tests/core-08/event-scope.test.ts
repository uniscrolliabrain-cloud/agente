import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { StoreSink, StoreQuery } from "../../apps/server/src/engine/events/sinks/store.ts";
import type { SystemEvent } from "../../apps/server/src/engine/events/types.ts";
test("recent y aggregate usan clave física del tenant, no owner legacy",async()=>{
 const db=await createStore();
 try{
  const scoped=new TenantScopedStore(db,async()=>"A");
  const event={id:"a",tenantId:"A",owner:"alice",schemaVersion:"1.0",type:"task.created",emittedAt:new Date().toISOString(),source:{kind:"task",id:"t"},payload:{}} as SystemEvent;
  await new StoreSink(db).write({...event,id:"legacy",tenantId:"B"});
  await runInTenantScope({tenantId:"A",actorId:"alice"},async()=>{
   await new StoreSink(scoped).write(event);
   const query=new StoreQuery(scoped);
   assert.deepEqual((await query.recent("alice",{})).map(e=>e.id),["a"]);
   assert.deepEqual(await query.aggregate("alice",24),[{type:"task.created",count:1}]);
  });
  await assert.rejects(runInTenantScope({tenantId:"B",actorId:"alice"},()=>new StoreQuery(scoped).recent("alice",{})),/TENANT_STORAGE_SCOPE_MISMATCH/);
 }finally{await db.close();}
});
