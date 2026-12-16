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
