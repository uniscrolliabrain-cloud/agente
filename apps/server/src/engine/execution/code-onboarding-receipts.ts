import {z} from "zod";
import {createHash,randomUUID} from "node:crypto";
import type {TenantScopedStore} from "../../db-tenant.ts";
const binding=z.strictObject({tenantId:z.string().min(1),owner:z.string().min(1),taskId:z.string().min(1),repositoryId:z.string().min(1),revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:z.string().regex(/^[a-f0-9]{64}$/)});
const schema=z.strictObject({binding,receiptId:z.string().min(1),state:z.enum(["confirmed","blocked","unknown"])});
export const codeOnboardingStages=["discover","manifest","authorize","provision","install","build","test","index","scribe_enrollment","project_readiness"] as const;
const stageReceipt=z.strictObject({binding,stage:z.enum(codeOnboardingStages),receiptId:z.string().min(1),evidenceDigest:z.string().regex(/^[a-f0-9]{64}$/),state:z.enum(["confirmed","blocked","unknown"])});
const stageKey=(b:z.infer<typeof binding>,stage:string)=>createHash("sha256").update(JSON.stringify([b.tenantId,b.owner,b.repositoryId,b.revision,b.planDigest,b.taskId,stage])).digest("hex");
const kind="code_onboarding_receipts";
const claimSchema=z.strictObject({id:z.string(),binding,stage:z.enum(codeOnboardingStages),attemptId:z.uuid()});
const claimKey=(b:z.infer<typeof binding>,stage:string)=>createHash("sha256").update(JSON.stringify(["claim",b.tenantId,b.owner,b.repositoryId,b.revision,b.planDigest,stage])).digest("hex");
const key=(b:z.infer<typeof binding>)=>createHash("sha256").update(JSON.stringify([b.tenantId,b.owner,b.taskId])).digest("hex");
export class CodeOnboardingReceipts{
 constructor(private readonly db:Pick<TenantScopedStore,"get"|"insertIfAbsent">,private readonly tenantId:string,private readonly owner:string){}
 private scope(raw:unknown){const b=binding.parse(raw);if(b.tenantId!==this.tenantId||b.owner!==this.owner)throw Error("CODE_RECEIPT_SCOPE_DENIED");return b;}
 async read(raw:unknown){
  const b=this.scope(raw),id=key(b);
  const value=await this.db.get(this.owner,kind,id);
  if(!value)throw Error("CODE_RECEIPT_MISSING");
  const row=z.strictObject({id:z.string(),receipt:schema}).parse(value);
  if(row.id!==id||JSON.stringify(row.receipt.binding)!==JSON.stringify(b))throw Error("CODE_RECEIPT_BINDING_MISMATCH");
  return row.receipt;
 }
 async readStage(raw:unknown,stageRaw:unknown){
  const b=this.scope(raw),stage=z.enum(codeOnboardingStages).parse(stageRaw),id=stageKey(b,stage);
  const value=await this.db.get(this.owner,kind,id);
  if(!value)return null;
  const row=z.strictObject({id:z.string(),receipt:stageReceipt}).parse(value);
  if(row.id!==id||row.receipt.stage!==stage||JSON.stringify(row.receipt.binding)!==JSON.stringify(b))throw Error("CODE_STAGE_BINDING_MISMATCH");
  return row.receipt;
 }
 // Called only inside the governed executor after live authorization.
 // An unresolved claim is never automatically reclaimed after a crash.
 async claimStage(raw:unknown,stageRaw:unknown){
  const b=this.scope(raw),stage=z.enum(codeOnboardingStages).parse(stageRaw);
  const index=codeOnboardingStages.indexOf(stage);
  if(index>0&&(await this.readStage(b,codeOnboardingStages[index-1]))?.state!=="confirmed")throw Error("CODE_STAGE_PREDECESSOR_UNCONFIRMED");
  const prior=await this.readStage(b,stage);
  if(prior)return {dispatch:false as const,receipt:prior};
  const id=claimKey(b,stage),claim={id,binding:b,stage,attemptId:randomUUID()};
  if(await this.db.insertIfAbsent(this.owner,kind,claim))return {dispatch:true as const,claim};
  const existing=claimSchema.parse(await this.db.get(this.owner,kind,id));
  if(existing.id!==id||existing.stage!==stage||claimKey(existing.binding,stage)!==id)throw Error("CODE_STAGE_CLAIM_MISMATCH");
  throw Error("CODE_STAGE_RECONCILIATION_REQUIRED");
 }
 // Only trusted executors record verified stage evidence; this is not a dispatch claim.
 async recordStage(raw:unknown){
  const r=stageReceipt.parse(raw),b=this.scope(r.binding),id=stageKey(b,r.stage);
  const index=codeOnboardingStages.indexOf(r.stage);
  if(index>0&&(await this.readStage(b,codeOnboardingStages[index-1]))?.state!=="confirmed")throw Error("CODE_STAGE_PREDECESSOR_UNCONFIRMED");
  if(await this.db.insertIfAbsent(this.owner,kind,{id,receipt:r}))return r;
  const prior=await this.readStage(b,r.stage);
  if(JSON.stringify(prior)!==JSON.stringify(r))throw Error("CODE_STAGE_RECEIPT_CONFLICT");
  return prior;
 }
 // Only trusted executor may call this after verifying provider evidence.
 async record(raw:unknown){
  const r=schema.parse(raw),b=this.scope(r.binding),id=key(b);
  if(await this.db.insertIfAbsent(this.owner,kind,{id,receipt:r}))return r;
  const prior=await this.read(b);
  if(JSON.stringify(prior)!==JSON.stringify(r))throw Error("CODE_RECEIPT_CONFLICT");
  return prior;
 }
}
