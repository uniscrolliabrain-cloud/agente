import type { AgentTask } from "../../../../packages/domain/src/agent.ts";
import { TenantScopedStore } from "../db-tenant.ts";
import { currentTenantScope } from "../tenant-scope.ts";
import { AppError } from "../errors.ts";
import type { AuthzDeps, PolicyContext } from "./authz/pdp.ts";
import type { Store } from "../db.ts";
type Cursor={cursorUpdatedAt?:string;cursorId?:string};
const PAGE=50;
export async function readTaskBoard(db:Store|TenantScopedStore,authz:AuthzDeps|undefined,ctx:PolicyContext|undefined,owner:string,cursor:Cursor){
 const scope=currentTenantScope();
 if(!authz||!ctx||ctx.actor.kind!=="human"||ctx.actor.id!==owner||!scope||scope.actorId!==owner||scope.tenantId!==ctx.tenantId||!(db instanceof TenantScopedStore))throw new AppError("Task board scope denied",403);
 const target={ownerId:owner};
 const authorize=async()=>{if(await authz.pdp.can(ctx,"read","task",undefined,target)!=="allow")throw new AppError("Task board access denied",403);};
 if(Boolean(cursor.cursorUpdatedAt)!==Boolean(cursor.cursorId))throw new AppError("Invalid cursor",422);
 await authorize();
 const rows=await db.listPaged<AgentTask>(owner,"tasks",{...cursor,limit:PAGE+1});
 if(rows.some(row=>row.data.tenantId!==ctx.tenantId))throw new AppError("Task board scope mismatch",409);
 const items=[];
 for(const {data:t} of rows.slice(0,PAGE)){
  items.push(await authz.fieldFilter.filter(ctx,"agentTask",{id:t.id,title:t.title,kind:t.kind,status:t.status,assignedTo:t.assignedTo??null,goalId:t.goalId??null,createdAt:t.createdAt,updatedAt:t.updatedAt,nextRunAt:t.nextRunAt??null,actionId:t.actionId??null},target));
 }
 await authorize();
 const last=rows[PAGE-1];
 return {tenantId:ctx.tenantId,items,nextCursor:rows.length>PAGE&&last?{cursorUpdatedAt:last.updatedAt,cursorId:last.data.id}:null};
}
