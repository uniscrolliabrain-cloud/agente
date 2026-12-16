import {test} from "node:test";
import assert from "node:assert/strict";
import {startNotificationsConsumer,recoverNotifications} from "../apps/server/src/engine/events/consumers/notifications.ts";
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

import {TenantScopedStore} from "../apps/server/src/db-tenant.ts";
import {currentTenantScope} from "../apps/server/src/tenant-scope.ts";
import type {EventBus} from "../apps/server/src/engine/events/bus.ts";

test("durable recovery resumes after projection failure and keeps tenant partition",async()=>{
 const rows=new Map<string,Record<string,unknown>>();
 let fail=true;
 const raw={recordsRls:false,async get(owner:string,kind:string,id:string){return rows.get(JSON.stringify([owner,kind,id]))??null;},async put(owner:string,kind:string,row:Record<string,unknown>){rows.set(JSON.stringify([owner,kind,row.id]),row);return row;},async insertIfAbsent(owner:string,kind:string,row:Record<string,unknown>){if(fail&&row.eventId==="event-2")throw Error("fixture projection failure");const k=JSON.stringify([owner,kind,row.id]);if(rows.has(k))return null;rows.set(k,row);return row;}} as unknown as Store;
 const db=new TenantScopedStore(raw,async()=>currentTenantScope()!.tenantId);
 const events: SystemEvent[]=["event-1","event-2"].map((id,i)=>({id,seq:i+1,schemaVersion:"1.0",tenantId:"tenant-a",owner:"same-owner",type:"action.outcome_unknown",source:{kind:"action",id:"a"},emittedAt:"2026-12-16T00:00:00Z",payload:{title:"Uncertain"}}));
 const bus:Pick<EventBus,"replayTenant">={async replayTenant(tenant,filter,handler){const page=events.filter(e=>e.tenantId===tenant).slice(filter.sinceId?events.findIndex(e=>e.id===filter.sinceId)+1:0);for(const e of page)await handler(e);return page.length;}};
 await assert.rejects(recoverNotifications(db,bus,"tenant-a"),/fixture projection failure/);
 assert.equal(rows.size,1);
 fail=false;
 assert.equal(await recoverNotifications(db,bus,"tenant-a"),2);
 assert.equal(await recoverNotifications(db,bus,"tenant-a"),0);
 assert.equal(await recoverNotifications(db,bus,"tenant-b"),0);
 assert.equal(rows.size,3);
 assert.ok(rows.has(JSON.stringify(["tenant-a:same-owner","notifications","bus-notif-event-1"])));
 assert.ok(rows.has(JSON.stringify(["tenant-a:same-owner","notifications","bus-notif-event-2"])));
});
