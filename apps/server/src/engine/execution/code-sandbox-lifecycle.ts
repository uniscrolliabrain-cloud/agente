import { CodeSessionStore } from "./code-session-store.ts";
import { toSandboxSession, toSandboxOperation } from "./code-sandbox-adapter.ts";
import { codeSandboxSessionSchema, type CodeSandboxSession } from "../../../../../packages/domain/src/code-sandbox-session.ts";
import { z } from "zod";
import type { CodeOperationReceipts } from "./code-operation-receipts.ts";
import { createHash, randomUUID } from "node:crypto";
type Session = ReturnType<typeof toSandboxSession>;
type Operation = ReturnType<typeof toSandboxOperation>;
export interface CodeSandboxProvider {
 prepare(session:Session):Promise<string>;
 execute(providerId:string,session:Session,operation:Operation):Promise<unknown>;
 destroy(providerId:string):Promise<void>;
 // Trusted provider must independently verify absence in the same resource namespace.
 verifyDestroyed?(providerId:string,session:CodeSandboxSession):Promise<boolean>;
}
// Trusted host callback must resolve live kernel authority and repository binding.
// No default allow, no browser exposure. Lifecycle CAS is not an effect receipt.
export class CodeSandboxLifecycle {
 constructor(private readonly store:CodeSessionStore,private readonly provider:CodeSandboxProvider,
 private readonly authorize:(session:CodeSandboxSession,action:string,operation?:Operation)=>Promise<boolean>,
 private readonly now:()=>number=Date.now,
 private readonly receipts?:CodeOperationReceipts){}
 async open(raw:unknown){
  const session=codeSandboxSessionSchema.parse(raw);
  toSandboxSession(session,this.now());
  if(!await this.authorize(structuredClone(session),"open"))throw Error("CODE_DENIED");
  const mapped=toSandboxSession(session,this.now());
  const record=await this.store.create(session);
  try{
   const providerId=z.string().trim().min(1).max(256).parse(await this.provider.prepare(mapped));
   return await this.store.transition(record.id,record.version,"ready",{providerId});
  }catch{
   await this.store.transition(record.id,record.version,"unknown");
   throw Error("CODE_PREPARE_UNKNOWN");
  }
 }
 private async dispatch(id:string,raw:unknown,expectedVersion:number){
  const record=await this.store.get(id);
  if(!record||record.state!=="ready"||!record.providerId)throw Error("CODE_SESSION_UNAVAILABLE");
  if(record.version!==expectedVersion)throw Error("CODE_SESSION_CHANGED");
  const operation=toSandboxOperation(record.session,raw,this.now());
  // Private checkout replacement requires live host authorization; commit/push remain disabled.
  if(operation.kind!=="status"&&operation.kind!=="diff"&&operation.kind!=="read"&&operation.kind!=="test"&&operation.kind!=="replace")throw Error("CODE_OPERATION_NOT_ADMITTED");
  if(!await this.authorize(structuredClone(record.session),operation.kind,structuredClone(operation)))throw Error("CODE_DENIED");
  const busy=await this.store.transition(id,record.version,"busy",{attemptId:operation.operationId});
  try{
   if(!await this.authorize(structuredClone(record.session),operation.kind,structuredClone(operation)))throw Error("CODE_DENIED_AFTER_RESERVATION");
   const mapped=toSandboxSession(record.session,this.now());
   const result=z.strictObject({exitCode:z.number().int().min(0).max(255),output:z.string(),truncated:z.boolean()}).parse(await this.provider.execute(record.providerId,mapped,operation));
   if(Buffer.byteLength(result.output)>131072)throw Error("CODE_OUTPUT_LIMIT");
   if(operation.kind==="read"){
    if(result.exitCode!==0||result.truncated)throw Error("CODE_READ_INCOMPLETE");
    const file=z.strictObject({state:z.literal("read"),text:z.string(),sha256:z.string().regex(/^[a-f0-9]{64}$/)}).parse(JSON.parse(result.output));
    if(Buffer.byteLength(file.text)>65536||createHash("sha256").update(file.text,"utf8").digest("hex")!==file.sha256)throw Error("CODE_READ_DIGEST_MISMATCH");
   }
   if(operation.kind==="replace"){
    if(result.truncated)throw Error("CODE_EDIT_INCOMPLETE");
    const edit=z.discriminatedUnion("state",[z.strictObject({state:z.literal("conflict")}),z.strictObject({state:z.literal("staged"),sha256:z.string().regex(/^[a-f0-9]{64}$/)})]).parse(JSON.parse(result.output));
    if(edit.state==="conflict"){
     if(result.exitCode!==1)throw Error("CODE_EDIT_INVALID");
    }else{
     if(result.exitCode!==0||edit.sha256!==createHash("sha256").update(operation.text,"utf8").digest("hex"))throw Error("CODE_EDIT_DIGEST_MISMATCH");
     // Independent readback under the same session reservation. Not a commit receipt.
     const read=z.strictObject({exitCode:z.literal(0),output:z.string().max(131072),truncated:z.literal(false)}).parse(await this.provider.execute(record.providerId,mapped,{kind:"read",sessionId:operation.sessionId,operationId:randomUUID(),path:operation.path}));
     const observed=z.strictObject({state:z.literal("read"),text:z.string(),sha256:z.string()}).parse(JSON.parse(read.output));
     if(observed.sha256!==edit.sha256||observed.text!==operation.text)throw Error("CODE_EDIT_READBACK_MISMATCH");
    }
   }
   await this.store.transition(id,busy.version,"ready");
   return result;
  }catch{
   await this.store.transition(id,busy.version,"unknown");
   throw Error("CODE_EXECUTION_UNKNOWN");
  }
 }
 async run(id:string,raw:unknown){
  if(this.receipts)return this.runRecorded(id,raw);
  throw Error("CODE_RECEIPTS_REQUIRED");
 }
 // Private checkout edits only; no external publication.
 async runRecorded(id:string,raw:unknown){
  if(!this.receipts)throw Error("CODE_RECEIPTS_REQUIRED");
  const record=await this.store.get(id);
  if(!record||record.state!=="ready"||!record.providerId)throw Error("CODE_SESSION_UNAVAILABLE");
  const op=toSandboxOperation(record.session,raw,this.now());
  if(op.kind!=="status"&&op.kind!=="diff"&&op.kind!=="read"&&op.kind!=="test"&&op.kind!=="replace")throw Error("CODE_OPERATION_NOT_ADMITTED");
  if(!await this.authorize(structuredClone(record.session),op.kind,structuredClone(op)))throw Error("CODE_DENIED");
  const claim=await this.receipts.claim(record.session,raw);
  if(!claim.dispatch)return {replayed:true as const,receipt:claim.receipt};
  let result:Awaited<ReturnType<CodeSandboxLifecycle["dispatch"]>>;
  try{
   result=await this.dispatch(id,raw,record.version);
  }catch(error){
   await this.receipts.finish(claim.receipt,{state:"unknown"});
   throw error;
  }
  // Digest is local observation only; legacy provider cannot prove an effect.
  const observationDigest=createHash("sha256").update(JSON.stringify(result)).digest("hex");
  const receipt=await this.receipts.finish(claim.receipt,{state:"unknown"});
  return {replayed:false as const,receipt,result,observationDigest};
 }
 async close(id:string){
  const record=await this.store.get(id);
  if(!record)throw Error("CODE_SESSION_UNAVAILABLE");
  if(!await this.authorize(structuredClone(record.session),"close"))throw Error("CODE_DENIED");
  if(record.state==="closed")return record;
  if(record.state!=="ready"||!record.providerId)throw Error("CODE_SESSION_UNAVAILABLE");
  const closing=await this.store.transition(id,record.version,"closing");
  try{
   await this.provider.destroy(record.providerId);
   if(!this.provider.verifyDestroyed||!await this.provider.verifyDestroyed(record.providerId,structuredClone(record.session)))throw Error("CODE_TERMINATION_UNVERIFIED");
   return await this.store.transition(id,closing.version,"closed");
  }catch{
   await this.store.transition(id,closing.version,"unknown");
   throw Error("CODE_DESTROY_UNKNOWN");
  }
 }
}
