import assert from "node:assert/strict";
import test from "node:test";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import type { TaskContext } from "../../apps/server/src/engine/worker.ts";
import { OperationExecutor, singleStep } from "../../apps/server/src/engine/authority/operations.ts";

// Real interpreter and operation executor. Store and runner are isolated ports.
function operation() {
  const digest = "a".repeat(64);
  const op = { decisionId: "d", procedure: singleStep("save_artifact"),
    digests: { save_artifact: digest } as Record<string,string>, input: { title: "fixture" },
    operation: "save_artifact", requiresApproval: false };
  const task: AgentTask = {
    id:"task", tenantId:"a", assignedBy:"actor", kind:"operation", status:"running",
    title:"fixture", prompt:"fixture", input:{}, state:{roleId:"role", operation:op},
    plan:[], evidence:[], artifactIds:[], attempts:1, createdAt:"", updatedAt:"",
  };
  const decision = {tenantId:"a", taskId:task.id, status:"accepted"};
  const events:string[] = [];
  const ctx:TaskContext = {
    signal:new AbortController().signal,
    async guard(){events.push("guard");},
    async guardEffect(){events.push("guardEffect");},
    async checkpoint(patch){events.push("checkpoint"); return Object.assign(task,patch);},
    async event(kind){events.push(kind);}, async busEvent(){},
  };
  const executor = new OperationExecutor({
    store:{
      async get<T>(_owner:string,kind:string,id:string){
        assert.deepEqual([kind,id],["operation-decisions","d"]);
        return structuredClone(decision) as T;
      },
      async compareAndSwap(){throw Error("unexpected approval");},
    },
    runner:{
      async readWithResult(){throw Error("unexpected read");},
      async runWithResult(scope,step,options){
        assert.deepEqual([scope.tenantId,scope.actorId,scope.taskId,scope.roleId],["a","actor","task","role"]);
        assert.equal(options.expectedContractDigest,digest);
        assert.equal(step.capabilityId,"save_artifact");
        assert.deepEqual(step.inputs,op.input);
        await options.beforeDispatch();
        events.push("dispatch");
        return {tenantId:"a",owner:"a:actor",operationId:task.id,stepId:step.id,capabilityId:"save_artifact",
          claimId:"claim-1",contractDigest:digest,bindingDigest:"b".repeat(64),outcome:"confirmed",value:"artifact-1"};
      },
    },
  });
  return {run:()=>executor.execute("a:actor",task,ctx), task, ctx, events, decision, op};
}

test("C1 operation preserves the pinned receipt and resumes without a second dispatch",async()=>{
  const f=operation();
  const result=await f.run();
  assert.equal(result.status,"succeeded");
  assert.match(result.evidence![0]!.excerpt!,/claim-1/);
  assert.deepEqual(f.events,["guardEffect","dispatch","checkpoint","guard","result"]);
  assert.equal((await f.run()).status,"succeeded");
  assert.equal(f.events.filter(x=>x==="dispatch").length,1);
});

test("C1 operation rejects a missing pin, missing review and unrelated decisions before dispatch",async()=>{
  for(const patch of [{tenantId:"b"},{taskId:"other"},{status:"revoked"}]){
    const f=operation();
    Object.assign(f.decision,patch);
    await assert.rejects(f.run,/OPERATION_DECISION_REVOKED/);
    assert.deepEqual(f.events,[]);
  }
  const f=operation();
  f.op.digests={};
  await assert.rejects(f.run,/OPERATION_CONTRACT_NOT_PINNED/);
  f.op.requiresApproval=true;
  await assert.rejects(f.run,/OPERATION_APPROVAL_REQUIRED/);
  assert.deepEqual(f.events,[]);
});

test("C1 operation rechecks revocation between admission and the effect",async()=>{
  const f=operation();
  f.ctx.guardEffect=async()=>{f.events.push("revoked"); f.decision.status="revoked";};
  await assert.rejects(f.run,/OPERATION_DECISION_REVOKED/);
  assert.deepEqual(f.events,["revoked"]);
});
