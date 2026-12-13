import { z } from "zod";
import type { CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";
import { createRedesPreparationPackage } from "./redes-package.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import { digest } from "../cognition/v2/storage.ts";
import type { CapabilityRegistry } from "./registry.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";

const recordSchema=z.strictObject({id:z.string(),tenantId:z.string(),revision:z.string().min(1),snapshot:z.unknown(),account:z.unknown()});
type Store={get<T>(owner:string,kind:string,id:string):Promise<T|null>};
type Target={registry:CapabilityRegistry;executors:Map<string,ToolExecutor>};
type Input={contentRef:string;companyRevision:string;accountBindingId:string};
/** Internal projection populated by the trusted company compiler, never HTTP/model.
 * Missing projection or authorization fails closed. No synthetic data at startup. */
export async function mountRedesPreparation(target:Target,db:Store,member:(ctx:CapabilityExecutionContext)=>Promise<boolean>){
 const moduleName="agntia-redes";
 const sdk=await import(moduleName);
 if(typeof sdk.preparePublication!=="function"||typeof sdk.AccountRegistry!=="function")throw Error("REDES_SDK_INVALID");
 async function read(ctx:CapabilityExecutionContext,input:Input){
  if(!await member(ctx))throw Error("REDES_MEMBERSHIP_DENIED");
  const raw=await db.get(ctx.tenantId,"redes-approved-projections",input.contentRef);
  const rec=recordSchema.parse(raw);
  if(rec.id!==input.contentRef||rec.tenantId!==ctx.tenantId)throw Error("REDES_PROJECTION_SCOPE");
  const snapshot=sdk.PreparationSnapshotSchema.parse(rec.snapshot);
  if(snapshot.tenantId!==ctx.tenantId||snapshot.contentRef!==input.contentRef||snapshot.companyRevision!==input.companyRevision||snapshot.accountBindingId!==input.accountBindingId)throw Error("REDES_PROJECTION_BINDING");
  const account=z.object({tenantId:z.string(),accountBindingId:z.string(),brandRef:z.string(),provider:z.string(),remoteAccountId:z.string(),remoteWorkspaceId:z.string().nullable(),credentialRef:z.string(),revision:z.number().int().positive(),state:z.enum(["connected","degraded","revoked"]),lastVerifiedAt:z.string()}).strict().parse(rec.account);
  if(account.tenantId!==ctx.tenantId||account.accountBindingId!==input.accountBindingId)throw Error("REDES_ACCOUNT_SCOPE");
  return {rec,snapshot,account};
 }
 const pkg=createRedesPreparationPackage({
  resolve:async(ctx,input)=>{
   const data=await read(ctx,input);
   const registry=new sdk.AccountRegistry();registry.register(data.account);
   return {tenantId:ctx.tenantId,actorId:ctx.actorId,revision:digest(data.rec),prepare:()=>sdk.preparePublication(registry,ctx.tenantId,{...data.snapshot,evaluatedAt:new Date().toISOString()})};
  },
  current:async(ctx,input,scope)=>{try{return digest((await read(ctx,input)).rec)===scope.revision;}catch{return false;}},
 });
 const m=pkg.manifest;
 return installCapabilityPackages(target,[{packageName:m.packageName,version:m.version,origin:m.origin,manifestDigest:digest(m)}],[pkg]);
}
