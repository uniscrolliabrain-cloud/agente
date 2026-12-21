import {verifyDocumentBytes} from "./document-content-integrity.ts";
import type {Files} from "./files.ts";
import {Hono} from "hono";
import {z} from "zod";
import type {Artifact} from "../../../packages/domain/src/index.ts";
import type {TenantScopedStore} from "./db-tenant.ts";
import {currentTenantScope} from "./tenant-scope.ts";
import {AppError} from "./errors.ts";
import type {AuthzDeps,PolicyContext} from "./engine/authz/pdp.ts";
import type {WorkspaceReadPort} from "./engine/workspaces/dispatcher.ts";
export function documentReadRoutes(db:TenantScopedStore,authz:AuthzDeps,authorizeRead:WorkspaceReadPort,files?:Pick<Files,"bytes">){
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
   items.push(await authz.fieldFilter.filter(ctx,"file",{id:f.id,name:f.name,mimeType:f.mimeType,size:f.size,createdAt:f.createdAt,pageCount:f.pageCount,...(f.contentSha256?{contentSha256:f.contentSha256}:{})},target));
  }
  await guard();
  const last=rows[49];
  return c.json({tenantId:ctx.tenantId,items,nextCursor:rows.length>50&&last?{cursorUpdatedAt:last.updatedAt,cursorId:last.data.id}:null});
 });
 const previewTypes=new Set(["text/plain","text/markdown","text/csv","text/yaml","application/json","application/xml","image/png","image/jpeg","image/gif","image/webp"]);
 app.get("/:id/content",async c=>{
  c.header("Cache-Control","no-store");
  const ctx=c.get("ctx"),owner=c.get("owner"),scope=currentTenantScope();
  if(!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId)throw new AppError("Document scope denied",403);
  const target={ownerId:owner};
  const guard=async()=>{
   if(!await authorizeRead({tenantId:ctx.tenantId,actorId:owner,owner})||await authz.pdp.can(ctx,"read","file",undefined,target)!=="allow"||await authz.pdp.can(ctx,"read","file","content",{...target,classification:"confidential"})!=="allow")throw new AppError("Document access denied",403);
   const marker=await authz.fieldFilter.filter(ctx,"file",{content:"allowed"},target);
   if(marker.content!=="allowed")throw new AppError("Document content denied",403);
  };
  const id=z.string().uuid().parse(c.req.param("id"));
  const {revision}=z.object({revision:z.string().regex(/^[a-f0-9]{64}$/)}).strict().parse(c.req.query());
  await guard();
  const read=async()=>{
   const f=await db.get<Artifact>(owner,"files",id);
   if(!f||f.id!==id)throw new AppError("Document unavailable",404);
   const dto={id:f.id,mimeType:f.mimeType,size:f.size,contentSha256:f.contentSha256};
   const visible=await authz.fieldFilter.filter(ctx,"file",dto,target);
   if(visible.id!==id||visible.mimeType!==f.mimeType||visible.size!==f.size||visible.contentSha256!==f.contentSha256||visible.contentSha256==="[REDACTED]")throw new AppError("Document access denied",403);
   if(f.contentSha256!==revision)throw new AppError("Document revision unavailable",409);
   if(!previewTypes.has(f.mimeType)||!Number.isSafeInteger(f.size)||f.size<1||f.size>10*1024*1024||(f.mimeType.startsWith("text/")||f.mimeType.startsWith("application/"))&&f.size>256000)throw new AppError("Preview unavailable",422);
   return f;
  };
  const f=await read();
  if(!files)throw new AppError("Preview unavailable",503);
  const bytes=await files.bytes(owner,id,ctx.tenantId);
  if(!verifyDocumentBytes(bytes,{size:f.size,sha256:revision}))throw new AppError("Document integrity mismatch",409);
  const current=await read();
  if(current.size!==f.size||current.mimeType!==f.mimeType)throw new AppError("Document revision changed",409);
  await guard();
  c.header("Content-Type",f.mimeType);
  c.header("Content-Disposition","attachment");
  c.header("X-Content-Type-Options","nosniff");
  c.header("X-Document-Revision",revision);
  return c.body(bytes);
 });
 return app;
}
