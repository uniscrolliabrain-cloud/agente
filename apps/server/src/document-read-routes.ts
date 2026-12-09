import {Hono} from "hono";
import {z} from "zod";
import type {Artifact} from "../../../packages/domain/src/index.ts";
import type {TenantScopedStore} from "./db-tenant.ts";
import {currentTenantScope} from "./tenant-scope.ts";
import {AppError} from "./errors.ts";
import type {AuthzDeps,PolicyContext} from "./engine/authz/pdp.ts";
import type {WorkspaceReadPort} from "./engine/workspaces/dispatcher.ts";
export function documentReadRoutes(db:TenantScopedStore,authz:AuthzDeps,authorizeRead:WorkspaceReadPort){
 const app=new Hono<{Variables:{owner:string;ctx:PolicyContext}}>();
 app.get("/",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("Document scope denied",403);
  const target={ownerId:owner};
  const guard=async()=>{if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner})||await authz.pdp.can(ctx,"read","file",undefined,target)!=="allow")throw new AppError("Document access denied",403);};
  const cursor=z.object({cursorUpdatedAt:z.string().datetime({offset:true}).optional(),cursorId:z.string().min(1).max(200).optional()}).strict().parse(c.req.query());
  if(Boolean(cursor.cursorUpdatedAt)!==Boolean(cursor.cursorId))throw new AppError("Invalid cursor",422);
  await guard();
  const rows=await db.listPaged<Artifact>(owner,"files",{...cursor,limit:51});
  const items=[];
  for(const {data:f} of rows.slice(0,50)){
   items.push(await authz.fieldFilter.filter(ctx,"file",{id:f.id,name:f.name,mimeType:f.mimeType,size:f.size,createdAt:f.createdAt,pageCount:f.pageCount},target));
  }
  await guard();
  const last=rows[49];
  return c.json({tenantId:ctx.tenantId,items,nextCursor:rows.length>50&&last?{cursorUpdatedAt:last.updatedAt,cursorId:last.data.id}:null});
 });
 return app;
}
