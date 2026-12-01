import {z} from "zod";
import type {TaskHandler} from "../worker.ts";
const binding=z.strictObject({tenantId:z.string().min(1),owner:z.string().min(1),taskId:z.string().min(1),repositoryId:z.string().min(1),revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:z.string().regex(/^[a-f0-9]{64}$/)});
type Binding=z.infer<typeof binding>;
const receipt=z.strictObject({binding,receiptId:z.string().min(1),state:z.enum(["confirmed","blocked","unknown"])});
export interface CodeOnboardingPort{
 resolve(owner:string,taskId:string):Promise<unknown>;
 authorize(binding:Binding):Promise<boolean>;
 // Must dispatch through canonical governed capability runner, with durable idempotency.
 execute(binding:Binding,signal:AbortSignal):Promise<unknown>;
}
export function codeOnboardingHandler(port:CodeOnboardingPort):TaskHandler{
 return async(owner,task,ctx)=>{
  await ctx.guard();
  const b=binding.parse(await port.resolve(owner,task.id));
  if(b.owner!==owner||b.taskId!==task.id||b.tenantId!==task.tenantId)throw Error("CODE_ONBOARDING_SCOPE_DENIED");
  if(!await port.authorize(b))throw Error("CODE_ONBOARDING_DENIED");
  await ctx.guard();
  if(ctx.signal.aborted)throw Error("CODE_ONBOARDING_CANCELLED");
  const r=receipt.parse(await port.execute(b,ctx.signal));
  if(JSON.stringify(r.binding)!==JSON.stringify(b))throw Error("CODE_ONBOARDING_RECEIPT_MISMATCH");
  await ctx.guard();
  if(r.state!=="confirmed")throw Error("CODE_ONBOARDING_"+r.state.toUpperCase());
  return {};
 };
}
