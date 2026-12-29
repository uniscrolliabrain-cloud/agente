// OBSERVATION_EFFECTS_V1 - recibos de efectos de negocio (idempotency-claims de la empresa): por
// capacidad, cuantos estan confirmados por el adaptador, aceptados sin confirmar, pendientes, sin
// efecto o inciertos, y la lista de los que hay que reconciliar. Misma clasificacion que el lector
// de recibos de Cognition V2 (businessEffectState). Solo lee metadatos.
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import { businessEffectState } from "../cognition/v2/business-receipts.ts";

export async function effectsCensus(db: Store, tenantId: string, period: { from: string; until: string }) {
  return withCognitionTenant(db, tenantId, async () => {
    const rows = await db.rawQuery<{ id: string; capability: string; status: string; outcome: string | null; reconciled: string | null; operation: string; at: string }>(
      `SELECT id, data->>'capabilityId' AS capability, data->>'status' AS status, data->>'outcome' AS outcome, data->'reconciliation'->>'outcome' AS reconciled,
        coalesce(data->'operation'->>'kind','?') || ':' || coalesce(data->'operation'->>'id','?') AS operation, updated_at AS at
       FROM records WHERE owner=$1 AND kind='idempotency-claims' AND data->>'tenantId'=$2
       AND updated_at >= $3::timestamptz AND updated_at < $4::timestamptz ORDER BY updated_at DESC LIMIT 2000`,
      [`${tenantId}:${tenantId}`, tenantId, period.from, period.until]);
    const byCapability = new Map<string, Record<string, number>>();
    const toReconcile: { id: string; capability: string; state: string; operation: string; at: string }[] = [];
    for (const r of rows) {
      // Lo que una persona ya aclaró no vuelve a pedir que se aclare.
      const state = r.reconciled ? `reconciled_${r.reconciled}` : businessEffectState(r.status, r.outcome);
      const m = byCapability.get(r.capability) ?? {};
      m[state] = (m[state] ?? 0) + 1;
      byCapability.set(r.capability, m);
      if (state === "uncertain" || state === "accepted_unconfirmed" || state === "pending")
        toReconcile.push({ id: r.id, capability: r.capability, state, operation: r.operation, at: String(r.at) });
    }
    const totals: Record<string, number> = {};
    for (const m of byCapability.values()) for (const [k, v] of Object.entries(m)) totals[k] = (totals[k] ?? 0) + v;
    return { storedIn: "records (kind=idempotency-claims)", total: rows.length, totals,
      byCapability: [...byCapability.entries()].map(([capability, states]) => ({ capability, states })).sort((a, b) => a.capability.localeCompare(b.capability)),
      toReconcile: toReconcile.slice(0, 50) };
  });
}
export type EffectsCensus = Awaited<ReturnType<typeof effectsCensus>>;
