import {z} from "zod";
import type {ToolExecutor} from "./tool-executors.ts";
import type {CodeOnboardingPlanStore} from "./code-onboarding-plan-store.ts";
import {codeOnboardingStages,type CodeOnboardingReceipts} from "./code-onboarding-receipts.ts";
import {confirmed} from "./outcome.ts";
const inputsSchema=z.strictObject({repositoryId:z.string().min(1),revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:z.string().regex(/^[a-f0-9]{64}$/)});
type Plan=Awaited<ReturnType<CodeOnboardingPlanStore["get"]>>;
const evidenceSchema=z.strictObject({operationKey:z.string(),planDigest:z.string(),revision:z.string(),receiptId:z.string().min(1),units:z.array(z.strictObject({root:z.string(),toolchain:z.string(),lockDigest:z.string(),installed:z.literal(true),evidenceDigest:z.string().regex(/^[a-f0-9]{64}$/)})).max(256)});
export interface OnboardingExecutorDependencies{
 stores(tenantId:string,owner:string):{plans:CodeOnboardingPlanStore;receipts:CodeOnboardingReceipts};
 authorizeReviewedPlan?(ctx:Parameters<ToolExecutor["run"]>[0],plan:Plan):Promise<boolean>;
 prepareVerified(plan:Plan,operationKey:string):Promise<unknown>;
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
  for(const stage of codeOnboardingStages.slice(0,3))if((await stores.receipts.readStage(binding,stage))?.state!=="confirmed")throw Error("CODE_PRE_DISPATCH_STAGE_UNCONFIRMED");
  const evidence=evidenceSchema.parse(await deps.prepareVerified(plan,key.key));
  if(evidence.operationKey!==key.key||evidence.planDigest!==plan.planDigest||evidence.revision!==plan.revision||evidence.units.length!==plan.units.length)throw Error("CODE_PROVIDER_EVIDENCE_MISMATCH");
  const observed=new Map(evidence.units.map(u=>[JSON.stringify([u.root,u.toolchain]),u]));
  if(observed.size!==plan.units.length||plan.units.some(u=>observed.get(JSON.stringify([u.root,u.toolchain]))?.lockDigest!==u.lockDigest))throw Error("CODE_PROVIDER_UNIT_MISMATCH");
  for(const stage of codeOnboardingStages)if((await stores.receipts.readStage(binding,stage))?.state!=="confirmed")throw Error("CODE_FINAL_STAGE_UNCONFIRMED");
  const receipt=await stores.receipts.record({binding,receiptId:evidence.receiptId,state:"confirmed"});
  return confirmed(receipt);
 }};
}
