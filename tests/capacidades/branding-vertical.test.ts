import { test } from "node:test";
import assert from "node:assert/strict";
import { canonical, sha256 } from "../../packages/domain/src/actors/compiler.ts";
import { planStepSchema } from "../../packages/domain/src/plan.ts";
import type { ExecutionContext } from "../../packages/domain/src/index.ts";
import type { CapabilityRunner } from "../../apps/server/src/engine/execution/capability-runner.ts";
import { executeBrandingVertical } from "../../apps/server/src/engine/capabilities/branding-vertical.ts";
import { BRANDING_TOKEN_CAPABILITY } from "../../apps/server/src/engine/capabilities/branding-package.ts";
const ctx={tenantId:"tenant_001",owner:"owner_001",actorId:"actor_001",roleId:"role_001",taskId:"task_001",requestId:"req_001"} as ExecutionContext;
const request={sourceRef:"company:brand",sourceDigest:"a".repeat(64),revision:1};
const pins={compile:"b".repeat(64),save:"c".repeat(64)};
const steps={compile:planStepSchema.parse({id:"compile",title:"Compile",capabilityId:BRANDING_TOKEN_CAPABILITY}),
save:planStepSchema.parse({id:"save",title:"Save",capabilityId:"save_artifact",dependsOn:["compile"]})};
function fixture(review=false) {
 const content=":root { --color-text: #111111; }";
 const artifacts=review?[]:[{name:"light.tokens.css",content,sha256:sha256(content),mediaType:"text/css"}];
 const manifest={tenantId:ctx.tenantId,...request,artifacts:artifacts.map(({content,...a})=>a),schemaVersion:1};
 return {status:review?"needs_review":"compiled",artifacts,report:{passed:!review},manifest,manifestDigest:sha256(canonical(manifest))};
}
function runnerFor(result:ReturnType<typeof fixture>) {
 let saves=0;
 const runner:Pick<CapabilityRunner,"readWithResult"|"runWithResult">={
  async readWithResult(_ctx,_step,opts){await opts.beforeDispatch?.();return {value:result,contractDigest:pins.compile};},
  async runWithResult(_ctx,step,opts){await opts.beforeDispatch();saves++;return {tenantId:ctx.tenantId,owner:ctx.owner,operationId:ctx.taskId!,stepId:step.id,capabilityId:"save_artifact",claimId:"claim",contractDigest:pins.save,bindingDigest:"d".repeat(64),outcome:"confirmed",value:{id:"artifact"}};}
 };
 return {runner,saves:()=>saves};
}
test("vertical passes verified outputs to the native receipt boundary",async()=>{
 const {runner,saves}=runnerFor(fixture());
 const outcome=await executeBrandingVertical(runner,ctx,steps,request,pins,async()=>{});
 assert.equal(outcome.receipt?.claimId,"claim"); assert.equal(saves(),1);
});
test("failed contrast produces no artifact write",async()=>{
 const {runner,saves}=runnerFor(fixture(true));
 const outcome=await executeBrandingVertical(runner,ctx,steps,request,pins,async()=>{});
 assert.equal(outcome.receipt,null);assert.equal(saves(),0);
});
test("tampered bytes never reach persistence",async()=>{
 const f=fixture();f.artifacts[0]!.content="changed";const {runner,saves}=runnerFor(f);
 await assert.rejects(executeBrandingVertical(runner,ctx,steps,request,pins,async()=>{}),/ARTIFACT_INTEGRITY/);
 assert.equal(saves(),0);
});
test("revoked source cannot reach persistence",async()=>{
 const {runner,saves}=runnerFor(fixture());let checks=0;
 await assert.rejects(executeBrandingVertical(runner,ctx,steps,request,pins,async()=>{if(++checks>=3)throw Error("revoked");}),/revoked/);
 assert.equal(saves(),0);
});
