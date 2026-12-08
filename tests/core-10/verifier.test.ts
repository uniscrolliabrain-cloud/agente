import {test} from "node:test";
import assert from "node:assert/strict";
import {DeterministicVerifier} from "../../apps/server/src/engine/verification/verifier.ts";
import type {Goal,Outcome} from "../../packages/domain/src/index.ts";
const goal={successCriteria:[{id:"c",key:"count",kind:"count",operator:"!=",value:0}]} as Goal;
const outcome={status:"achieved",metrics:[{key:"count",value:1}],evidence:[],verified:false,summary:"test"} as Outcome;
test("invalid numeric inputs fail closed",async()=>{
 const v=new DeterministicVerifier();
 for(const value of [null,"",false,"1"]){
 assert.equal((await v.verify({...goal,successCriteria:[{...goal.successCriteria[0],value}]},outcome)).verified,false);
 }
 assert.equal((await v.verify(goal,{...outcome,metrics:[{key:"count",value:NaN}]})).verified,false);
});
test("failed outcome and ambiguous metrics cannot verify",async()=>{
 const v=new DeterministicVerifier();
 assert.equal((await v.verify(goal,{...outcome,status:"failed"})).verified,false);
 assert.equal((await v.verify(goal,{...outcome,metrics:[{key:"count",value:1},{key:"count",value:0}]})).verified,false);
});
