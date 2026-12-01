import {z} from "zod";
import {codeOnboardingStages} from "./code-onboarding-receipts.ts";
import type {TaskHandler} from "../worker.ts";
const binding=z.strictObject({tenantId:z.string().min(1),owner:z.string().min(1),taskId:z.string().min(1),repositoryId:z.string().min(1),revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:z.string().regex(/^[a-f0-9]{64}$/)});
type Binding=z.infer<typeof binding>;
const receipt=z.strictObject({binding,receiptId:z.string().min(1),state:z.enum(["confirmed","blocked","unknown"])});
export interface CodeOnboardingPort{
 resolve(owner:string,taskId:string):Promise<unknown>;
 authorize(binding:Binding):Promise<boolean>;
 // Must dispatch through canonical governed capability runner, with durable idempotency.
 execute(binding:Binding,signal:AbortSignal):Promise<unknown>;
 readStage?(binding:Binding,stage:typeof codeOnboardingStages[number]):Promise<unknown>;
}
export function codeOnboardingHandler(port:CodeOnboardingPort):TaskHandler{
 return async(owner,task,ctx)=>{
  await ctx.guard();
  const b=binding.parse(await port.resolve(owner,task.id));
  if(b.owner!==owner||b.taskId!==task.id||b.tenantId!==task.tenantId)throw Error("CODE_ONBOARDING_SCOPE_DENIED");
  if(!await port.authorize(b))throw Error("CODE_ONBOARDING_DENIED");
  await ctx.guard();
  if(ctx.signal.aborted)throw Error("CODE_ONBOARDING_CANCELLED");
  if(!port.readStage)throw Error("CODE_STAGE_CUSTODY_REQUIRED");
  const r=receipt.parse(await port.execute(b,ctx.signal));
  if(JSON.stringify(r.binding)!==JSON.stringify(b))throw Error("CODE_ONBOARDING_RECEIPT_MISMATCH");
  await ctx.guard();
  if(r.state!=="confirmed")throw Error("CODE_ONBOARDING_"+r.state.toUpperCase());
  for(const stage of codeOnboardingStages){
   await ctx.guard();
   if(ctx.signal.aborted)throw Error("CODE_ONBOARDING_CANCELLED");
   const evidence=z.strictObject({binding,stage:z.literal(stage),receiptId:z.string().min(1),evidenceDigest:z.string().regex(/^[a-f0-9]{64}$/),state:z.literal("confirmed")}).parse(await port.readStage(b,stage));
   if(JSON.stringify(evidence.binding)!==JSON.stringify(b))throw Error("CODE_STAGE_BINDING_MISMATCH");
  }
  await ctx.guard();
  return {};
 };
}
