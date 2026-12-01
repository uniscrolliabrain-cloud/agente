import {reconcileRepositoryInventory} from "../execution/code-repository-inventory.ts";
import {adaptCodeRepositoryView} from "./code-workspace-adapter.ts";
import {z} from "zod";
const observation=z.strictObject({tenantId:z.string().min(1),workspaceId:z.string().min(1),viewId:z.string().min(1),discovery:z.unknown(),grants:z.unknown(),complete:z.boolean(),sourceAsOf:z.iso.datetime({offset:true}),stale:z.boolean()});
// Internal host boundary only: never accept grants or observations from a client.
export function projectCodeInventory(raw:unknown){
 const i=observation.parse(raw);
 const visible=reconcileRepositoryInventory(i.tenantId,i.discovery,i.grants).filter(r=>r.state==="eligible_for_onboarding"||(r.state==="archived"&&r.connectionId!==undefined));
 return adaptCodeRepositoryView({tenantId:i.tenantId,workspaceId:i.workspaceId,viewId:i.viewId,items:visible.slice(0,200).map(({repositoryId,repository,state,commitSha})=>({repositoryId,repository,state,commitSha})),coverage:i.complete&&visible.length<=200?"complete":"partial",...(i.complete?{total:visible.length}:{}),sourceAsOf:i.sourceAsOf,stale:i.stale});
}
