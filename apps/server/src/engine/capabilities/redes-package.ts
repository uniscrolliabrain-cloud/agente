import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";

const inputSchema = z.strictObject({});
const publicAccountSchema = z.strictObject({
  accountBindingId: z.string().min(1), brandRef: z.string().min(1),
  provider: z.string().min(1), remoteAccountId: z.string().min(1),
  state: z.enum(["connected","degraded","revoked"]),
  revision: z.number().int().positive(), lastVerifiedAt: z.string().min(1),
});
const accountsSchema = z.array(publicAccountSchema).max(1000);
export interface RedesHealthScope {
  tenantId: string;
  actorId: string;
  revision: string;
  readLocalHealth(): unknown;
}
/** Trusted server port; never accept identities, scopes or credentials from model input. */
export interface RedesHealthAuthorization {
  resolve(ctx: CapabilityExecutionContext): Promise<RedesHealthScope>;
  current(ctx: CapabilityExecutionContext, scope: RedesHealthScope): Promise<boolean>;
}
export function createRedesCapabilityPackage(auth: RedesHealthAuthorization): CapabilityPackage {
  const id = "social.account.health";
  const contract = capabilityContractSchema.parse({
    id, version:"1.0.0", name:id, kind:"tool",
    description:"Read authorized local account binding health; no provider connectivity probe.",
    inputs:{schema:z.toJSONSchema(inputSchema)}, outputs:{schema:z.toJSONSchema(accountsSchema)},
    risk:"low", sideEffects:[{kind:"read",target:"social-account-bindings",reversible:true}],
    idempotency:"idempotent", retryable:false, requiresApproval:false, tags:["social","child-repository"],
  });
  return {manifest:{packageName:"agntia-redes",version:"0.1.0",contractVersion:1,origin:"agntia-redes",capabilities:[contract]},
    executors:{[id]:async(raw,ctx)=>{
      inputSchema.parse(raw);
      ctx.signal.throwIfAborted();
      if (!ctx.tenantId.trim() || !ctx.actorId.trim() || !ctx.idempotencyKey.trim()) throw Error("REDES_CONTEXT_REQUIRED");
      const scope=await auth.resolve(ctx);
      if(scope.tenantId!==ctx.tenantId || scope.actorId!==ctx.actorId || !scope.revision.trim()) throw Error("REDES_SCOPE_MISMATCH");
      if(!await auth.current(ctx,scope)) throw Error("REDES_DENIED");
      ctx.signal.throwIfAborted();
      const output=accountsSchema.parse(scope.readLocalHealth());
      if(!await auth.current(ctx,scope)) throw Error("REDES_REVOKED");
      ctx.signal.throwIfAborted();
      return {outcome:"confirmed",output};
    }},
  };
}
