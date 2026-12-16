import { describe, it, expect } from "vitest";
import { runProcedure } from "./procedure.ts";
import { RuntimeStepFailure } from "../execution/outcome.ts";
import type { Procedure } from "../../../../../packages/domain/src/kernel-contracts.ts";

const procedure: Procedure = {schemaVersion:2,id:"fixture",version:1,name:"Fixture",steps:[
  {id:"optional",capabilityId:"fixture",input:{},required:false},
  {id:"next",capabilityId:"fixture",input:{},required:true},
]};

describe("procedure optional step runtime fence",()=>{
  for(const failure of [new Error("unclassified"),new RuntimeStepFailure("reconcile","reconcile"),Object.assign(new Error("accepted"),{outcome:"accepted"}),Object.assign(new Error("adapter declaration alone"),{outcome:"failed_without_effect"})]){
    it("stops without checkpoint on "+failure.message,async()=>{
      const calls:string[]=[];
      await expect(runProcedure(procedure,{},{
        start:0,results:{},runStep:async step=>{calls.push(step.id);throw failure;},
        checkpoint:async()=>{calls.push("checkpoint");},
      })).rejects.toBe(failure);
      expect(calls).toEqual(["optional"]);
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
    expect(checkpoints).toEqual([1,2]);
    expect(result.optional).toEqual({skipped:true,reason:"optional step failed"});
    expect(result.next).toEqual({value:"confirmed"});
  });
});

describe("procedure checkpoint recovery",()=>{
  for (const [start,results] of [[1,{}],[0,{next:{value:1}}],[1,{optional:undefined}],[2,{optional:{value:1}}]] as [number,Record<string,unknown>][]) {
    it("rejects malformed completed prefix "+JSON.stringify([start,results]),async()=>{
      let dispatched=0;
      await expect(runProcedure(procedure,{},{
        start,results,runStep:async()=>{dispatched++;return {};},checkpoint:async()=>{},
      })).rejects.toThrow("PROCEDURE_CHECKPOINT_RESULTS_INVALID");
      expect(dispatched).toBe(0);
    });
  }
  it("resumes only the remaining step",async()=>{
    const calls:string[]=[];
    const result=await runProcedure(procedure,{},{
      start:1,results:{optional:{value:1}},runStep:async step=>{calls.push(step.id);return {value:2};},
      checkpoint:async(_next,snapshot)=>{snapshot.optional=null;},
    });
    expect(calls).toEqual(["next"]);
    expect(result).toEqual({optional:{value:1},next:{value:2}});
  });
  it("does not checkpoint a missing step result",async()=>{
    let checkpoints=0;
    await expect(runProcedure(procedure,{},{
      start:0,results:{},runStep:async()=>undefined,checkpoint:async()=>{checkpoints++;},
    })).rejects.toThrow("PROCEDURE_STEP_RESULT_MISSING");
    expect(checkpoints).toBe(0);
  });
});
