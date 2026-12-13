import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../../apps/server/src/db.ts";
import {LearningObserver,type Observation} from "../../apps/server/src/engine/learning/observer.ts";
test("unverified achievements do not become facts or SOP proposals",async()=>{
 const db=await createStore();
 try{
 const observer=new LearningObserver(db);
 const input={tenantId:"A",goal:{id:"g",tenantId:"A",owner:"o",title:"Cita"},plan:{id:"p",tenantId:"A",owner:"o",goalId:"g",steps:[{id:"s",capabilityId:"read_workspace"}]},outcome:{status:"achieved",verified:false,evidence:[],metrics:[],summary:"unconfirmed"}} as unknown as Observation; // fixture parcial: el observer solo lee estos campos
 for(let i=0;i<5;i++) await observer.observe(input);
 assert.equal((await db.list("A","learning-facts")).length,0);
 assert.equal((await db.list("A","procedural-learning")).length,0);
 const patterns=await db.list<{successCount:number}>("A","learning-patterns");
 assert.equal(patterns.length,1);
 assert.equal(patterns[0]!.successCount,0);
 }finally{await db.close();}
});
