import {createHash} from "node:crypto";
import {z} from "zod";
import type {TenantScopedStore} from "../../db-tenant.ts";
import {codeSandboxOperationSchema,codeSandboxSessionSchema} from "../../../../../packages/domain/src/code-sandbox-session.ts";
const digest=z.string().regex(/^[a-f0-9]{64}$/);
const receiptSchema=z.strictObject({id:z.string(),sessionId:z.uuid(),operationId:z.uuid(),binding:digest,state:z.enum(["claimed","confirmed","unknown"]),evidenceDigest:digest.optional()});
export type CodeOperationReceipt=z.infer<typeof receiptSchema>;
const kind="code_operation_receipts";
export class CodeOperationReceipts {
 constructor(private readonly db:Pick<TenantScopedStore,"get"|"insertIfAbsent"|"compareAndSwap">,private readonly tenantId:string,private readonly owner:string){}
 async claim(rawSession:unknown,rawOperation:unknown){
  const session=codeSandboxSessionSchema.parse(rawSession),operation=codeSandboxOperationSchema.parse(rawOperation);
  if(session.scope.tenantId!==this.tenantId||session.scope.owner!==this.owner||operation.sessionId!==session.id)throw Error("CODE_SCOPE_DENIED");
  const id=session.id+":"+operation.operationId;
  // Parsed schemas give stable property order; bind the entire scope and operation.
  const binding=createHash("sha256").update(JSON.stringify([session,operation])).digest("hex");
  const receipt:CodeOperationReceipt={id,sessionId:session.id,operationId:operation.operationId,binding,state:"claimed"};
  if(await this.db.insertIfAbsent(this.owner,kind,receipt))return {dispatch:true as const,receipt};
  const prior=receiptSchema.parse(await this.db.get(this.owner,kind,id));
  if(prior.id!==id||prior.binding!==binding||prior.sessionId!==session.id||prior.operationId!==operation.operationId)throw Error("CODE_OPERATION_CONFLICT");
  return {dispatch:false as const,receipt:prior};
 }
 // Confirmation must be backed by independently verified provider evidence.
 // A claimed receipt left after a crash is never permission to redispatch.
 async finish(receipt:CodeOperationReceipt,result:{state:"unknown"}|{state:"confirmed";evidenceDigest:string}){
  const prior=receiptSchema.parse(receipt);
  if(prior.state!=="claimed")throw Error("CODE_RECEIPT_FINAL");
  const next=receiptSchema.parse({...prior,...result});
  const updated=await this.db.compareAndSwap(this.owner,kind,prior.id,{binding:prior.binding,state:"claimed"},{...next});
  if(!updated)throw Error("CODE_RECEIPT_CONFLICT");
  return next;
 }
}
