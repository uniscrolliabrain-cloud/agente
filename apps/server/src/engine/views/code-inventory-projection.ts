import {reconcileRepositoryInventory} from "../execution/code-repository-inventory.ts";
import {adaptCodeRepositoryView} from "./code-workspace-adapter.ts";
import {z} from "zod";
import {codeOnboardingStages,type CodeOnboardingReceipts} from "../execution/code-onboarding-receipts.ts";
const observation=z.strictObject({tenantId:z.string().min(1),workspaceId:z.string().min(1),viewId:z.string().min(1),discovery:z.unknown(),grants:z.unknown(),complete:z.boolean(),sourceAsOf:z.iso.datetime({offset:true}),stale:z.boolean()});
// Internal host boundary only: never accept grants or observations from a client.
export function projectCodeInventory(raw:unknown){
 const i=observation.parse(raw);
 const visible=reconcileRepositoryInventory(i.tenantId,i.discovery,i.grants).filter(r=>r.state==="eligible_for_onboarding"||(r.state==="archived"&&r.connectionId!==undefined));
 return adaptCodeRepositoryView({tenantId:i.tenantId,workspaceId:i.workspaceId,viewId:i.viewId,items:visible.slice(0,200).map(({repositoryId,repository,state,commitSha})=>({repositoryId,repository,state,commitSha})),coverage:i.complete&&visible.length<=200?"complete":"partial",...(i.complete?{total:visible.length}:{}),sourceAsOf:i.sourceAsOf,stale:i.stale});
}

type ReadinessBinding={tenantId:string;owner:string;taskId:string;repositoryId:string;revision:string;planDigest:string};
export async function readCodeRepositoryReadiness(binding:ReadinessBinding,store:Pick<CodeOnboardingReceipts,"read"|"readStage">){
 try{
  const final=await store.read(binding);
  if(final.state!=="confirmed")return "unknown" as const;
  for(const stage of codeOnboardingStages){
   const receipt=await store.readStage(binding,stage);
   if(receipt?.state!=="confirmed")return "unknown" as const;
  }
  return "ready" as const;
 }catch{return "unknown" as const;}
}
// Host resolves current task and reviewed plan from durable admission, never client input.
export async function projectCodeInventoryWithReadiness(raw:unknown,resolve:(repositoryId:string,revision:string,connectionId:string,generation:number)=>Promise<{binding:ReadinessBinding;store:Pick<CodeOnboardingReceipts,"read"|"readStage">}|null>){
 const i=observation.parse(raw);
 const visible=reconcileRepositoryInventory(i.tenantId,i.discovery,i.grants).filter(r=>r.state==="eligible_for_onboarding"||(r.state==="archived"&&r.connectionId!==undefined));
 const items=[];
 for(const r of visible.slice(0,200)){
  let state:string=r.state;
  if(!i.stale&&r.state==="eligible_for_onboarding"&&r.commitSha&&r.connectionId&&r.connectionGeneration!==undefined){
   try{
    const current=await resolve(r.repositoryId,r.commitSha,r.connectionId,r.connectionGeneration);
    if(current&&current.binding.tenantId===i.tenantId&&current.binding.repositoryId===r.repositoryId&&current.binding.revision===r.commitSha)state=await readCodeRepositoryReadiness(current.binding,current.store);
   }catch{state="unknown";}
  }
  items.push({repositoryId:r.repositoryId,repository:r.repository,state,commitSha:r.commitSha});
 }
 return adaptCodeRepositoryView({tenantId:i.tenantId,workspaceId:i.workspaceId,viewId:i.viewId,items,coverage:i.complete&&visible.length<=200?"complete":"partial",...(i.complete?{total:visible.length}:{}),sourceAsOf:i.sourceAsOf,stale:i.stale});
}
