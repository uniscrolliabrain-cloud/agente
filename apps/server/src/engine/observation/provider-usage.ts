// Provider-declared usage is observational, never a billing receipt or execution authority.
import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import type { ProviderUsage, UsageObserver } from "../cognition/v2/provider.ts";
export const PROVIDER_USAGE_KIND = "observation-provider-usage";
export type UsageScope = {tenantId:string;lane:"fast"|"slow";persona:string|null;correlation:string|null};
// TOPE_DEL_DIA_V1 - lo que una empresa puede gastar en modelos en un día, hable una persona, trabaje el fondo o suene una alarma.
// Todas las llamadas gobernadas pasan por aquí. Si la cuenta falla, no se corta la conversación.
const TOPE = 3_000_000, RATO = 20_000;
export const topeDelDia = () => { const n = Number(process.env.TOPE_TOKENS_DIA); return Number.isSafeInteger(n) && n > 0 ? n : TOPE; };
export class TopeDelDia extends Error { constructor() { super("Hoy ya se ha llegado al tope de uso de la inteligencia. Mañana sigue sola; si hace falta antes, se puede subir."); this.name = "TopeDelDia"; } }
const cuentas = new WeakMap<object, Map<string, { at: number; dia: string; tokens: number }>>();
export async function gastadoHoy(db: Store, tenantId: string, now = Date.now()): Promise<number> {
  const mine = cuentas.get(db) ?? new Map<string, { at: number; dia: string; tokens: number }>(); cuentas.set(db, mine);
  const dia = new Date(now).toISOString().slice(0, 10), known = mine.get(tenantId);
  if (known && known.dia === dia && now - known.at < RATO) return known.tokens;
  const [row] = await withCognitionTenant(db, tenantId, () => db.rawQuery<{ n: number | string | null }>(`
    SELECT sum(coalesce((data->>'inputTokens')::bigint,0)+coalesce((data->>'outputTokens')::bigint,0)) AS n FROM records
    WHERE owner=$1 AND kind=$2 AND data->>'tenantId'=$3 AND data->>'at' >= $4`, [tenantId + ":observation", PROVIDER_USAGE_KIND, tenantId, dia]));
  const tokens = Number(row?.n ?? 0); mine.set(tenantId, { at: now, dia, tokens }); return tokens;
}
export const enElTope = async (db: Store, tenantId: string, parte = 1): Promise<boolean> => { try { return await gastadoHoy(db, tenantId) >= topeDelDia() * parte; } catch { return false; } };

export async function observeProviderCall<T>(db:Store,scope:UsageScope,call:(observer:UsageObserver)=>Promise<T>):Promise<T>{
  if(await enElTope(db,scope.tenantId))throw new TopeDelDia();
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
    const suma=cuentas.get(db)?.get(scope.tenantId); if(suma)suma.tokens+=(record.inputTokens??0)+(record.outputTokens??0);
    const persist=()=>{void withCognitionTenant(db,scope.tenantId,()=>db.put(scope.tenantId+":observation",PROVIDER_USAGE_KIND,record))
      .catch(()=>console.warn("[observation] provider usage persistence failed"));};
    try{ if(!db.afterCommit(persist)) persist(); }catch{ console.warn("[observation] provider usage persistence failed"); }
  }
}
/** GASTO_A_LA_VISTA_V1 - lo que se paga por pieza y no por palabras (imágenes, vídeos) o ya viene con su precio. */
export async function apuntaCoste(db: Store, tenantId: string, c: { persona: string | null; model: string; usd: number }): Promise<void> {
  if (!(c.usd > 0)) return;
  await withCognitionTenant(db, tenantId, () => db.put(tenantId + ":observation", PROVIDER_USAGE_KIND, { id: randomUUID(), tenantId, lane: "fast", persona: c.persona, correlation: null, at: new Date().toISOString(), outcome: "returned", provider: "openrouter", model: c.model, inputTokens: null, outputTokens: null, usd: c.usd }))
    .catch(() => console.warn("[observation] provider usage persistence failed"));
}
export interface UsoDeModelo { lane: string; persona: string | null; provider: string | null; model: string | null; calls: number; inputTokens: number; outputTokens: number; usd: number }
export async function usoPorModelo(db: Store, tenantId: string, from: string): Promise<UsoDeModelo[]> {
  const rows = await withCognitionTenant(db, tenantId, () => db.rawQuery<Record<keyof UsoDeModelo, string | number | null>>(`
    SELECT data->>'lane' AS lane, data->>'persona' AS persona, data->>'provider' AS provider, data->>'model' AS model, count(*)::int AS calls,
    coalesce(sum((data->>'inputTokens')::bigint),0) AS "inputTokens", coalesce(sum((data->>'outputTokens')::bigint),0) AS "outputTokens", coalesce(sum((data->>'usd')::numeric),0) AS usd
    FROM records WHERE owner=$1 AND kind=$2 AND data->>'tenantId'=$3 AND data->>'at' >= $4 AND data->>'model' IS NOT NULL GROUP BY 1,2,3,4`, [tenantId + ":observation", PROVIDER_USAGE_KIND, tenantId, from]));
  return rows.map((r) => ({ lane: String(r.lane), persona: r.persona as string | null, provider: r.provider as string | null, model: r.model as string | null, calls: Number(r.calls), inputTokens: Number(r.inputTokens), outputTokens: Number(r.outputTokens), usd: Number(r.usd) }));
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
