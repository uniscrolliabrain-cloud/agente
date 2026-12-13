import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext, CapabilityExecutionResult } from "../../../../../packages/domain/src/capability-package.ts";

const inputSchema = z.strictObject({caseId:z.string().regex(/^[A-Za-z0-9_-]{3,200}$/)});
const resultSchema = z.strictObject({
  tenantId:z.string().min(1), id:z.string().min(1), state:z.string().min(1),
});
export const CLIENTES_CASE_READ = "clientes.case.read";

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
export function createClientesCapabilityPackage(port:ClientesReadPort):CapabilityPackage {
  const contract=capabilityContractSchema.parse({
    id:CLIENTES_CASE_READ, name:"Read authorized customer case", version:"1.0.0",
    kind:"tool", risk:"low", inputs:{schema:z.toJSONSchema(inputSchema)},
    outputs:{schema:z.toJSONSchema(resultSchema)},
    sideEffects:[{kind:"read",target:"clientes-case",reversible:true}],
    requiresApproval:false, retryable:false, idempotency:"idempotent",
    tags:["clientes","child-repository"],
  });
  return {manifest:{packageName:"agntia-clientes",version:"0.1.0",origin:"agntia-clientes",contractVersion:1,capabilities:[contract]},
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
    }}};
}
