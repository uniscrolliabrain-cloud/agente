// OBSERVATION_NOTEBOOK_V1 - el cuaderno de Mi Empresa como materia prima de la empresa compilada:
// avance de los 64 ejercicios (8 areas x 8), versiones y ultima edicion, y los metodos que el
// director ha confirmado o retirado por ejercicio (company-method-heads/-revisions, si existen).
// Solo metadatos: nunca devuelve el texto del cuaderno.
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";

export const NOTEBOOK_AREAS = ["informacion", "identidad", "objetivos", "relaciones", "equipo", "procesos", "recursos", "resultados"] as const;
type Row = Record<string, unknown>;

export async function notebookCensus(db: Store, tenantId: string, period?: { from: string; until: string }) {
  return withCognitionTenant(db, tenantId, async () => {
    const owner = `${tenantId}:${tenantId}`;
    const pages = await db.rawQuery<Row>(`SELECT id, (data->>'version')::int AS version, data->>'updatedAt' AS "updatedAt",
      coalesce(jsonb_array_length(data->'blocks'),0) AS blocks,
      coalesce((SELECT sum(length(b->>'text')) FROM jsonb_array_elements(coalesce(data->'blocks','[]'::jsonb)) b),0)::int AS chars
      FROM records WHERE owner=$1 AND kind='company-notebook-pages' ORDER BY id`, [owner]);
    const heads = await db.rawQuery<Row>(`SELECT id, data FROM records WHERE owner=$1 AND kind='company-method-heads'`, [owner]);
    const revisions = await db.rawQuery<Row>(`SELECT data->>'state' AS state, count(*)::int AS count, max(updated_at) AS last
      FROM records WHERE owner=$1 AND kind='company-method-revisions' GROUP BY 1`, [owner]);
    const filled = pages.filter((p) => Number(p.chars) > 0);
    const areas = NOTEBOOK_AREAS.map((area) => {
      const mine = filled.filter((p) => String(p.id).startsWith(`${area}-`));
      return { area, filled: mine.length, of: 8, versions: mine.reduce((s, p) => s + Number(p.version ?? 0), 0),
        chars: mine.reduce((s, p) => s + Number(p.chars ?? 0), 0) };
    });
    const methods = heads.map((h) => {
      const d = (h.data ?? {}) as Record<string, unknown>;
      return { id: String(h.id), state: String(d.state ?? "?"), revision: d.revision ?? null, purpose: d.purpose ?? null,
        methodId: d.methodId ?? null, updatedAt: d.updatedAt ?? d.confirmedAt ?? d.withdrawnAt ?? null };
    });
    const inPeriod = (at: unknown) => !period || (typeof at === "string" && at >= period.from && at < period.until);
    return {
      storedIn: "records (kind=company-notebook-pages, owner=empresa:empresa)",
      exercises: { total: 64, filled: filled.length, edited: pages.length, editedInPeriod: pages.filter((p) => inPeriod(p.updatedAt)).length },
      areas,
      pages: pages.map((p) => ({ id: String(p.id), version: Number(p.version ?? 0), blocks: Number(p.blocks), chars: Number(p.chars), updatedAt: p.updatedAt ?? null })),
      recent: [...pages].sort((a, b) => String(b.updatedAt ?? "").localeCompare(String(a.updatedAt ?? ""))).slice(0, 12)
        .map((p) => ({ id: String(p.id), version: Number(p.version ?? 0), blocks: Number(p.blocks), chars: Number(p.chars), updatedAt: p.updatedAt ?? null })),
      methods: { heads: methods.length, confirmed: methods.filter((m) => m.state === "confirmed").length, withdrawn: methods.filter((m) => m.state === "withdrawn").length,
        revisions: Object.fromEntries(revisions.map((r) => [String(r.state ?? "?"), Number(r.count)])), list: methods.sort((a,b) => a.id.localeCompare(b.id)),
        storedIn: "records (kind=company-method-heads / company-method-revisions)" },
    };
  });
}
export type NotebookCensus = Awaited<ReturnType<typeof notebookCensus>>;
