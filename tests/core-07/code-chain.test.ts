import { test } from "node:test";
import assert from "node:assert/strict";
import { parseChain, chainEvidence, recoverChain } from "../../apps/web/src/workspaces/code-v1/adapters/CodeChain.ts";
const run="00000000-0000-4000-8000-000000000001";
const predecessor="00000000-0000-4000-8000-000000000002";
const turns=[{sessionId:"alpha",id:run}];
const ready=[{eventId:run+":bridge_exit",kind:"progress"},{eventId:run+":chain_ready",kind:"progress"}];
test("chains are bounded and nonempty",()=>{
 assert.deepEqual(parseChain(" first \n---\n second "),["first","second"]);
 for(const input of ["one","one\n---\n ",Array(9).fill("step").join("\n---\n"),"x".repeat(32001)+"\n---\ny"])assert.throws(()=>parseChain(input),/CHAIN_INVALID_PROMPTS/);
});
test("only exact successful terminal evidence permits next step",()=>{
 assert.equal(chainEvidence("alpha",run,turns,ready,false),"ready");
 assert.equal(chainEvidence("alpha",run,turns,ready,true),"waiting");
 assert.equal(chainEvidence("beta",run,turns,ready,false),"blocked");
 assert.equal(chainEvidence("alpha",predecessor,turns,ready,false),"blocked");
 assert.equal(chainEvidence("alpha",run,turns,ready.slice(0,1),false),"blocked");
 assert.equal(chainEvidence("alpha",run,turns,[...ready,{eventId:run+":bridge_cancelled",kind:"progress"}],false),"blocked");
 assert.equal(chainEvidence("alpha",run,turns,[...ready,{eventId:run+":exit",kind:"failed"}],false),"blocked");
 assert.equal(chainEvidence("alpha",run,[...turns,{sessionId:"alpha",id:predecessor}],ready,false),"blocked");
});
test("recover scoped chain data but never restore consent or invalid cursor",()=>{
 const value={prompts:["one","two"],sessionId:"alpha",checkout:"agente",model:"m",engine:"pi",index:0,runId:null,predecessor,status:"paused"};
 assert.deepEqual(recoverChain({...value,consent:true,auto:true}),value);
 assert.equal(recoverChain({...value,index:2}),null);
 assert.equal(recoverChain({...value,sessionId:"../beta"}),null);
 assert.equal(recoverChain({...value,predecessor:"invalid"}),null);
 assert.equal(recoverChain({...value,status:"ready"}),null);
 assert.equal(recoverChain({...value,runId:run,status:"waiting"})?.runId,run);
});
