import assert from "node:assert/strict";
import { test } from "node:test";
import { TaskWorker } from "../../apps/server/src/engine/worker.ts";
import { AgentService } from "../../apps/server/src/engine/service.ts";
import type { Store } from "../../apps/server/src/db.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

function task(id:string):AgentTask {
  const now=new Date().toISOString();
  return {id,tenantId:"default",title:id,prompt:id,kind:"agent",status:"queued",plan:[],evidence:[],input:{},state:{},
    createdAt:now,updatedAt:now,attempts:0,leaseId:null,leaseUntil:null,artifactIds:[]};
}

test("CORE03 R12: failure before handler dispatch releases its active slot and fenced lease",async()=>{
  let row=task("first");
  let fail=true;
  let calls=0;
  const db={
    scanByStatus:async()=>[{owner:"o",value:row}],
    get:async()=>row,
    compareAndSwap:async(_owner:string,kind:string,_id:string,expected:Record<string,unknown>,patch:Partial<AgentTask>)=>{
      if(kind!=="tasks")return null;
      if(!Object.entries(expected).every(([k,v])=>row[k as keyof AgentTask]===v))return null;
      row={...row,...patch};return row;
    },
    put:async(_owner:string,kind:string)=>{if(kind==="runs"&&fail)throw Error("fixture run metadata write failure");},
  } as unknown as Store;
  const worker=new TaskWorker(db,async()=>{calls++;return {status:"succeeded"};},{maxActive:1});
  await worker.tick().catch(()=>{});
  assert.equal(worker.activeSize(),0);
  assert.equal(row.status,"queued");
  assert.equal(row.leaseId,null);
  assert.equal(calls,0);
  fail=false;
  await worker.tick();
  assert.equal(row.status,"succeeded");
  assert.equal(calls,1);
});

test("CORE05 S23: cancel with in-flight action does not restore cleared pending approval/input",async()=>{
  let row:AgentTask={...task("cancel"),status:"running",actionId:"action",state:{pendingApprovalStepId:"s",pendingInputStepId:"i",approvalResult:"approved",keep:"context"}};
  const db={
    get:async()=>({status:"executing"}),
    compareAndSwap:async(_owner:string,kind:string,_id:string,_expected:Record<string,unknown>,patch:Partial<AgentTask>)=>{
      assert.equal(kind,"tasks");
      row=JSON.parse(JSON.stringify({...row,...patch}));return row;
    },
    put:async()=>{},
  };
  const agent=Object.assign(Object.create(AgentService.prototype),{db,getTask:async()=>row,worker:{abort:()=>{}},actions:{}}) as AgentService;
  const result=await agent.control("o","cancel","cancel");
  assert.equal(result.status,"cancelled");
  assert.equal(result.state.pendingApprovalStepId,undefined);
  assert.equal(result.state.pendingInputStepId,undefined);
  assert.equal(result.state.approvalResult,undefined);
  assert.equal(result.state.externalActionMayComplete,true);
  assert.equal(result.state.keep,"context");
});

test("CORE03 R12: failed run metadata never releases a replacement lease",async()=>{
  let row=task("race");
  const db={
    scanByStatus:async()=>[{owner:"o",value:row}],
    get:async()=>row,
    compareAndSwap:async(_owner:string,kind:string,_id:string,expected:Record<string,unknown>,patch:Partial<AgentTask>)=>{
      if(kind!=="tasks"||!Object.entries(expected).every(([k,v])=>row[k as keyof AgentTask]===v))return null;
      row={...row,...patch};return row;
    },
    put:async()=>{row={...row,leaseId:"replacement",attempts:2};throw Error("write failed after takeover");},
  } as unknown as Store;
  const worker=new TaskWorker(db,async()=>{assert.fail("no dispatch");},{maxActive:1});
  await assert.rejects(worker.tick(),/write failed/);
  assert.equal(worker.activeSize(),0);
  assert.equal(row.leaseId,"replacement");
  assert.equal(row.attempts,2);
});
