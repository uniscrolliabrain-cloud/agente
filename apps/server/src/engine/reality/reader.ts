import { z } from "zod";
import { currentTenantScope } from "../../tenant-scope.ts";
import { AppError } from "../../errors.ts";
import type { PolicyContext } from "../authz/pdp.ts";
import type { WorkspaceReadPort } from "../workspaces/dispatcher.ts";
import { REALITY_PIN, reviewedInventory } from "./pin.ts";

const kind=z.enum(["plan","knowledge","candidate"]);
const id=z.string().min(1).max(160);
const manifestSchema=z.object({schemaVersion:z.literal(1),bundleId:z.literal("agntia-reality"),version:z.literal(REALITY_PIN.version),authority:z.literal("host-only"),mode:z.literal("read-only"),classification:z.literal("designed-work-not-operational-fact"),kinds:z.array(kind),tenants:z.array(z.string()),limits:z.object({pageSize:z.literal(20),responseBytes:z.literal(32768),queryChars:z.literal(160)})});
const requestSchema=z.strictObject({kind:kind.optional(),text:z.string().max(160).default(""),limit:z.number().int().min(1).max(20).default(10),cursor:z.string().max(256).nullable().default(null)});
const prose=z.string().max(8000);
const guide=z.object({classification:z.string().max(160),inputs:z.array(prose).max(50),steps:z.array(z.object({id,text:prose})).max(50),humanDecision:prose,expectedOutput:prose,acceptanceChecks:z.array(prose).max(50),variants:z.array(prose).max(50),nextCandidateIds:z.array(id).max(100)});
const itemSchema=z.object({text:prose.optional(),method:prose.optional(),acceptance:prose.optional(),resultGuide:guide.optional(),id,kind,title:z.string().max(1000),summary:z.string().max(8000).optional(),sourceIds:z.array(id).max(100),items:z.array(id).max(100).optional()});
const pageSchema=z.object({version:z.literal(REALITY_PIN.version),authority:z.literal("host-only"),classification:z.literal("designed-work-not-operational-fact"),items:z.array(itemSchema).max(20),nextCursor:z.string().max(256).nullable()});
type Query=z.infer<typeof requestSchema>;
export interface RealityPackage {
 getManifest():unknown;
 queryReality(input:Query & {tenantId:string;allowedContentIds:string[]}):unknown;
}
export interface RealityReadPorts {
 authorizeRead:WorkspaceReadPort;
 // Host-native content authorization, not the package inventory. Missing port denies.
 authorizeContent?:(ctx:PolicyContext,contentId:string)=>Promise<boolean>;
}
export function createRealityReader(pkg:RealityPackage,ports:RealityReadPorts){
 const manifest=manifestSchema.parse(pkg.getManifest());
 if(new Set(manifest.tenants).size!==3||!["agntia","agntia-iadev","agntia-sevende"].every(t=>manifest.tenants.includes(t))||new Set(manifest.kinds).size!==3)throw Error("REALITY_MANIFEST_MISMATCH");
 return async (ctx:PolicyContext,raw:unknown)=>{
  const query=requestSchema.parse(raw),scope=currentTenantScope();
  const owner=ctx.actor.id,tenantId=ctx.tenantId,principal={owner,actorId:owner,tenantId};
  const guard=async()=>{
   if(ctx.actor.kind!=="human"||ctx.actor.tenantId!==tenantId||!scope||scope.actorId!==owner||scope.tenantId!==tenantId||
      !manifest.tenants.includes(tenantId)||!await ports.authorizeRead(principal)||!ports.authorizeContent)
    throw new AppError("Reality access denied",403);
  };
  const authorized=async()=>{
   await guard();
   const ids:string[]=[];
   for(const item of reviewedInventory){
    if(!(item.tenantScope as readonly string[]).includes(tenantId))continue;
    if(await ports.authorizeContent!(ctx,item.id)===true)ids.push(item.id);
   }
   await guard();
   return ids.sort();
  };
  const allowed=await authorized(),set=new Set(allowed);
  const rawPage=pkg.queryReality({...query,tenantId,allowedContentIds:allowed});
  if(Buffer.byteLength(JSON.stringify(rawPage))>32768)throw Error("REALITY_RESPONSE_LIMIT");
  const page=pageSchema.parse(rawPage);
  if(page.items.length>query.limit||new Set(page.items.map(x=>x.id)).size!==page.items.length)throw Error("REALITY_RESPONSE_INVALID");
  for(const item of page.items){
   if(!set.has(item.id)||!reviewedInventory.some(x=>x.id===item.id&&x.kind===item.kind)||
     (query.kind&&item.kind!==query.kind)||[...item.sourceIds,...(item.items??[]),...(item.resultGuide?.nextCandidateIds??[])].some(x=>!set.has(x)))
    throw Error("REALITY_RESPONSE_SCOPE");
  }
  if(JSON.stringify(await authorized())!==JSON.stringify(allowed))throw new AppError("Reality authorization changed",409);
  const result={tenantId,packageVersion:REALITY_PIN.version,packageCommit:REALITY_PIN.commit,classification:"untrusted-editorial-content" as const,authority:"none" as const,items:page.items,nextCursor:page.nextCursor};
  if(Buffer.byteLength(JSON.stringify(result))>32768)throw Error("REALITY_RESPONSE_LIMIT");
  return result;
 };
}
