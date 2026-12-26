import {z} from "zod";
import {parseViewEnvelope} from "../../../../../packages/domain/src/view-envelope.ts";
const row=z.object({repositoryId:z.string().min(1).max(200),repository:z.string().min(1).max(200),state:z.enum(["archived","authorization_required","eligible_for_onboarding","blocked","ready","unknown"]),commitSha:z.string().regex(/^[a-f0-9]{40}$/).optional()});
const input=z.strictObject({tenantId:z.string().min(1).max(100),workspaceId:z.string().min(1).max(100),viewId:z.string().min(1).max(100),items:z.array(row).max(200),coverage:z.enum(["complete","partial","unknown"]),sourceAsOf:z.iso.datetime({offset:true}).optional(),stale:z.boolean().optional(),total:z.number().int().nonnegative().optional()});
// Trusted query boundary supplies tenant and observations. No action grant here.
export function adaptCodeRepositoryView(raw:unknown,now=new Date()){
 const parsed=input.safeParse(raw);if(!parsed.success)return null;
 const i=parsed.data;
 if(new Set(i.items.map(r=>r.repositoryId)).size!==i.items.length)return null;
 if(i.total!==undefined&&(i.total<i.items.length||(i.coverage==="complete"&&i.total!==i.items.length)))return null;
 const generatedAt=now.toISOString();
 const rows=i.items.map(r=>({repositoryId:r.repositoryId,repository:r.repository,state:r.state,commitSha:r.commitSha??null}));
 return parseViewEnvelope({id:i.workspaceId+":"+i.viewId,tenantId:i.tenantId,workspaceId:i.workspaceId,
 spec:{kind:"table",title:"Repositorios",columns:[{key:"repository",label:"Repositorio"},{key:"state",label:"Estado",type:"chip"},{key:"commitSha",label:"Revisión"}],rows},
 provenance:[{source:"workspace",ref:i.workspaceId+"/"+i.viewId,...(i.sourceAsOf?{asOf:i.sourceAsOf}:{})}],
 freshness:{generatedAt,sourceAsOf:i.sourceAsOf,stale:!i.sourceAsOf||i.stale!==false},
 permissions:{canView:true,canAct:[]},coverage:{state:i.coverage},source:{provider:"workspace",workspaceId:i.workspaceId},generatedAt});
}
