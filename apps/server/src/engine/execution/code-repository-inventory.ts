import {z} from "zod";
const id=z.string().regex(/^[0-9]{1,30}$/);
const discovered=z.strictObject({repositoryId:id,repository:z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/),defaultBranch:z.string().min(1).max(255),archived:z.boolean(),commitSha:z.string().regex(/^[a-f0-9]{40}$/).optional()});
const grant=z.strictObject({tenantId:z.string().min(1),repositoryId:id,connectionId:z.string().min(1),connectionGeneration:z.number().int().nonnegative(),enabled:z.boolean()});
// Discovery is not authorization. Grants must originate from the trusted host.
export function reconcileRepositoryInventory(tenantId:string,rawDiscovery:unknown,rawGrants:unknown){
 const entries=z.array(discovered).max(10000).parse(rawDiscovery),grants=z.array(grant).max(10000).parse(rawGrants);
 if(!tenantId||grants.some(g=>g.tenantId!==tenantId))throw Error("TENANT_SCOPE_DENIED");
 const byId=new Map(grants.map(g=>[g.repositoryId,g]));
 if(byId.size!==grants.length||new Set(entries.map(e=>e.repositoryId)).size!==entries.length||new Set(entries.map(e=>e.repository.toLowerCase())).size!==entries.length)throw Error("DUPLICATE_REPOSITORY");
 return entries.map(e=>{const g=byId.get(e.repositoryId);return {...e,state:e.archived?"archived":g?.enabled?"eligible_for_onboarding":"authorization_required",connectionId:g?.enabled?g.connectionId:undefined,connectionGeneration:g?.enabled?g.connectionGeneration:undefined};});
}
