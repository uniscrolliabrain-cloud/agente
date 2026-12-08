import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { eventsRoutes } from "../../apps/server/src/events-routes.ts";
import { EventBus } from "../../apps/server/src/engine/events/bus.ts";
import { globalSubscribers } from "../../apps/server/src/engine/events/subscriber.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { createStore } from "../../apps/server/src/db.ts";
import type { SystemEvent } from "../../apps/server/src/engine/events/types.ts";
test("SSE filtra tenant y libera suscripción al cancelar lector",async()=>{
 const db=await createStore();
 const app=new Hono<{Variables:{owner:string}}>();
 app.use("*",async(c,next)=>{c.set("owner","alice");return runInTenantScope({tenantId:"A",actorId:"alice"},next);});
 app.route("/",eventsRoutes(new EventBus(db)));
 const abort=new AbortController();
 try{
  const before=globalSubscribers.count();
  const response=await app.request("/stream",{signal:abort.signal});
  const reader=response.body!.getReader();
  await reader.read();
  const event={id:"wrong",tenantId:"B",owner:"alice",type:"task.created",schemaVersion:"1.0",emittedAt:new Date().toISOString(),source:{kind:"task",id:"t"},payload:{}} as SystemEvent;
  globalSubscribers.publish(event);
  globalSubscribers.publish({...event,id:"right",tenantId:"A"});
  const chunk=await reader.read();
  assert.match(new TextDecoder().decode(chunk.value),/"right"/);
  await reader.cancel();
  assert.equal(globalSubscribers.count(),before);
 }finally{abort.abort();await db.close();}
});
