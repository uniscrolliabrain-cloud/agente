import {z} from "zod";
import {OPENROUTER_BASE_URL} from "../llm-config.ts";
import type {ProviderSpec} from "../kernel/config/provider-spec.ts";
import type {TenantScopedStore} from "../db-tenant.ts";
import {currentTenantScope,runInTenantScope} from "../tenant-scope.ts";
import {CodeUsageLedger} from "./code-usage-ledger.ts";
import {codeMeteredTransport} from "./code-metered-transport.ts";

const modelId=z.string().max(200).regex(/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:-]+$/).refine(id=>!id.startsWith("openrouter/"));
const selection=z.strictObject({modelId,priceClass:z.enum(["free","paid"])});
export type CodeModelSelection=z.infer<typeof selection>;
const catalog=z.object({data:z.array(z.object({id:z.string(),name:z.string(),pricing:z.object({prompt:z.string(),completion:z.string()}).passthrough()})).max(10000)});
const zero=(v:unknown)=>typeof v==="string"&&/^0+(?:\.0+)?$/.test(v);
const priceClass=(p:Record<string,unknown>)=>Object.values(p).every(zero)?"free" as const:"paid" as const;
export async function readCodeModelCatalog(transport:typeof fetch=fetch){
 const response=await transport(OPENROUTER_BASE_URL+"/models",{signal:AbortSignal.timeout(10000),redirect:"error"});
 if(!response.ok)throw Error("CODE_MODEL_CATALOG_UNAVAILABLE");
 const data=catalog.parse(await response.json()).data;
 return data.filter(m=>modelId.safeParse(m.id).success).map(m=>({id:m.id,name:m.name,priceClass:priceClass(m.pricing)}));
}
type Policy={allowedModels:string[];allowPaid:boolean;apiKey:string};
export type CodeModelPolicyResolver=(tenantId:string,owner:string)=>Promise<Policy|null>;
const policySchema=z.strictObject({allowedModels:z.array(modelId).max(10000),allowPaid:z.boolean(),apiKey:z.string().min(1).max(2000)});
const kind="code_thread_model";
const row=z.strictObject({id:z.string(),tenantId:z.string(),owner:z.string(),version:z.number().int().positive(),selection:selection.nullable()});
export class CodeThreadModels {
 constructor(private readonly db:Pick<TenantScopedStore,"get"|"insertIfAbsent"|"compareAndSwap">,private readonly tenantId:string,private readonly owner:string,private readonly policy:CodeModelPolicyResolver,private readonly transport:typeof fetch=fetch,private readonly threadBinding?: (id:string)=>Promise<boolean>,private readonly attribution?: (id:string)=>Promise<{projectId:string|null;campaignId:string|null}>){}
 private async assertThread(id:string){
  if(currentTenantScope()?.tenantId!==this.tenantId||currentTenantScope()?.actorId!==this.owner||!this.owner)throw Error("CODE_MODEL_SCOPE_DENIED");
  if(this.threadBinding ? !await this.threadBinding(id) : !await this.db.get(this.owner,"threads",id))throw Error("CODE_THREAD_NOT_FOUND");
 }
 private async read(id:string){
  await this.assertThread(id);
  const raw=await this.db.get(this.owner,kind,id);
  if(!raw)return null;
  const r=row.parse(raw);
  if(r.id!==id||r.tenantId!==this.tenantId||r.owner!==this.owner)throw Error("CODE_MODEL_SCOPE_DENIED");
  return r;
 }
 async get(id:string){const r=await this.read(id);return {version:r?.version??0,selection:r?.selection??null};}
 async available(id:string){
  await this.assertThread(id);
  const p=policySchema.parse(await this.policy(this.tenantId,this.owner));
  return (await readCodeModelCatalog(this.transport)).filter(m=>p.allowedModels.includes(m.id)&&(p.allowPaid||m.priceClass==="free"));
 }
 private async permitted(s:CodeModelSelection):Promise<ProviderSpec>{
  const p=policySchema.parse(await this.policy(this.tenantId,this.owner));
  if(!p.allowedModels.includes(s.modelId)||(!p.allowPaid&&s.priceClass==="paid")||s.modelId==="openrouter/free"||s.modelId==="openrouter/auto")throw Error("CODE_MODEL_DENIED");
  const m=(await readCodeModelCatalog(this.transport)).find(m=>m.id===s.modelId);
  if(!m||m.priceClass!==s.priceClass)throw Error("CODE_MODEL_UNAVAILABLE_OR_PRICE_CHANGED");
  if(s.priceClass==="free"&&!s.modelId.endsWith(":free"))throw Error("CODE_FREE_MODEL_NOT_PINNED");
  return {provider:"openrouter",model:s.modelId,apiKey:p.apiKey,baseUrl:OPENROUTER_BASE_URL};
 }
 async set(id:string,raw:unknown,expectedVersion:number){
  const next=selection.nullable().parse(raw);
  const prior=await this.read(id);
  if((prior?.version??0)!==expectedVersion)throw Error("CODE_MODEL_VERSION_CONFLICT");
  if(next)await this.permitted(next);
  const value={id,tenantId:this.tenantId,owner:this.owner,version:expectedVersion+1,selection:next};
  const saved=prior?await this.db.compareAndSwap(this.owner,kind,id,{version:expectedVersion},{version:value.version,selection:next}):await this.db.insertIfAbsent(this.owner,kind,value);
  if(!saved)throw Error("CODE_MODEL_VERSION_CONFLICT");
  return {version:value.version,selection:next};
 }
 // Resolve once per run; no fallback to another model or lane on denial.
 async resolve(id:string,runId?:string){
  if(currentTenantScope()?.tenantId!==this.tenantId||currentTenantScope()?.actorId!==this.owner)throw Error("CODE_MODEL_SCOPE_DENIED");
  // Ordinary legacy conversations have no selection; only existing selections require a thread binding.
  const raw=await this.db.get(this.owner,kind,id);
  if(!raw)return null;
  const r=await this.read(id);
  if(!r?.selection)return null;
  const profile=await this.permitted(r.selection);
  const scope={tenantId:this.tenantId,actorId:this.owner};
  const attribution=runId&&this.attribution?await this.attribution(id):{projectId:null,campaignId:null};
  const ledger=new CodeUsageLedger(this.db,this.tenantId,this.owner);
  const transport=runId?codeMeteredTransport(profile.model,r.selection.priceClass,measurement=>
   runInTenantScope(scope,()=>ledger.record({tenantId:this.tenantId,owner:this.owner,threadId:id,runId,modelId:profile.model,selectionVersion:r.version,...attribution},measurement)),this.transport):undefined;
  return {version:r.version,profile,selection:r.selection,transport};
 }
}
