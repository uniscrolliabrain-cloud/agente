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

const prepareInput = z.strictObject({
  contentRef:z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/).max(128),
  companyRevision:z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/).max(128),
  accountBindingId:z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/).max(128),
});
type PrepareInput = z.infer<typeof prepareInput>;
const hex = z.string().regex(/^[a-f0-9]{64}$/);
const prepareOutput = z.strictObject({
 schemaVersion:z.literal(1), tenantId:z.string(), companyRevision:z.string(), contentRef:z.string(), brandRef:z.string(),
 accountBindingId:z.string(), accountRevision:z.number().int().positive(), provider:z.string(),
 payload:z.strictObject({text:z.string(),locale:z.enum(["es","en","fr"]),channel:z.string(),visibility:z.enum(["public","unlisted","private"]),assetRefs:z.array(z.string()),altText:z.string().nullable(),disclosures:z.array(z.string())}),
 assets:z.array(z.strictObject({assetRef:z.string(),digest:hex,mime:z.string(),byteSize:z.number().int().positive(),width:z.number().int().positive(),height:z.number().int().positive()})),
 slot:z.strictObject({at:z.string(),territory:z.string()}), approvalId:z.string(),payloadHash:hex,rightsHash:hex,policyHash:hex,slotHash:hex,
 revocationVersion:z.number().int().nonnegative(),status:z.literal("PREPARED"),published:z.literal(false),manifestId:hex,
});
export interface RedesPreparationScope {
 tenantId:string; actorId:string; revision:string;
 prepare():unknown;
}
/** The trusted parent resolves approved company content, asset evidence, live
 * account binding and approval. The model supplies references only. */
export interface RedesPreparationAuthorization {
 resolve(ctx:CapabilityExecutionContext,input:PrepareInput):Promise<RedesPreparationScope>;
 current(ctx:CapabilityExecutionContext,input:PrepareInput,scope:RedesPreparationScope):Promise<boolean>;
}
export function createRedesPreparationPackage(auth:RedesPreparationAuthorization):CapabilityPackage {
 const id="social.publication.prepare";
 const contract=capabilityContractSchema.parse({
  id,version:"1.0.0",name:id,kind:"tool",
  description:"Prepare an approved social publication manifest; never publish.",
  inputs:{schema:z.toJSONSchema(prepareInput)},outputs:{schema:z.toJSONSchema(prepareOutput)},
  risk:"medium",sideEffects:[{kind:"write",target:"runtime-preparation-receipt",reversible:false}],
  idempotency:"idempotent",retryable:false,requiresApproval:false,tags:["social","child-repository","preparation-only"],
 });
 return {manifest:{packageName:"agntia-redes-preparation",version:"0.1.0",contractVersion:1,origin:"agntia-redes",capabilities:[contract]},
 executors:{[id]:async(raw,ctx)=>{
  const input=prepareInput.parse(raw);
  ctx.signal.throwIfAborted();
  if(!ctx.tenantId.trim()||!ctx.actorId.trim()||!ctx.idempotencyKey.trim())throw Error("REDES_CONTEXT_REQUIRED");
  const scope=await auth.resolve(ctx,input);
  if(scope.tenantId!==ctx.tenantId||scope.actorId!==ctx.actorId||!scope.revision.trim())throw Error("REDES_SCOPE_MISMATCH");
  if(!await auth.current(ctx,input,scope))throw Error("REDES_DENIED");
  ctx.signal.throwIfAborted();
  const output=prepareOutput.parse(scope.prepare());
  if(output.tenantId!==ctx.tenantId||output.contentRef!==input.contentRef||output.companyRevision!==input.companyRevision||output.accountBindingId!==input.accountBindingId)throw Error("REDES_MANIFEST_SCOPE_MISMATCH");
  if(Buffer.byteLength(JSON.stringify(output),"utf8")>512*1024)throw Error("REDES_OUTPUT_BUDGET");
  if(!await auth.current(ctx,input,scope))throw Error("REDES_REVOKED");
  ctx.signal.throwIfAborted();
  return {outcome:"confirmed",output};
 }}};
}
