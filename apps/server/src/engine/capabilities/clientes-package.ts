import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext, CapabilityExecutionResult } from "../../../../../packages/domain/src/capability-package.ts";

const inputSchema = z.strictObject({caseId:z.string().regex(/^[A-Za-z0-9_-]{3,200}$/)});
const resultSchema = z.strictObject({
  tenantId:z.string().min(1), id:z.string().min(1), state:z.string().min(1),
});
export const CLIENTES_CASE_READ = "clientes.case.read";
export const CLIENTES_CASE_OPEN = "clientes.case.open";
const openingInput = z.strictObject({eventId:z.string().regex(/^[A-Za-z0-9_:-]{3,200}$/)});
const openingReceipt = z.strictObject({
  tenantId:z.string().min(1),caseId:z.string().regex(/^case_[a-f0-9]{32}$/),
  eventId:z.string().min(1),actorId:z.string().min(1),correlationId:z.string().min(1),
  inputDigest:z.string().regex(/^[a-f0-9]{64}$/),outcome:z.literal("confirmed"),
  initialState:z.literal("new"),version:z.literal(0),
});
/** Trusted composition binds the child CaseOpeningService, never a caller-provided URL or token.
 * The service resolves the canonical event and authorization and confirms only after DB commit. */
export interface ClientesOpeningPort {
  open(ctx:CapabilityExecutionContext,eventId:string):Promise<unknown>;
}


/** Server-side binding only. The resolver must check current membership,
 * case-level access and bind the SDK credential to the resolved tenant.
 * No token or tenant selector is accepted from capability input. */
export interface ClientesReadPort {
  resolve(ctx:CapabilityExecutionContext, caseId:string):Promise<{
    tenantId:string; actorId:string;
    readCase(caseId:string, signal:AbortSignal):Promise<unknown>;
    current():Promise<boolean>;
  }>;
}

/** Composition only; does not install, grant or execute a capability. */
export function createClientesCapabilityPackage(port:ClientesReadPort, opening?:ClientesOpeningPort):CapabilityPackage {
  const contract=capabilityContractSchema.parse({
    id:CLIENTES_CASE_READ, name:"Read authorized customer case", version:"1.0.0",
    kind:"tool", risk:"low", inputs:{schema:z.toJSONSchema(inputSchema)},
    outputs:{schema:z.toJSONSchema(resultSchema)},
    sideEffects:[{kind:"read",target:"clientes-case",reversible:true}],
    requiresApproval:false, retryable:false, idempotency:"idempotent",
    tags:["clientes","child-repository"],
  });
  const openContract=capabilityContractSchema.parse({
    id:CLIENTES_CASE_OPEN,name:"Open authorized customer case",version:"1.0.0",
    kind:"tool",risk:"medium",inputs:{schema:z.toJSONSchema(openingInput)},
    outputs:{schema:z.toJSONSchema(openingReceipt)},
    sideEffects:[{kind:"write",target:"clientes-case",reversible:false}],
    requiresApproval:true,retryable:false,idempotency:"idempotent",
    tags:["clientes","child-repository"],
  });
  return {manifest:{packageName:"agntia-clientes",version:"0.1.0",origin:"agntia-clientes",contractVersion:1,capabilities:opening?[contract,openContract]:[contract]},
    executors:{[CLIENTES_CASE_READ]:async(raw,ctx)=>{
      const {caseId}=inputSchema.parse(raw);
      ctx.signal.throwIfAborted();
      if(!ctx.tenantId || !ctx.actorId || !ctx.idempotencyKey.trim()) throw Error("CLIENTES_CONTEXT_REQUIRED");
      const binding=await port.resolve(ctx,caseId);
      if(binding.tenantId!==ctx.tenantId || binding.actorId!==ctx.actorId || !await binding.current())
        throw Error("CLIENTES_ACCESS_DENIED");
      ctx.signal.throwIfAborted();
      const output=resultSchema.parse(await binding.readCase(caseId,ctx.signal));
      if(output.tenantId!==ctx.tenantId || output.id!==caseId || !await binding.current())
        throw Error("CLIENTES_RESULT_SCOPE_MISMATCH");
      ctx.signal.throwIfAborted();
      const result:CapabilityExecutionResult & {outcome:"confirmed"}={output,outcome:"confirmed"};
      return result;
    },...(opening?{[CLIENTES_CASE_OPEN]:async(raw:unknown,ctx:CapabilityExecutionContext)=>{
      const {eventId}=openingInput.parse(raw);
      ctx.signal.throwIfAborted();
      if(!ctx.tenantId || !ctx.actorId || !ctx.idempotencyKey.trim()) throw Error("CLIENTES_CONTEXT_REQUIRED");
      // Once dispatched, an exception is uncertain, not evidence of no effect.
      const output=openingReceipt.parse(await opening.open(ctx,eventId));
      if(output.tenantId!==ctx.tenantId || output.actorId!==ctx.actorId || output.eventId!==eventId)
        throw Error("CLIENTES_RECEIPT_SCOPE_MISMATCH");
      const result:CapabilityExecutionResult & {outcome:"confirmed"}={output,outcome:"confirmed",externalRef:output.caseId};
      return result;
    }}:{})}};
}
