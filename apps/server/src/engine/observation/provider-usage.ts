// Provider-declared usage is observational, never a billing receipt or execution authority.
import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import type { ProviderUsage, UsageObserver } from "../cognition/v2/provider.ts";
export const PROVIDER_USAGE_KIND = "observation-provider-usage";
export type UsageScope = {tenantId:string;lane:"fast"|"slow";persona:string|null;correlation:string|null};
export async function observeProviderCall<T>(db:Store,scope:UsageScope,call:(observer:UsageObserver)=>Promise<T>):Promise<T>{
  const id=randomUUID();
  let usage:ProviderUsage|null=null;
  let outcome="failed";
  try{
    const result=await call(u=>{if(usage===null)usage=u});
    outcome="returned";
    return result;
  }finally{
    // OBSERVATION_USAGE_NON_BLOCKING_V1 - la telemetria nunca retrasa ni bloquea el turno: no se
    // espera, y si hay una transaccion abierta se escribe despues del commit (fuera de ella).
    const u=usage as ProviderUsage|null;
    const valid=(x:unknown)=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0?x:null;
    const record={id,tenantId:scope.tenantId,lane:scope.lane,persona:scope.persona,correlation:scope.correlation,
      at:new Date().toISOString(),outcome,provider:u?.provider??null,model:u?.model??null,
      inputTokens:valid(u?.inputTokens),outputTokens:valid(u?.outputTokens)};
    const persist=()=>{void withCognitionTenant(db,scope.tenantId,()=>db.put(scope.tenantId+":observation",PROVIDER_USAGE_KIND,record))
      .catch(()=>console.warn("[observation] provider usage persistence failed"));};
    try{ if(!db.afterCommit(persist)) persist(); }catch{ console.warn("[observation] provider usage persistence failed"); }
  }
}
export async function providerUsageCensus(db:Store,tenantId:string,period:{from:string;until:string}){
  return withCognitionTenant(db,tenantId,async()=>{
    const rows=await db.rawQuery<{lane:string;persona:string|null;provider:string|null;model:string|null;calls:number;reported:number;inputTokens:number|null;outputTokens:number|null}>(`
      SELECT data->>'lane' AS lane,data->>'persona' AS persona,data->>'provider' AS provider,data->>'model' AS model,
      count(*)::int AS calls,
      count(*) FILTER(WHERE data->>'inputTokens' IS NOT NULL AND data->>'outputTokens' IS NOT NULL)::int AS reported,
      sum((data->>'inputTokens')::bigint) AS "inputTokens",sum((data->>'outputTokens')::bigint) AS "outputTokens"
      FROM records WHERE owner=$1 AND kind=$2 AND data->>'tenantId'=$3
      AND (data->>'at')::timestamptz >= $4::timestamptz AND (data->>'at')::timestamptz < $5::timestamptz
      GROUP BY 1,2,3,4 ORDER BY 1,2,3,4`,[tenantId+":observation",PROVIDER_USAGE_KIND,tenantId,period.from,period.until]);
    return {source:"provider_reported" as const,billingVerified:false,groups:rows.map(r=>({...r,calls:Number(r.calls),reported:Number(r.reported),inputTokens:r.inputTokens===null?null:Number(r.inputTokens),outputTokens:r.outputTokens===null?null:Number(r.outputTokens)}))};
  });
}
