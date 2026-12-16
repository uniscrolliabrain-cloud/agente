import { test } from "node:test";
import assert from "node:assert/strict";
import type { Store } from "../../../apps/server/src/db.ts";
import type { HumanTurnJournal } from "../../../apps/server/src/engine/cognition/v2/human-turns.ts";
import { JournalBridgeSource } from "../../../apps/server/src/engine/transversal/bridge/journal-source.ts";
import type { BridgeInput } from "../../../apps/server/src/engine/transversal/bridge/index.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
const identity={tenantId:"tenant-a",actorId:"actor-a",owner:"owner-a"} as CognitiveIdentity;
const input:BridgeInput={threadId:"thread-a",budgetBytes:6000,receipt:{receiptId:"r",proposalId:"p",decisionId:"d",tenantId:"tenant-a",threadId:"thread-a",from:{kind:"default"},to:{kind:"persona",personaId:"ana"},revisionBefore:0,revisionAfter:1,state:"applied",appliedAt:"2026-12-16T00:00:00Z"}};
const good={event_id:"e",run_id:"run",persona_id:"laia",state:"completed",receipt_id:"receipt",revoked:false};
function fixture(options:{changed?:boolean;denied?:boolean;revokedLater?:boolean}={}) {
 let calls=0;
 const db={
  async withRecordsTenant(tenant:string,fn:()=>Promise<unknown>){assert.equal(tenant,identity.tenantId);return fn()},
  async rawQuery(sql:string,params:unknown[]){
   assert.deepEqual(params,["tenant-a","owner-a","actor-a","thread-a","ana"]);
   assert.match(sql,/e\.tenant=\$1/);assert.match(sql,/r\.actor=\$3/);
   assert.match(sql,/e\.event->'payload'->>'threadId'=\$4/);
   return [good,{...good,event_id:"e2",run_id:"revoked",revoked:true},{...good,event_id:"e3",run_id:"pending",state:"accepted",receipt_id:null}];
  }
 } as unknown as Store;
 const journal={
  async resolve(_identity:CognitiveIdentity,_thread:string,event:string){assert.equal(event,"e");return {payload:{runId:"run",text:"mensaje humano"}}},
  async readCompletedResponse(){calls++;if(options.revokedLater&&calls>1)return null;return {response:options.changed&&calls>1?"alterado":"respuesta",receipt:{id:"receipt"}}}
 } as unknown as Pick<HumanTurnJournal,"resolve"|"readCompletedResponse">;
 return new JournalBridgeSource(db,journal,async()=>!options.denied);
}
test("adaptador: parámetros de aislamiento y exclusión de revocados e incompletos (dobles)",async()=>{
 const result=await fixture().read(identity,input);
 assert.equal(result.segments.length,2);
 assert.deepEqual(result.omitted,[{sourceRunId:"revoked",reason:"revoked"},{sourceRunId:"pending",reason:"not_completed"}]);
});
test("adaptador: cambios o revocación durante lectura fallan cerrados",async()=>{
 await assert.rejects(fixture({changed:true}).read(identity,input),/BRIDGE_ORIGIN_CHANGED/);
 await assert.rejects(fixture({revokedLater:true}).read(identity,input),/BRIDGE_ORIGIN_CHANGED/);
});
test("adaptador: transferencia no autorizada",async()=>{
 await assert.rejects(fixture({denied:true}).read(identity,input),/BRIDGE_RECEIPT_NOT_AUTHORIZED/);
});
