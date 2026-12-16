import {test} from "node:test";
import assert from "node:assert/strict";
import {startNotificationsConsumer} from "../apps/server/src/engine/events/consumers/notifications.ts";
import {globalSubscribers} from "../apps/server/src/engine/events/subscriber.ts";
import type {Store} from "../apps/server/src/db.ts";
import type {SystemEvent} from "../apps/server/src/engine/events/types.ts";
test("notification projection retains tenant, recipient and causal event identity",async()=>{
 const rows=new Map<string,Record<string,unknown>>();
 let disabled:string[]=[];
 const db={recordsRls:false,async get(){return {disabled};},async insertIfAbsent(_owner:string,_kind:string,row:Record<string,unknown>){if(rows.has(String(row.id)))return false;rows.set(String(row.id),row);return true;}} as unknown as Store;
 const handle=startNotificationsConsumer(["fixture-owner"],db);
 try{
 const e:SystemEvent={id:"fixture-event",schemaVersion:"1.0",tenantId:"fixture-tenant",owner:"fixture-owner",type:"action.outcome_unknown",source:{kind:"action",id:"a"},emittedAt:new Date().toISOString(),correlationId:"corr",causationId:"cause",payload:{title:"Uncertain"}};
 globalSubscribers.publish(e);globalSubscribers.publish(e);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(rows.size,1);
 const row=rows.get("bus-notif-fixture-event")!;
 assert.equal(row.tenantId,e.tenantId);assert.equal(row.assignedTo,e.owner);assert.equal(row.eventId,e.id);assert.equal(row.causationId,"cause");
 disabled=[e.type];globalSubscribers.publish({...e,id:"disabled"});
 await new Promise(resolve=>setImmediate(resolve));assert.equal(rows.size,1);
 }finally{handle.stop();}
});
