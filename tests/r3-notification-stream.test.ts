import {test} from "node:test";
import assert from "node:assert/strict";
import {Hono} from "hono";
import {notificationsStreamRoutes} from "../apps/server/src/notifications-stream.ts";
import type {AgentService} from "../apps/server/src/engine/service.ts";
import {currentTenantScope} from "../apps/server/src/tenant-scope.ts";

test("SSE delivers stable IDs from tenant-scoped pages and stops on cancel", {timeout:12000}, async()=>{
  let calls=0;
  const rows=[
    {id:"visible",tenantId:"tenant-a",assignedTo:"alice"},
    {id:"other-tenant",tenantId:"tenant-b",assignedTo:"alice"},
    {id:"other-recipient",tenantId:"tenant-a",assignedTo:"bob"}
  ].map(data=>({data:{...data,title:"fixture",body:"fixture",read:false,createdAt:"2026-12-16T00:00:00Z"},updatedAt:"2026-12-16T00:00:00.000000Z"}));
  const service={db:{async listPaged(owner:string,kind:string){
    calls++;
    assert.equal(owner,"alice");
    assert.equal(kind,"notifications");
    assert.equal(currentTenantScope()?.tenantId,"tenant-a");
    return rows;
  }}} as unknown as AgentService;
  const app=new Hono<{Variables:{owner:string}}>();
  app.use("*",async(c,next)=>{c.set("owner","alice");await next();});
  app.route("/notifications",notificationsStreamRoutes(service,{tenantIdFor:async()=>"tenant-a"},undefined,async()=>true));
  const response=await app.request("/notifications/stream");
  assert.equal(response.status,200);
  const reader=response.body!.getReader();
  try{
    const decoder=new TextDecoder();
    const ready=await reader.read();
    assert.match(decoder.decode(ready.value),/event: ready/);
    const item=await reader.read();
    const frame=decoder.decode(item.value);
    assert.match(frame,/id: visible\n/);
    assert.match(frame,/event: notification/);
    assert.doesNotMatch(frame,/other-tenant|other-recipient/);
    assert.equal(calls,1);
  }finally{await reader.cancel();}
  const before=calls;
  await new Promise(resolve=>setTimeout(resolve,3200));
  assert.equal(calls,before);
});

test("SSE revocation during page read prevents delivery", {timeout:8000}, async()=>{
  let authorized=true;
  const service={db:{async listPaged(){
    authorized=false;
    return [{data:{id:"private",tenantId:"tenant-a",assignedTo:"alice"},updatedAt:"2026-12-16T00:00:00Z"}];
  }}} as unknown as AgentService;
  const app=new Hono<{Variables:{owner:string}}>();
  app.use("*",async(c,next)=>{c.set("owner","alice");await next();});
  app.route("/notifications",notificationsStreamRoutes(service,{tenantIdFor:async()=>"tenant-a"},undefined,async()=>authorized));
  const response=await app.request("/notifications/stream");
  const reader=response.body!.getReader();
  try{
    const decoder=new TextDecoder();
    assert.match(decoder.decode((await reader.read()).value),/event: ready/);
    const frame=decoder.decode((await reader.read()).value);
    assert.match(frame,/event: revoked/);
    assert.doesNotMatch(frame,/private/);
    assert.equal((await reader.read()).done,true);
  }finally{await reader.cancel();}
});
