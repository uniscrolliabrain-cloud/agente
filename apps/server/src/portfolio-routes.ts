import {Hono} from "hono";
import {z} from "zod";
import type {Project} from "../../../packages/domain/src/agent.ts";
import type {TenantScopedStore} from "./db-tenant.ts";
import {currentTenantScope} from "./tenant-scope.ts";
import {AppError} from "./errors.ts";
import type {AuthzDeps,PolicyContext} from "./engine/authz/pdp.ts";
import type {WorkspaceReadPort} from "./engine/workspaces/dispatcher.ts";
const refId=z.string().min(1).max(200);
const methodRef=z.strictObject({methodId:refId,purpose:refId,revision:z.number().int().positive(),documentId:refId,sourceRevision:z.number().int().positive(),blockId:refId,sourceDigest:z.string().regex(/^[a-f0-9]{64}$/)});
const manualInput=z.strictObject({requestId:z.string().uuid(),expectedUpdatedAt:z.iso.datetime({offset:true}),method:methodRef,result:z.string().trim().min(1).max(10000)});
type ManualInput=z.infer<typeof manualInput>;
type ManualResult=ManualInput & {id:string;tenantId:string;projectId:string;authorActorId:string;source:"human_reported";recordedAt:string};
/** Trusted composition only: resolve the currently confirmed method, including
 * fresh source authorization. Never accept a client reference as proof. */
export interface PortfolioManualPorts {
 resolveConfirmedMethod(ctx:PolicyContext,ref:z.infer<typeof methodRef>):Promise<z.infer<typeof methodRef>|null>;
 /** Methods this person has confirmed and that still stand. */
 listMethods(ctx:PolicyContext):Promise<z.infer<typeof methodRef>[]>;
 /** Live company permission to report one's own work. */
 canRecord(ctx:PolicyContext):Promise<boolean>;
}
const manualKind="project-manual-results";
const sameMethod=(a:z.infer<typeof methodRef>,b:z.infer<typeof methodRef>)=>a.methodId===b.methodId&&a.purpose===b.purpose&&a.revision===b.revision&&a.documentId===b.documentId&&a.sourceRevision===b.sourceRevision&&a.blockId===b.blockId&&a.sourceDigest===b.sourceDigest;
export function portfolioRoutes(db:TenantScopedStore,authz:AuthzDeps,authorizeRead:WorkspaceReadPort,manual?:PortfolioManualPorts){
 const app=new Hono<{Variables:{owner:string;ctx:PolicyContext}}>();
 app.get("/projects",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("Portfolio scope denied",403);
  const target={ownerId:owner};
  const guard=async()=>{if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner})||await authz.pdp.can(ctx,"read","project",undefined,target)!=="allow")throw new AppError("Portfolio access denied",403);};
  const cursor=z.object({cursorUpdatedAt:z.string().datetime({offset:true}).optional(),cursorId:z.string().min(1).max(200).optional()}).strict().parse(c.req.query());
  if(Boolean(cursor.cursorUpdatedAt)!==Boolean(cursor.cursorId))throw new AppError("Invalid cursor",422);
  await guard();
  const rows=await db.listPaged<Project>(owner,"projects",{...cursor,limit:51});
  const items=[];
  for(const {data:p} of rows.slice(0,50)){
   items.push(await authz.fieldFilter.filter(ctx,"project",{id:p.id,name:p.name,status:p.status,clientId:p.clientId??null,createdAt:p.createdAt,updatedAt:p.updatedAt},target));
  }
  await guard();
  const last=rows[49];
  return c.json({tenantId:ctx.tenantId,items,nextCursor:rows.length>50&&last?{cursorUpdatedAt:last.updatedAt,cursorId:last.data.id}:null});
 });
 // Read the native project, not a synthetic portfolio chapter. No writes or dispatch.
 app.get("/projects/:id",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("Portfolio scope denied",403);
  const target={ownerId:owner};
  const guard=async()=>{if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner})||await authz.pdp.can(ctx,"read","project",undefined,target)!=="allow")throw new AppError("Portfolio access denied",403);};
  const id=z.string().min(1).max(200).parse(c.req.param("id"));
  await guard();
  const project=await db.get<Project>(owner,"projects",id);
  if(!project||project.id!==id)throw new AppError("Project not found",404);
  const item=await authz.fieldFilter.filter(ctx,"project",{id:project.id,name:project.name,status:project.status,description:project.description,blocks:project.blocks,updatedAt:project.updatedAt},target);
  await guard();
  return c.json({tenantId:ctx.tenantId,item});
 });
 // Manual evidence is not a task, a receipt of effect or a method publication.
 app.post("/projects/:id/manual-results",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("Portfolio scope denied",403);
  const target={ownerId:owner};
  const guard=async()=>{
   if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner})||
      await authz.pdp.can(ctx,"read","project",undefined,target)!=="allow"||manual&&!await manual.canRecord(ctx))throw new AppError("Manual result access denied",403);
  };
  await guard();
  if(!manual)throw new AppError("Confirmed method resolver unavailable",503);
  const projectId=refId.parse(c.req.param("id")),input=manualInput.parse(await c.req.json());
  const id=input.requestId.toLowerCase();
  const matches=(row:ManualResult)=>row.tenantId===ctx.tenantId&&row.authorActorId===owner&&row.projectId===projectId&&row.id===id&&row.expectedUpdatedAt===input.expectedUpdatedAt&&row.result===input.result&&sameMethod(row.method,input.method);
  const checkMethod=async()=>{
   const resolved=await manual.resolveConfirmedMethod(ctx,input.method);
   if(!resolved||!sameMethod(resolved,input.method))throw new AppError("Confirmed method revision changed",409);
  };
  const saved=await db.transaction(async tx=>{
   await guard();
   const prior=await tx.get<ManualResult>(owner,manualKind,id);
   if(prior){if(!matches(prior))throw new AppError("Manual result idempotency conflict",409);return prior;}
   const project=await tx.get<Project>(owner,"projects",projectId);
   if(!project||project.id!==projectId)throw new AppError("Project not found",404);
   if(project.updatedAt!==input.expectedUpdatedAt)throw new AppError("Project revision changed",409);
   await checkMethod();
   await guard();
   // CAS fences the exact project revision before appending evidence, without
   // altering its business content. Both writes use the same Store transaction.
   const fence=await tx.compareAndSwap<Project>(owner,"projects",projectId,{id:projectId,updatedAt:input.expectedUpdatedAt},{updatedAt:input.expectedUpdatedAt});
   if(!fence)throw new AppError("Project revision changed",409);
   await checkMethod();
   await guard();
   const row:ManualResult={...input,requestId:id,id,tenantId:ctx.tenantId,projectId,authorActorId:owner,source:"human_reported",recordedAt:new Date().toISOString()};
   const inserted=await tx.insertIfAbsent(owner,manualKind,row);
   if(inserted)return inserted;
   const concurrent=await tx.get<ManualResult>(owner,manualKind,id);
   if(!concurrent||!matches(concurrent))throw new AppError("Manual result idempotency conflict",409);
   return concurrent;
  });
  await guard();
  return c.json({tenantId:ctx.tenantId,receipt:{id:saved.id,projectId:saved.projectId,authorActorId:saved.authorActorId,source:saved.source,recordedAt:saved.recordedAt,method:saved.method}});
 });
 app.get("/methods",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("Portfolio scope denied",403);
  if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner}))throw new AppError("Portfolio access denied",403);
  return c.json({tenantId:ctx.tenantId,methods:await manual?.listMethods(ctx)??[]});
 });
 app.get("/projects/:id/manual-results",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("Portfolio scope denied",403);
  const guard=async()=>{if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner})||await authz.pdp.can(ctx,"read","project","manualResults",{ownerId:owner})!=="allow")throw new AppError("Manual result access denied",403);};
  const projectId=refId.parse(c.req.param("id"));
  await guard();
  if(!await db.get<Project>(owner,"projects",projectId))throw new AppError("Project not found",404);
  const rows=(await db.list<ManualResult>(owner,manualKind)).filter(r=>r.projectId===projectId&&r.tenantId===ctx.tenantId&&r.authorActorId===owner&&r.source==="human_reported")
   .sort((a,b)=>b.recordedAt.localeCompare(a.recordedAt)).slice(0,50);
  await guard();
  return c.json({tenantId:ctx.tenantId,results:rows.map(r=>({id:r.id,projectId,authorActorId:r.authorActorId,source:r.source,recordedAt:r.recordedAt,method:r.method,result:r.result}))});
 });
 app.get("/projects/:id/manual-results/:resultId",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("Portfolio scope denied",403);
  const target={ownerId:owner};
  const guard=async()=>{if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner})||await authz.pdp.can(ctx,"read","project",undefined,target)!=="allow"||await authz.pdp.can(ctx,"read","project","manualResults",{...target,classification:"internal"})!=="allow")throw new AppError("Manual result access denied",403);};
  const projectId=refId.parse(c.req.param("id")),id=z.string().uuid().parse(c.req.param("resultId")).toLowerCase();
  await guard();
  const project=await db.get<Project>(owner,"projects",projectId);
  const row=await db.get<ManualResult>(owner,manualKind,id);
  if(!project||project.id!==projectId||!row||row.id!==id||row.projectId!==projectId||row.tenantId!==ctx.tenantId||row.authorActorId!==owner||row.source!=="human_reported")throw new AppError("Manual result not found",404);
  await guard();
  return c.json({tenantId:ctx.tenantId,receipt:{id:row.id,projectId,authorActorId:row.authorActorId,source:row.source,recordedAt:row.recordedAt,method:row.method,result:row.result}});
 });
 return app;
}
