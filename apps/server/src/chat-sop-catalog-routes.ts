import {Hono} from "hono";
import type {SOP} from "../../../packages/domain/src/sop.ts";
import type {TenantScopedStore} from "./db-tenant.ts";
import {currentTenantScope} from "./tenant-scope.ts";
import {AppError} from "./errors.ts";
import type {AuthzDeps,PolicyContext} from "./engine/authz/pdp.ts";
import type {WorkspaceReadPort} from "./engine/workspaces/dispatcher.ts";
export function chatSopCatalogRoutes(db:TenantScopedStore,authz:AuthzDeps,authorizeRead:WorkspaceReadPort){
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
 return app;
}
