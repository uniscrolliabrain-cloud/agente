import {Hono} from "hono";
import {z} from "zod";
import type {Project} from "../../../packages/domain/src/agent.ts";
import type {TenantScopedStore} from "./db-tenant.ts";
import {currentTenantScope} from "./tenant-scope.ts";
import {AppError} from "./errors.ts";
import type {AuthzDeps,PolicyContext} from "./engine/authz/pdp.ts";
import type {WorkspaceReadPort} from "./engine/workspaces/dispatcher.ts";
export function portfolioRoutes(db:TenantScopedStore,authz:AuthzDeps,authorizeRead:WorkspaceReadPort){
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
 return app;
}
