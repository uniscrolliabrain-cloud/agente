import { test } from "node:test";
import assert from "node:assert/strict";
import { LearningObserver, type Observation } from "../../apps/server/src/engine/learning/observer.ts";

function fixture() {
  const rows = new Map<string, any>();
  const db = {
    transaction: async (fn: (tx: any) => Promise<void>) => fn(db),
    nextSequence: async () => 1,
    get: async (t: string,k: string,id: string) => structuredClone(rows.get(JSON.stringify([t,k,id])) ?? null),
    put: async (t: string,k: string,v: {id:string}) => {rows.set(JSON.stringify([t,k,v.id]),structuredClone(v));return v;},
    insertIfAbsent: async (t: string,k: string,v: {id:string}) => {const key=JSON.stringify([t,k,v.id]);if(rows.has(key))return null;rows.set(key,structuredClone(v));return v;},
  };
  return {db, rows, observer:new LearningObserver(db as never)};
}
const input=(id="p",tenantId="A"):Observation=>({tenantId,goal:{id:"g",tenantId,owner:"o",title:"Cita"},plan:{id,tenantId,owner:"o",goalId:"g",version:1,steps:[{id:"s",capabilityId:"read_workspace"}]},outcome:{status:"achieved",verified:true,evidence:[{id:"ev-"+id}],metrics:[],summary:"ok"}} as unknown as Observation);
test("replay of one observation cannot manufacture five successes",async()=>{
 const {observer,db,rows}=fixture();
 for(let i=0;i<5;i++)await observer.observe(input());
 assert.equal((await db.get("A","learning-patterns","pattern-read_workspace")).successCount,1);
 assert.equal([...rows.keys()].filter(k=>k.includes("learning-facts")).length,1);
 assert.equal([...rows.keys()].filter(k=>k.includes("procedural-learning")).length,0);
 for(let i=2;i<=5;i++)await observer.observe(input("p"+i));
 assert.equal((await db.get("A","learning-patterns","pattern-read_workspace")).successCount,5);
 assert.equal((await db.get("A","procedural-learning","proc-read_workspace")).status,"proposed");
});
test("same plan ID in different tenants does not share learning admission",async()=>{
 const {observer,db}=fixture();
 await observer.observe(input("p","A"));await observer.observe(input("p","B"));
 for(const t of ["A","B"])assert.equal((await db.get(t,"learning-patterns","pattern-read_workspace")).successCount,1);
});


test("learning failure retains unknown cause and does not expose provider error",async()=>{
 const {observer,rows}=fixture();const x=input();
 x.outcome={...x.outcome,status:"failed",verified:false,summary:"provider error private detail"};
 await observer.observe(x);await observer.observe(x);
 const lessons=[...rows.entries()].filter(([k])=>k.includes("failure-lessons")).map(([,v])=>v);
 assert.equal(lessons.length,1);assert.equal(lessons[0].cause,"unknown");assert.equal(lessons[0].occurrences,1);
 assert.ok(!JSON.stringify(lessons).includes("private detail"));
});
