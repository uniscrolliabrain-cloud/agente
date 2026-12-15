// OBSERVATION_LEARNING_V1 - entrenamiento agentico y consumo, a partir de los sobres de prompt:
// - que metodos confirmados se han usado en turnos, cuantas veces, con que revision y si la
//   revision usada esta por detras de la vigente (uso obsoleto);
// - consumo estimado por carril y persona: bytes de prompt (entrada) y de respuesta (salida)
//   convertidos a tokens (~4 bytes/token) y, si se configura OBSERVATION_MODEL_PRICES
//   (JSON {"fast":{"in":0.3,"out":1.2},...} en euros por millon de tokens), coste estimado.
// Las estimaciones históricas se conservan separadas de los tokens declarados por el proveedor.
import { providerUsageCensus } from "./provider-usage.ts";
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";

const BYTES_PER_TOKEN = 4;
function prices(): Record<string, { in: number; out: number }> {
  try { return JSON.parse(process.env.OBSERVATION_MODEL_PRICES ?? "{}"); } catch { return {}; }
}

export async function learningCensus(db: Store, tenantId: string, period: { from: string; until: string }, cognition: boolean) {
  if (!cognition) return { methodUse: [], providerUsage: null, consumption: { lanes: [], byPersona: [], estimated: true, priced: false } };
  return withCognitionTenant(db, tenantId, async () => {
    const providerUsage = await providerUsageCensus(db,tenantId,period).catch(()=>null);
    const use = await db.rawQuery<{ method: string; revision: number; uses: number; last: string }>(
      `SELECT data->'turnContext'->'method'->>'methodId' AS method, (data->'turnContext'->'method'->>'revision')::int AS revision,
        count(*)::int AS uses, max(created_at) AS last FROM cognition_v2_prompts
       WHERE tenant=$1 AND data->'turnContext'->'method' IS NOT NULL AND created_at >= $2::timestamptz AND created_at < $3::timestamptz
       GROUP BY 1,2 ORDER BY 3 DESC LIMIT 100`, [tenantId, period.from, period.until]);
    const heads = await db.rawQuery<{ method: string; revision: number; state: string }>(
      `SELECT data->>'methodId' AS method, (data->>'revision')::int AS revision, data->>'state' AS state
       FROM records WHERE owner=$1 AND kind='company-method-heads'`, [`${tenantId}:${tenantId}`]);
    const lanes = await db.rawQuery<{ lane: string; prompts: number; inBytes: number; outBytes: number }>(
      `SELECT p.lane, count(*)::int AS prompts, coalesce(sum((p.data->>'tokens')::bigint + (p.data->>'messageTokens')::bigint),0)::bigint AS "inBytes",
        coalesce(sum(length(coalesce(r.response,''))),0)::bigint AS "outBytes"
       FROM cognition_v2_prompts p LEFT JOIN cognition_v2_chat_runs r ON r.tenant=p.tenant AND r.id=p.data->>'runKey'
       WHERE p.tenant=$1 AND p.created_at >= $2::timestamptz AND p.created_at < $3::timestamptz GROUP BY 1`, [tenantId, period.from, period.until]);
    const personas = await db.rawQuery<{ persona: string; turns: number; inBytes: number; outBytes: number }>(
      `SELECT coalesce(r.persona_id,'(sin persona)') AS persona, count(*)::int AS turns,
        coalesce(sum((p.data->>'tokens')::bigint + (p.data->>'messageTokens')::bigint),0)::bigint AS "inBytes", coalesce(sum(length(coalesce(r.response,''))),0)::bigint AS "outBytes"
       FROM cognition_v2_prompts p JOIN cognition_v2_chat_runs r ON r.tenant=p.tenant AND r.id=p.data->>'runKey'
       WHERE p.tenant=$1 AND p.lane='fast' AND p.created_at >= $2::timestamptz AND p.created_at < $3::timestamptz GROUP BY 1 ORDER BY 2 DESC LIMIT 30`, [tenantId, period.from, period.until]);
    const price = prices(), priced = Object.keys(price).length > 0;
    const tok = (b: unknown) => Math.round(Number(b ?? 0) / BYTES_PER_TOKEN);
    const cost = (lane: string, inT: number, outT: number) => price[lane] ? +((inT * price[lane]!.in + outT * price[lane]!.out) / 1e6).toFixed(4) : null;
    return {
      providerUsage,
      methodUse: use.map((u) => { const head = heads.find((h) => h.method === u.method);
        return { method: u.method, revision: Number(u.revision), uses: Number(u.uses), last: String(u.last), current: head ? { revision: Number(head.revision), state: head.state } : null,
          stale: head ? head.state !== "confirmed" || Number(head.revision) > Number(u.revision) : null }; }),
      consumption: { estimated: true, priced,
        lanes: lanes.map((l) => { const i = tok(l.inBytes), o = tok(l.outBytes); return { lane: l.lane, prompts: Number(l.prompts), inTokens: i, outTokens: o, costEur: cost(l.lane, i, o) }; }),
        byPersona: personas.map((p) => { const i = tok(p.inBytes), o = tok(p.outBytes); return { persona: p.persona, turns: Number(p.turns), inTokens: i, outTokens: o, costEur: cost("fast", i, o) }; }) },
    };
  });
}
export type LearningCensus = Awaited<ReturnType<typeof learningCensus>>;
