// WORKSPACE_SHARED_PROJECTION_V1 - a bounded read projection, never a new authority.
import { AppError } from "../../errors.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { syntheticHumanActor } from "../../tenant-principal.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";
import type { AuthzDeps, PolicyContext } from "../authz/pdp.ts";
import type { PolicyResource } from "../../../../../packages/domain/src/policy.ts";
import { workspaceSharedKind, type WorkspaceReadPort, type WorkspaceSharedReadPort } from "./dispatcher.ts";

type ProjectionDefinition={resource:PolicyResource;fields:readonly string[]};
// Only native PDP resources and scalar display fields. In particular, never
// expose action payloads, task prompts, file paths, credentials or raw messages.
const projections:Readonly<Record<string,ProjectionDefinition>>={
  projects:{resource:"project",fields:["id","name","status","description","clientId","progressPct","checklistDone","checklistTotal","createdAt","updatedAt"]},
  tasks:{resource:"task",fields:["id","title","status","assignedTo","clientId","amountEur","createdAt","updatedAt"]},
  "agent-artifacts":{resource:"artifact",fields:["id","title","kind","summary","taskId","createdAt"]},
  actions:{resource:"action",fields:["id","title","kind","status","amountEur","executeAt","createdAt","updatedAt"]},
  notifications:{resource:"notification",fields:["id","title","read","createdAt"]},
  // File source is free-form (e.g. "Filled from <parent filename>").
  // Reading this file does not establish authority to disclose its parent.
  // Never send that string, signed URLs, paths or bytes through this projection.
  files:{resource:"file",fields:["id","name","mimeType","size","pageCount","createdAt"]},
};
type Dependencies=AuthzDeps & {
  db:Pick<TenantScopedStore,"scanByPrefix">;
  authorizeRead:WorkspaceReadPort;
};

export function createWorkspaceSharedProjectionReader(deps:Dependencies):WorkspaceSharedReadPort {
  return async request=>{
    const {tenantId,actorId,owner,kind,limit,workspaceId,queryId,queryVersion}=request;
    const scope=currentTenantScope();
    const principal={tenantId,actorId,owner};
    const assertPrincipal=async()=>{
      if(!scope||!tenantId||tenantId.includes(":")||!owner||actorId!==owner||
        scope.tenantId!==tenantId||scope.actorId!==actorId||!await deps.authorizeRead(principal))
        throw new AppError("Acceso denegado",403,{code:"WORKSPACE_SHARED_SCOPE_DENIED"});
    };
    await assertPrincipal();
    if(workspaceSharedKind(workspaceId,queryId,queryVersion)!==kind||
      !Number.isSafeInteger(limit)||limit<1||limit>200)
      throw new AppError("Consulta compartida no autorizada",403,{code:"WORKSPACE_SHARED_SCOPE_DENIED"});
    const definition=Object.hasOwn(projections,kind)?projections[kind]:undefined;
    // No implicit mapping from legacy business-records or whatsapp-inbox to
    // unrelated PDP resources. They need a native policy before exposure.
    if(!definition)throw new AppError("Politica de proyeccion no disponible",403,{code:"WORKSPACE_SHARED_POLICY_REQUIRED"});
    // Reconstruct only the conservative human identity after live membership
    // verification. No inferred owner/admin grants or authority from the query.
    const ctx:PolicyContext={tenantId,actor:syntheticHumanActor(actorId,tenantId)};
    const rows=await deps.db.scanByPrefix<Record<string,unknown>>(kind,tenantId,limit);
    if(rows.length>limit)throw Error("WORKSPACE_SHARED_RESULT_LIMIT");
    const result:{tenantId:string;value:Record<string,unknown>}[]=[];
    const owners:string[]=[];
    for(const row of rows){
      await assertPrincipal();
      if(!row.owner||row.owner.includes(":")||!row.value||typeof row.value!=="object"||Array.isArray(row.value))
        throw Error("WORKSPACE_SHARED_SOURCE_INVALID");
      const source=row.value;
      if(source.tenantId!==undefined&&source.tenantId!==tenantId)
        throw Error("WORKSPACE_SHARED_SOURCE_TENANT_MISMATCH");
      const target={ownerId:row.owner};
      if(await deps.pdp.can(ctx,"read",definition.resource,undefined,target)!=="allow")continue;
      const filtered=await deps.fieldFilter.filter(ctx,definition.resource,source,target);
      const value:Record<string,unknown>={};
      for(const field of definition.fields){
        if(!Object.hasOwn(filtered,field))continue;
        if(await deps.pdp.can(ctx,"read",definition.resource,field,target)!=="allow")continue;
        const scalar=filtered[field];
        if(scalar===null||typeof scalar==="boolean"||
          (typeof scalar==="number"&&Number.isFinite(scalar))||
          (typeof scalar==="string"&&scalar.length<=4096&&scalar!=="[REDACTED]"))
          value[field]=scalar;
      }
      if(typeof value.id!=="string"||!value.id)continue;
      // Record-level revocation after asynchronous field decisions.
      if(await deps.pdp.can(ctx,"read",definition.resource,undefined,target)!=="allow")continue;
      result.push({tenantId,value});
      owners.push(row.owner);
    }
    // Revalidate the complete bounded projection before disclosure: later
    // asynchronous reads may have revoked an earlier record or field.
    for(const [index,row] of result.entries()){
      await assertPrincipal();
      const target={ownerId:owners[index]!};
      if(await deps.pdp.can(ctx,"read",definition.resource,undefined,target)!=="allow")
        throw new AppError("Acceso revocado",403,{code:"WORKSPACE_SHARED_SCOPE_DENIED"});
      for(const field of Object.keys(row.value)){
        if(await deps.pdp.can(ctx,"read",definition.resource,field,target)!=="allow")
          throw new AppError("Acceso revocado",403,{code:"WORKSPACE_SHARED_SCOPE_DENIED"});
      }
    }
    await assertPrincipal();
    return result;
  };
}
