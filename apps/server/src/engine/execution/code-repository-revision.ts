import {z} from "zod";
import {createHash} from "node:crypto";
import type {TenantScopedStore} from "../../db-tenant.ts";
import {reconcileRepositoryInventory} from "./code-repository-inventory.ts";

const sha=z.string().regex(/^[a-f0-9]{40}$/);
const digest=z.string().regex(/^[a-f0-9]{64}$/);
const observation=z.strictObject({repositoryId:z.string().regex(/^[0-9]{1,30}$/),revision:sha,connectionId:z.string().min(1),connectionGeneration:z.number().int().nonnegative()});
const row=z.strictObject({id:digest,epoch:z.number().int().positive(),observation});
const kind="code_repository_revision_heads";
type Observation=z.infer<typeof observation>;
type Row=z.infer<typeof row>;
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");

// Trusted host supplies the current grant and an exact GitHub revision.
// The caller must take a fresh observation after a CAS conflict, not replay an old poll.
export class CodeRepositoryRevisionStore {
 constructor(private readonly db:Pick<TenantScopedStore,"get"|"insertIfAbsent"|"compareAndSwap">,private readonly tenantId:string,private readonly owner:string){}
 private key(repositoryId:string){return hash([this.tenantId,this.owner,repositoryId]);}
 private async read(id:string):Promise<Row|null>{
  const raw=await this.db.get(this.owner,kind,id);
  if(!raw)return null;
  const r=row.parse(raw);
  if(r.id!==id||this.key(r.observation.repositoryId)!==id)throw Error("CODE_REVISION_SCOPE_DENIED");
  return r;
 }
 async observe(raw:unknown,discovery:unknown,grants:unknown,expectedEpoch:number|null){
  const o=observation.parse(raw);
  const entry=reconcileRepositoryInventory(this.tenantId,discovery,grants).find(e=>e.repositoryId===o.repositoryId);
  if(entry?.state!=="eligible_for_onboarding"||entry.connectionId!==o.connectionId||entry.connectionGeneration!==o.connectionGeneration)throw Error("CODE_REVISION_AUTHORIZATION_REQUIRED");
  const id=this.key(o.repositoryId),prior=await this.read(id);
  if((prior?.epoch??null)!==expectedEpoch)throw Error("CODE_REVISION_REFRESH_REQUIRED");
  if(prior&&prior.observation.connectionId===o.connectionId&&prior.observation.connectionGeneration>o.connectionGeneration)throw Error("CODE_CONNECTION_STALE");
  if(prior&&JSON.stringify(prior.observation)===JSON.stringify(o))return prior;
  const next={id,epoch:(prior?.epoch??0)+1,observation:o};
  const saved=prior?await this.db.compareAndSwap<Row>(this.owner,kind,id,{epoch:prior.epoch},{epoch:next.epoch,observation:o}):await this.db.insertIfAbsent(this.owner,kind,next);
  if(!saved)throw Error("CODE_REVISION_REFRESH_REQUIRED");
  return row.parse(saved);
 }
 async current(repositoryId:string){return this.read(this.key(repositoryId));}
}

// Stable work identity across repeated observations, scoped to the connection generation.
// The canonical task/runner must claim this key durably before dispatch.
export function codeRevisionWorkKey(tenantId:string,owner:string,raw:unknown,planDigest:string){
 const o=observation.parse(raw);
 if(!tenantId||!owner)throw Error("CODE_REVISION_SCOPE_DENIED");
 return hash([tenantId,owner,o.repositoryId,o.connectionId,o.connectionGeneration,o.revision,digest.parse(planDigest)]);
}

// Historical receipts remain immutable. Only a receipt bound to the current
// observation and plan can establish availability; missing evidence is not success.
export function codeRevisionAvailability(current:Observation,planDigest:string,prepared:unknown){
 const o=observation.parse(current),p=digest.parse(planDigest);
 const evidence=z.strictObject({observation,planDigest:digest,receiptId:z.string().min(1),state:z.enum(["confirmed","blocked","unknown"])}).safeParse(prepared);
 if(!evidence.success||JSON.stringify(evidence.data.observation)!==JSON.stringify(o)||evidence.data.planDigest!==p)return "onboarding_required" as const;
 return evidence.data.state==="confirmed"?"prepared" as const:evidence.data.state;
}
