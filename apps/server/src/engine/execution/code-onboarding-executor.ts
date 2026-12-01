import {z} from "zod";
import {createHash} from "node:crypto";
import type {ToolExecutor} from "./tool-executors.ts";
import type {CodeOnboardingPlanStore} from "./code-onboarding-plan-store.ts";
import {codeOnboardingStages,type CodeOnboardingReceipts} from "./code-onboarding-receipts.ts";
import {verifyCodeBuildEvidence} from "./code-onboarding-build-evidence.ts";
import {confirmed} from "./outcome.ts";
const inputsSchema=z.strictObject({repositoryId:z.string().min(1),revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:z.string().regex(/^[a-f0-9]{64}$/)});
type Plan=Awaited<ReturnType<CodeOnboardingPlanStore["get"]>>;
const evidenceSchema=z.strictObject({operationKey:z.string(),planDigest:z.string(),revision:z.string(),receiptId:z.string().min(1),units:z.array(z.strictObject({root:z.string(),toolchain:z.string(),lockDigest:z.string(),installed:z.literal(true),evidenceDigest:z.string().regex(/^[a-f0-9]{64}$/)})).max(256)});
export interface OnboardingExecutorDependencies{
 stores(tenantId:string,owner:string):{plans:CodeOnboardingPlanStore;receipts:CodeOnboardingReceipts};
 authorizeReviewedPlan?(ctx:Parameters<ToolExecutor["run"]>[0],plan:Plan):Promise<boolean>;
 prepareVerified(plan:Plan,operationKey:string):Promise<unknown>;
 guardStage?(ctx:Parameters<ToolExecutor["run"]>[0]):Promise<void>;
 executeStage?(ctx:Parameters<ToolExecutor["run"]>[0],plan:Plan,stage:typeof codeOnboardingStages[number],attemptId:string,operationKey:string):Promise<unknown>;
}
export function codeOnboardingExecutor(deps:OnboardingExecutorDependencies):ToolExecutor{
 return {async run(ctx,capabilityId,raw,key){
  if(capabilityId!=="code.repository.onboard"||!ctx.taskId||!key)throw Error("CODE_EXECUTION_BINDING_REQUIRED");
  const input=inputsSchema.parse(raw),stores=deps.stores(ctx.tenantId,ctx.owner);
  const plan=await stores.plans.get(input.planDigest);
  if(plan.missingManifestInspection.length||plan.units.some(u=>u.toolchain==="python"))throw Error("CODE_PLAN_INSPECTION_INCOMPLETE");
  if(plan.state!=="candidate"||plan.repositoryId!==input.repositoryId||plan.revision!==input.revision||plan.tenantId!==ctx.tenantId)throw Error("CODE_PLAN_NOT_ADMITTED");
  if(!deps.authorizeReviewedPlan||!await deps.authorizeReviewedPlan(ctx,plan))throw Error("CODE_PLAN_REVIEW_REQUIRED");
  const binding={tenantId:ctx.tenantId,owner:ctx.owner,taskId:ctx.taskId,...input};
  if(!deps.guardStage||!deps.executeStage)throw Error("CODE_STAGE_EXECUTOR_NOT_CONFIGURED");
  const receipts=[];
  for(const stage of codeOnboardingStages){
   await deps.guardStage(ctx);
   if(!await deps.authorizeReviewedPlan(ctx,plan))throw Error("CODE_PLAN_REVIEW_REQUIRED");
   const reservation=await stores.receipts.claimStage(binding,stage);
   if(!reservation.dispatch){
    if(reservation.receipt.state!=="confirmed")throw Error("CODE_STAGE_RECONCILIATION_REQUIRED");
    receipts.push(reservation.receipt);
    continue;
   }
   await deps.guardStage(ctx);
   const attemptId=reservation.claim.attemptId;
   const operationKey=createHash("sha256").update(JSON.stringify([key.key,stage,attemptId])).digest("hex");
   const evidence=z.strictObject({operationKey:z.literal(operationKey),attemptId:z.literal(attemptId),stage:z.literal(stage),planDigest:z.literal(plan.planDigest),revision:z.literal(plan.revision),receiptId:z.string().min(1),evidenceDigest:z.string().regex(/^[a-f0-9]{64}$/),state:z.enum(["confirmed","blocked","unknown"]),installation:evidenceSchema.optional(),buildEvidence:z.unknown().optional()}).parse(await deps.executeStage(ctx,plan,stage,attemptId,operationKey));
   if(stage==="install"&&evidence.state==="confirmed"){
    const installed=evidenceSchema.parse(evidence.installation);
    const observed=new Map(installed.units.map(u=>[JSON.stringify([u.root,u.toolchain]),u]));
    if(installed.operationKey!==operationKey||installed.planDigest!==plan.planDigest||installed.revision!==plan.revision||installed.units.length!==plan.units.length||observed.size!==plan.units.length||plan.units.some(u=>observed.get(JSON.stringify([u.root,u.toolchain]))?.lockDigest!==u.lockDigest))throw Error("CODE_PROVIDER_UNIT_MISMATCH");
   }
   if((stage==="build"||stage==="test")&&evidence.state==="confirmed"){
    const verified=verifyCodeBuildEvidence(evidence.buildEvidence,{stage,operationKey,revision:plan.revision,planDigest:plan.planDigest,units:plan.units});
    if(createHash("sha256").update(JSON.stringify(verified)).digest("hex")!==evidence.evidenceDigest)throw Error("CODE_BUILD_EVIDENCE_DIGEST_MISMATCH");
   }
   await deps.guardStage(ctx);
   const recorded=await stores.receipts.recordStage({binding,stage,receiptId:evidence.receiptId,evidenceDigest:evidence.evidenceDigest,state:evidence.state},attemptId);
   if(recorded.state!=="confirmed")throw Error("CODE_STAGE_RECONCILIATION_REQUIRED");
   receipts.push(recorded);
  }
  await deps.guardStage(ctx);
  const receipt=await stores.receipts.record({binding,receiptId:createHash("sha256").update(JSON.stringify(receipts)).digest("hex"),state:"confirmed"});
  return confirmed(receipt);
 }};
}
