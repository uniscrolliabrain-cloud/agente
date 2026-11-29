// The workspace catalogue is descriptive. Execution belongs to the runtime.
import { z } from "zod";
import { currentTenantScope } from "../../tenant-scope.ts";
import { workspaceContextSchema,workspaceCommandEnvelopeSchema,workspaceQueryEnvelopeSchema } from "../../../../../packages/workspaces/src/contracts/index.ts";
import type { WorkspaceModule, WorkspaceContext, WorkspaceCommandEnvelope, WorkspaceQueryEnvelope, WorkspaceServices, CommandResult, QueryResult } from "@agente/workspaces";

export type WorkspacePrincipal={tenantId:string;owner:string;actorId:string};
export type WorkspaceReadPort=(principal:WorkspacePrincipal)=>Promise<boolean>;
type Ports={
  // Fresh human membership/private self-read only, never a command grant.
  authorizeRead:WorkspaceReadPort;
  workspaceIds?:()=>readonly string[];
  // Trusted composition must route to the existing kernel/runtime, not module.handle.
  executeGovernedCommand?:(module:WorkspaceModule,context:WorkspaceContext,envelope:WorkspaceCommandEnvelope)=>Promise<CommandResult>;
};
const queryResultSchema=z.strictObject({status:z.enum(["ok","empty","forbidden"]),items:z.array(z.unknown()).max(500),
  total:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional(),nextCursor:z.string().max(200).optional()});
const commandResultSchema=z.strictObject({status:z.enum(["ok","rejected","deferred"]),entityId:z.string().min(1).max(200).optional(),reason:z.string().max(1000).optional()});
const forbidden=():QueryResult<unknown>=>({status:"forbidden",items:[]});

export class WorkspaceDispatcher {
  constructor(private readonly services:WorkspaceServices,private readonly ports?:Ports){}
  async authorizeRead(principal:WorkspacePrincipal){
    const scope=currentTenantScope();
    if(!scope||!principal.tenantId||principal.tenantId.includes(":")||!principal.owner||principal.actorId!==principal.owner||
      scope.tenantId!==principal.tenantId||scope.actorId!==principal.actorId||!this.ports)return false;
    return await this.ports.authorizeRead({...principal})===true;
  }
  private bound(module:WorkspaceModule,context:WorkspaceContext,workspaceId:string){
    return context.workspaceId===module.manifest.id&&workspaceId===module.manifest.id&&context.actorKind==="user"&&context.permissions.length===0;
  }
  async dispatchCommand(module:WorkspaceModule,rawContext:WorkspaceContext,rawEnvelope:WorkspaceCommandEnvelope):Promise<CommandResult>{
    const context=workspaceContextSchema.strict().parse(rawContext),envelope=workspaceCommandEnvelopeSchema.strict().parse(rawEnvelope);
    if(!this.bound(module,context,envelope.workspaceId)||!await this.authorizeRead(context))return {status:"rejected",reason:"WORKSPACE_SCOPE_DENIED"};
    if(!Object.hasOwn(module.commands,envelope.command))return {status:"rejected",reason:"WORKSPACE_COMMAND_UNKNOWN"};
    const handler=module.commands[envelope.command];
    if(!handler||handler.commandId!==envelope.command||handler.version!==envelope.version)return {status:"rejected",reason:"WORKSPACE_COMMAND_VERSION"};
    if(!this.ports?.executeGovernedCommand)return {status:"rejected",reason:"WORKSPACE_GOVERNED_COMMAND_REQUIRED"};
    return commandResultSchema.parse(await this.ports.executeGovernedCommand(module,structuredClone(context),structuredClone(envelope)));
  }
  async dispatchQuery(module:WorkspaceModule,rawContext:WorkspaceContext,rawEnvelope:WorkspaceQueryEnvelope):Promise<QueryResult<unknown>>{
    const context=workspaceContextSchema.strict().parse(rawContext),envelope=workspaceQueryEnvelopeSchema.strict().parse(rawEnvelope);
    if(!this.bound(module,context,envelope.workspaceId)||!await this.authorizeRead(context))return forbidden();
    if(!Object.hasOwn(module.queries,envelope.query))throw Error("WORKSPACE_QUERY_UNKNOWN");
    const handler=module.queries[envelope.query];
    if(!handler||handler.queryId!==envelope.query||handler.version!==envelope.version)throw Error("WORKSPACE_QUERY_VERSION");
    // Only private records in the selected workspace. No shared-owner reads,
    // credentials, writes, bus, or arbitrary kind access through this port.
    const prefix="ws-"+module.manifest.id+"-";
    const check=async(owner:string,kind:string)=>{
      const otherNamespace=this.ports?.workspaceIds?.().some(id=>id!==module.manifest.id&&id.startsWith(module.manifest.id+"-")&&kind.startsWith("ws-"+id+"-"));
      if(owner!==context.owner||!kind.startsWith(prefix)||otherNamespace||!await this.authorizeRead(context))
        throw Error("WORKSPACE_QUERY_SCOPE_DENIED");
    };
    const deny=async()=>{throw Error("WORKSPACE_QUERY_READ_ONLY");};
    const readOnly:WorkspaceServices={db:{
      get:async <T>(owner:string,kind:string,id:string)=>{await check(owner,kind);return this.services.db.get<T>(owner,kind,id);},
      list:async <T>(owner:string,kind:string,options?:{limit?:number})=>{
        await check(owner,kind);
        const limit=options?.limit??envelope.limit;
        if(!Number.isSafeInteger(limit)||limit<1||limit>envelope.limit)throw Error("WORKSPACE_QUERY_LIMIT");
        return this.services.db.list<T>(owner,kind,{limit});
      },
      put:deny,insertIfAbsent:deny,remove:deny,
    }};
    const result=queryResultSchema.parse(await handler.handle(readOnly,structuredClone(context),structuredClone(envelope)));
    if(!await this.authorizeRead(context))return forbidden();
    if(result.status==="forbidden")return forbidden();
    if(result.items.some(item=>{
      if(!item||typeof item!=="object"||Array.isArray(item))return false;
      const row=item as Record<string,unknown>;
      return (row.tenantId!==undefined&&row.tenantId!==context.tenantId)||(row.workspaceId!==undefined&&row.workspaceId!==context.workspaceId);
    }))throw Error("WORKSPACE_QUERY_RESULT_SCOPE_INVALID");
    if(result.items.length>envelope.limit||(result.status==="empty"&&(result.items.length!==0||result.total!==undefined&&result.total!==0))||
       (result.status==="ok"&&result.items.length===0)||(result.total!==undefined&&result.total<result.items.length))
      throw Error("WORKSPACE_QUERY_RESULT_INVALID");
    return result;
  }
}
