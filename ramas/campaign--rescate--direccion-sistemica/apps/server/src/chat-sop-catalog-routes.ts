import {Hono} from "hono";
import {bodyLimit} from "hono/body-limit";
import {inspectionPrincipal, inspectionRequestSchema, inspectOperation, inspectCapabilityCatalog, describeInspectionCapability, type InspectionPorts, type CatalogReadPorts} from "./engine/authority/inspection.ts";
import type {SOP} from "../../../packages/domain/src/sop.ts";
import type {TenantScopedStore} from "./db-tenant.ts";
import {currentTenantScope} from "./tenant-scope.ts";
import {AppError} from "./errors.ts";
import type {AuthzDeps,PolicyContext} from "./engine/authz/pdp.ts";
import type {WorkspaceReadPort} from "./engine/workspaces/dispatcher.ts";
export interface ChatInspectionDeps {
 inspection:InspectionPorts;
 catalog:CatalogReadPorts;
 /** Host-provided read authorization for exact references; absent means deny. */
 authorizeReference(ctx:PolicyContext,target:import("../../../packages/domain/src/operation-proposal.ts").OperationTarget,
  /** Contract just read from the same catalog; avoids resolving the whole bundle once per item. */
  listed?:{id:string;name:string;version:string}):Promise<boolean>;
}
export function chatSopCatalogRoutes(db:TenantScopedStore,authz:AuthzDeps,authorizeRead:WorkspaceReadPort,deps?:ChatInspectionDeps){
 const app=new Hono<{Variables:{owner:string;ctx:PolicyContext}}>();
 app.get("/",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("SOP scope denied",403);
  const target={ownerId:owner};
  const guard=async()=>{if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner})||await authz.pdp.can(ctx,"read","sop",undefined,target)!=="allow")throw new AppError("SOP access denied",403);};
  await guard();
  const rows=await db.list<SOP>(owner,"sops",{limit:51});
  const items=[];
  for(const sop of rows.slice(0,50)){
   const item=await authz.fieldFilter.filter(ctx,"sop",{id:sop.id,name:sop.name,active:sop.active,version:sop.version},target);
   if(typeof item.id==="string"&&item.id!=="[REDACTED]"&&typeof item.name==="string"&&item.name!=="[REDACTED]")items.push(item);
  }
  await guard();
  return c.json({tenantId:ctx.tenantId,items,truncated:rows.length>50});
 });
 // New surfaces share the same authenticated workspace boundary. No operation
 // admission or runtime dispatcher is exposed from this router.
 const guardInspection=async(ctx:PolicyContext,owner:string)=>{
  let actor:string;
  try { actor=inspectionPrincipal(ctx); } catch { throw new AppError("Inspection scope denied",403); }
  if(actor!==owner||!await authorizeRead({tenantId:ctx.tenantId,actorId:actor,owner})||
    await authz.pdp.can(ctx,"read","sop",undefined,{ownerId:owner})!=="allow")
   throw new AppError("Inspection access denied",403);
  if(!deps)throw new AppError("Inspection unavailable",503);
  if(!await deps.inspection.member(ctx.tenantId,actor))throw new AppError("Inspection access denied",403);
  return deps;
 };
 app.get("/capabilities",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),ports=await guardInspection(ctx,owner);
  const catalog=await inspectCapabilityCatalog(ports.catalog,ctx);
  const items=[];
  for(const item of catalog.items){
   if(!await ports.authorizeReference(ctx,{kind:"capability",capabilityId:item.id,contractDigest:item.contractDigest},item))continue;
   const safe=await authz.fieldFilter.filter(ctx,"sop",{id:item.id,name:item.name,version:item.version},{ownerId:owner});
   if(safe.id!==item.id||safe.name!==item.name||safe.version!==item.version)continue;
   items.push(item);
  }
  await guardInspection(ctx,owner);
  // Re-read selection and reauthorize the disclosed references; no stale cache.
  const current=await inspectCapabilityCatalog(ports.catalog,ctx);
  if(JSON.stringify(current)!==JSON.stringify(catalog))throw new AppError("Inspection catalog changed",409);
  // Human policies are fixed for the process; only identity and membership can change while
  // listing, so one live recheck after the last read covers every disclosed reference.
  const last=items.at(-1);
  if(last&&!await ports.authorizeReference(ctx,{kind:"capability",capabilityId:last.id,contractDigest:last.contractDigest},last))
   throw new AppError("Inspection access changed",403);
  return c.json({...catalog,items});
 });
 app.post("/inspect",bodyLimit({maxSize:65536}),async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),ports=await guardInspection(ctx,owner);
  let raw:unknown;
  try{raw=await c.req.json();}catch{throw new AppError("Invalid inspection request",400);}
  const parsed=inspectionRequestSchema.safeParse(raw);
  if(!parsed.success)throw new AppError("Invalid inspection request",422);
  const req=parsed.data;
  if(!await ports.authorizeReference(ctx,req.target))throw new AppError("Reference unavailable",404);
  const result=await inspectOperation(ports.inspection,ctx,req);
  const contract=req.target.kind==="capability"&&result.status!=="denied"
   ?await describeInspectionCapability(ports.catalog,ctx,req.target):null;
  await guardInspection(ctx,owner);
  if(!await ports.authorizeReference(ctx,req.target))throw new AppError("Reference unavailable",404);
  if(req.target.kind==="capability"&&result.status!=="denied"&&!contract)
   throw new AppError("Reference unavailable",404);
  // The host reference guard must authorize inspection metadata as a whole,
  // not merely catalog visibility. No raw inputs, results or provider data.
  return c.json({...result,contract});
 });
 return app;
}
