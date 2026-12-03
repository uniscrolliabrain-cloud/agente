import {test} from "node:test";
import assert from "node:assert/strict";
import {buildToolExecutors,classifyComputerReceipt} from "../apps/server/src/engine/execution/tool-executors.ts";
test("computer receipt does not confirm failed or unknown command",()=>{
  assert.equal(classifyComputerReceipt({status:"succeeded"}).outcome,"confirmed");
  for(const status of ["failed","running","cancelled","unknown"])assert.equal(classifyComputerReceipt({status}).outcome,"unknown");
});
test("computer adapter sends actual idempotency option, rejects invalid input before effect",async()=>{
  let calls=0;
  const service={computer:{execute:async(_owner:unknown,_input:unknown,options:{idempotencyKey:string})=>{
    calls++;assert.equal(options.idempotencyKey,"key");return {status:"failed"};
  }}};
  const adapter=buildToolExecutors(service as never).get("computer_command")!;
  const ctx={owner:"owner",tenantId:"tenant"} as never;
  await assert.rejects(adapter.run(ctx,"computer_command",{command:123},{key:"key"} as never),/ADAPTER_INPUT_INVALID/);
  await assert.rejects(adapter.run(ctx,"computer_command",{command:"echo hi"}),/ADAPTER_IDEMPOTENCY_REQUIRED/);
  const result=await adapter.run(ctx,"computer_command",{command:"echo hi"},{key:"key"} as never) as {outcome:string};
  assert.equal(result.outcome,"unknown");assert.equal(calls,1);
});
test("artifact adapter rejects cross-tenant tasks and uses operation identity rather than title",async()=>{
  let tenantId="other",calls=0;
  const service={db:{get:async()=>({id:"task",tenantId})},artifact:async(...args:unknown[])=>{
    calls++;assert.equal(args.at(-1),"key");return {id:"artifact"};
  }};
  const adapter=buildToolExecutors(service as never).get("save_artifact")!;
  const ctx={owner:"owner",tenantId:"tenant",taskId:"task"} as never;
  await assert.rejects(adapter.run(ctx,"save_artifact",{title:"Report"},{key:"key"} as never),/ADAPTER_TASK_SCOPE_DENIED/);
  tenantId="tenant";
  const result=await adapter.run(ctx,"save_artifact",{title:"Report"},{key:"key"} as never) as {outcome:string};
  assert.equal(result.outcome,"confirmed");assert.equal(calls,1);
});
