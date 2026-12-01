import {z} from "zod";
import {createHash} from "node:crypto";
import type {TenantScopedStore} from "../../db-tenant.ts";
const binding=z.strictObject({tenantId:z.string().min(1),owner:z.string().min(1),taskId:z.string().min(1),repositoryId:z.string().min(1),revision:z.string().regex(/^[a-f0-9]{40}$/),planDigest:z.string().regex(/^[a-f0-9]{64}$/)});
const schema=z.strictObject({binding,receiptId:z.string().min(1),state:z.enum(["confirmed","blocked","unknown"])});
const kind="code_onboarding_receipts";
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
 // Only trusted executor may call this after verifying provider evidence.
 async record(raw:unknown){
  const r=schema.parse(raw),b=this.scope(r.binding),id=key(b);
  if(await this.db.insertIfAbsent(this.owner,kind,{id,receipt:r}))return r;
  const prior=await this.read(b);
  if(JSON.stringify(prior)!==JSON.stringify(r))throw Error("CODE_RECEIPT_CONFLICT");
  return prior;
 }
}
