import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { runProcedure } from "../../apps/server/src/engine/authority/procedure.ts";
import { RuntimeStepFailure } from "../../apps/server/src/engine/execution/outcome.ts";
import type { Procedure } from "../../packages/domain/src/kernel-contracts.ts";

const procedure: Procedure = {schemaVersion:2,id:"fixture",version:1,name:"Fixture",steps:[
  {id:"optional",capabilityId:"fixture",input:{},required:false},
  {id:"next",capabilityId:"fixture",input:{},required:true},
]};

describe("procedure optional step runtime fence",()=>{
  for(const failure of [new Error("unclassified"),new RuntimeStepFailure("reconcile","reconcile"),Object.assign(new Error("accepted"),{outcome:"accepted"}),Object.assign(new Error("adapter declaration alone"),{outcome:"failed_without_effect"})]){
    it("stops without checkpoint on "+failure.message,async()=>{
      const calls:string[]=[];
      await assert.rejects(runProcedure(procedure,{},{
        start:0,results:{},runStep:async step=>{calls.push(step.id);throw failure;},
        checkpoint:async()=>{calls.push("checkpoint");},
      }), (error: unknown) => error === failure);
      assert.deepEqual(calls, ["optional"]);
    });
  }
  it("allows positively fenced retry-safe failure to skip optional step",async()=>{
    const checkpoints:number[]=[];
    const result=await runProcedure(procedure,{},{
      start:0,results:{},runStep:async step=>{
        if(step.id==="optional")throw new RuntimeStepFailure("no dispatch","retry_safe");
        return {value:"confirmed"};
      },checkpoint:async next=>{checkpoints.push(next);},
    });
    assert.deepEqual(checkpoints, [1,2]);
    assert.deepEqual(result.optional, {skipped:true,reason:"optional step failed"});
    assert.deepEqual(result.next, {value:"confirmed"});
  });
});

describe("procedure checkpoint recovery",()=>{
  for (const [start,results] of [[1,{}],[0,{next:{value:1}}],[1,{optional:undefined}],[2,{optional:{value:1}}]] as [number,Record<string,unknown>][]) {
    it("rejects malformed completed prefix "+JSON.stringify([start,results]),async()=>{
      let dispatched=0;
      await assert.rejects(runProcedure(procedure,{},{
        start,results,runStep:async()=>{dispatched++;return {};},checkpoint:async()=>{},
      }), /PROCEDURE_CHECKPOINT_RESULTS_INVALID/);
      assert.equal(dispatched, 0);
    });
  }
  it("resumes only the remaining step",async()=>{
    const calls:string[]=[];
    const result=await runProcedure(procedure,{},{
      start:1,results:{optional:{value:1}},runStep:async step=>{calls.push(step.id);return {value:2};},
      checkpoint:async(_next,snapshot)=>{snapshot.optional=null;},
    });
    assert.deepEqual(calls, ["next"]);
    assert.deepEqual(result, {optional:{value:1},next:{value:2}});
  });
  it("does not checkpoint a missing step result",async()=>{
    let checkpoints=0;
    await assert.rejects(runProcedure(procedure,{},{
      start:0,results:{},runStep:async()=>undefined,checkpoint:async()=>{checkpoints++;},
    }), /PROCEDURE_STEP_RESULT_MISSING/);
    assert.equal(checkpoints, 0);
  });
});
