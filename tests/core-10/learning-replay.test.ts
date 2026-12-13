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
  // Los ids de patron son un hash de dueno y plan: se buscan por tipo y empresa.
  const only=(t:string,k:string)=>{const v=[...rows.entries()].filter(([key])=>{const [tt,kk]=JSON.parse(key);return tt===t&&kk===k;}).map(([,v])=>v);assert.equal(v.length,1,`${t}/${k}`);return v[0];};
  return {db, rows, only, observer:new LearningObserver(db as never)};
}
const input=(id="p",tenantId="A"):Observation=>({tenantId,goal:{id:"g",tenantId,owner:"o",title:"Cita"},plan:{id,tenantId,owner:"o",goalId:"g",version:1,steps:[{id:"s",capabilityId:"read_workspace"}]},outcome:{status:"achieved",verified:true,evidence:[{id:"ev-"+id,kind:"observation"}],metrics:[],summary:"ok"}} as unknown as Observation);
test("replay of one observation cannot manufacture five successes",async()=>{
 const {observer,rows,only}=fixture();
 for(let i=0;i<5;i++)await observer.observe(input());
 assert.equal(only("A","learning-patterns").successCount,1);
 assert.equal([...rows.keys()].filter(k=>k.includes("learning-facts")).length,1);
 assert.equal([...rows.keys()].filter(k=>k.includes("procedural-learning")).length,0);
 for(let i=2;i<=5;i++)await observer.observe(input("p"+i));
 assert.equal(only("A","learning-patterns").successCount,5);
 assert.equal(only("A","procedural-learning").status,"proposed");
});
test("same plan ID in different tenants does not share learning admission",async()=>{
 const {observer,only}=fixture();
 await observer.observe(input("p","A"));await observer.observe(input("p","B"));
 for(const t of ["A","B"])assert.equal(only(t,"learning-patterns").successCount,1);
});
