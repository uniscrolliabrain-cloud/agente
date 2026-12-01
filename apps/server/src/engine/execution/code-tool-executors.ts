import {z} from "zod";
import type {ExecutionContext} from "../../../../../packages/domain/src/index.ts";
import {codeSandboxOperationSchema} from "../../../../../packages/domain/src/code-sandbox-session.ts";
import type {ToolExecutor} from "./tool-executors.ts";
import type {CodeSandboxLifecycle} from "./code-sandbox-lifecycle.ts";
const ids={status:"code.sandbox.status",read:"code.sandbox.read",diff:"code.sandbox.diff",replace:"code.sandbox.replace",test:"code.sandbox.test"} as const;
type Kind=keyof typeof ids;
// Resolver must bind live tenant, owner, actor, repository and connection generation.
// Never resolve a lifecycle from untrusted input alone.
export type CodeLifecycleResolver=(ctx:ExecutionContext,sessionId:string)=>Promise<CodeSandboxLifecycle|null>;
export function buildCodeToolExecutors(resolve:CodeLifecycleResolver):Map<string,ToolExecutor>{
 const map=new Map<string,ToolExecutor>();
 for(const kind of Object.keys(ids) as Kind[]){
  const id=ids[kind];
  map.set(id,{async run(ctx,capabilityId,inputs,key){
   if(capabilityId!==id||!ctx.tenantId||!ctx.owner||!ctx.actorId)throw Error("CODE_SCOPE_DENIED");
   const op=codeSandboxOperationSchema.parse(inputs);
   if(op.kind!==kind)throw Error("CODE_CAPABILITY_MISMATCH");
   if((kind==="replace"||kind==="test")&&!key)throw Error("CODE_RUNTIME_CLAIM_REQUIRED");
   const lifecycle=await resolve(ctx,op.sessionId);
   if(!lifecycle)throw Error("CODE_SCOPE_DENIED");
   const result=await lifecycle.run(op.sessionId,op);
   // No legacy observation is proof of a durable external effect.
   return {outcome:"unknown",data:{operationId:op.operationId,receiptState:result.receipt.state,replayed:result.replayed}};
  }});
 }
 return map;
}
