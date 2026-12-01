import {createHash} from "node:crypto";
import {z} from "zod";
import type {TenantScopedStore} from "../db-tenant.ts";

const token=z.number().int().nonnegative().safe();
const money=z.number().finite().nonnegative();
const identity=z.strictObject({tenantId:z.string().min(1),owner:z.string().min(1),threadId:z.string().min(1),runId:z.string().min(1),modelId:z.string().min(1),selectionVersion:z.number().int().positive(),projectId:z.string().nullable(),campaignId:z.string().nullable()});
const measurement=z.strictObject({providerGenerationId:z.string().min(1),modelId:z.string().min(1),inputTokens:token.nullable(),outputTokens:token.nullable(),costUsd:money.nullable()});
export type CodeUsageIdentity=z.infer<typeof identity>;
export type CodeUsageMeasurement=z.infer<typeof measurement>;
const kind="code_llm_usage";
const digest=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
export class CodeUsageLedger{
 constructor(private readonly db:Pick<TenantScopedStore,"get"|"insertIfAbsent"|"compareAndSwap">,private readonly tenantId:string,private readonly owner:string){}
 private scope(raw:unknown){const i=identity.parse(raw);if(i.tenantId!==this.tenantId||i.owner!==this.owner)throw Error("CODE_USAGE_SCOPE_DENIED");return i;}
 async record(raw:unknown,evidence:unknown){
  const i=this.scope(raw),m=measurement.parse(evidence);
  if(m.modelId!==i.modelId)throw Error("CODE_USAGE_MODEL_MISMATCH");
  const id=digest([i.tenantId,i.owner,m.providerGenerationId]);
  const entry={id,identity:i,measurement:m,date:new Date().toISOString()};
  if(await this.db.insertIfAbsent(this.owner,kind,entry))return entry;
  const prior=await this.db.get<typeof entry>(this.owner,kind,id);
  if(!prior||digest(prior.identity)!==digest(i))throw Error("CODE_USAGE_BINDING_CONFLICT");
  const merged={...prior.measurement};
  for(const key of ["inputTokens","outputTokens","costUsd"] as const){
   const old=prior.measurement[key],next=m[key];
   if(old!==null&&next!==null&&old!==next)throw Error("CODE_USAGE_EVIDENCE_CONFLICT");
   merged[key]=old??next;
  }
  if(digest(merged)===digest(prior.measurement))return prior;
  const saved=await this.db.compareAndSwap<typeof entry>(this.owner,kind,id,{measurement:prior.measurement},{measurement:merged});
  if(!saved)throw Error("CODE_USAGE_RECONCILIATION_REQUIRED");
  return saved;
 }
}
// Provider-native response fields only. Missing fields are unknown, never zero.
export function parseOpenRouterUsage(raw:unknown,expectedModel:string):CodeUsageMeasurement|null{
 const parsed=z.object({id:z.string().min(1),model:z.string(),usage:z.object({prompt_tokens:token.nullish(),completion_tokens:token.nullish(),cost:money.nullish()}).nullish()}).safeParse(raw);
 if(!parsed.success||!parsed.data.usage)return null;
 const r=parsed.data;
 if(r.model!==expectedModel)throw Error("CODE_USAGE_MODEL_MISMATCH");
 return {providerGenerationId:r.id,modelId:r.model,inputTokens:r.usage?.prompt_tokens??null,outputTokens:r.usage?.completion_tokens??null,costUsd:r.usage?.cost??null};
}
