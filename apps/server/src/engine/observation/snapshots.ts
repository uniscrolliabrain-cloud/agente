// OBSERVATION_COMPANY_SNAPSHOTS_V1 - la empresa compilada en el tiempo. Una foto por empresa y dia
// (idempotente por fecha; la ultima del dia gana) con huellas, nunca texto: version y digest de cada
// ejercicio del cuaderno, metodos y su revision, SOPs y su version, publicacion de dominio vigente y
// capacidades. Comparar dos fotos dice que cambio: lo que el director edito y como se recompilo.
import { createHash } from "node:crypto";
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import { readPublishedDomain } from "../capabilities/domain-publication.ts";

export const SNAPSHOT_KIND = "observation-company-snapshots";
const h = (v: unknown) => createHash("sha256").update(JSON.stringify(v ?? null)).digest("hex").slice(0, 16);
export interface CompanySnapshot {
  id: string; tenantId: string; takenAt: string;
  exercises: Record<string, { version: number; digest: string; chars: number }>;
  methods: Record<string, { state: string; revision: number }>;
  sops: Record<string, { version: number; active: boolean; digest: string }>;
  publication: { version: number; digest: string } | null;
  capabilities: number | null;
}

export async function takeCompanySnapshot(db: Store, tenantId: string, capabilities: number | null = null, now = new Date()): Promise<CompanySnapshot> {
  return withCognitionTenant(db, tenantId, async () => {
    const owner = `${tenantId}:${tenantId}`;
    const pages = await db.rawQuery<{ id: string; data: { version?: number; blocks?: { text?: string }[] } }>(
      `SELECT id, data FROM records WHERE owner=$1 AND kind='company-notebook-pages'`, [owner]);
    const heads = await db.rawQuery<{ data: { methodId?: string; state?: string; revision?: number }; id: string }>(
      `SELECT id, data FROM records WHERE owner=$1 AND kind='company-method-heads'`, [owner]);
    const sops = await db.rawQuery<{ data: { id?: string; version?: number; active?: boolean; steps?: unknown } }>(
      `SELECT data FROM records WHERE kind='sops' AND (owner=$1 OR starts_with(owner, $1 || ':'))`, [tenantId]);
    const pub = await readPublishedDomain(db, tenantId).then((r) => [{ data: { version: r.version, digest: r.digest } }]).catch(() => [] as { data: { version?: number; digest?: string } }[]);
    const snap: CompanySnapshot = {
      id: now.toISOString().slice(0, 10), tenantId, takenAt: now.toISOString(),
      exercises: Object.fromEntries(pages.map((p) => [p.id, { version: Number(p.data.version ?? 0), digest: h(p.data.blocks),
        chars: (p.data.blocks ?? []).reduce((s, b) => s + String(b.text ?? "").length, 0) }])),
      methods: Object.fromEntries(heads.map((m) => [String(m.data.methodId ?? m.id), { state: String(m.data.state ?? "?"), revision: Number(m.data.revision ?? 0) }])),
      sops: Object.fromEntries(sops.map((s) => [String(s.data.id ?? "?"), { version: Number(s.data.version ?? 1), active: s.data.active !== false, digest: h(s.data.steps) }])),
      publication: pub[0] ? { version: Number(pub[0].data.version ?? 0), digest: String(pub[0].data.digest ?? "").slice(0, 16) } : null,
      capabilities,
    };
    await db.put(`${tenantId}:observation`, SNAPSHOT_KIND, snap);
    return snap;
  });
}

export async function listSnapshots(db: Store, tenantId: string, limit = 30): Promise<CompanySnapshot[]> {
  const all = await withCognitionTenant(db, tenantId, () => db.list<CompanySnapshot>(`${tenantId}:observation`, SNAPSHOT_KIND, { limit: 400 }));
  return all.filter((s) => s.tenantId === tenantId).sort((a, b) => b.id.localeCompare(a.id)).slice(0, limit);
}

/** Que cambio de una foto a la siguiente. */
export function diffSnapshots(before: CompanySnapshot | null, after: CompanySnapshot) {
  const keys = <T>(a: Record<string, T> = {}, b: Record<string, T> = {}) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
  const changed = <T extends { digest?: string; version?: number; revision?: number; state?: string; active?: boolean }>(a?: Record<string, T>, b?: Record<string, T>) => {
    const out = { added: [] as string[], removed: [] as string[], changed: [] as string[] };
    for (const k of keys(a, b)) {
      const x = a?.[k], y = b?.[k];
      if (!x && y) out.added.push(k); else if (x && !y) out.removed.push(k); else if (JSON.stringify(x) !== JSON.stringify(y)) out.changed.push(k);
    }
    return out;
  };
  return { from: before?.id ?? null, to: after.id,
    exercises: changed(before?.exercises, after.exercises), methods: changed(before?.methods, after.methods), sops: changed(before?.sops, after.sops),
    publication: JSON.stringify(before?.publication ?? null) === JSON.stringify(after.publication) ? null : { before: before?.publication ?? null, after: after.publication },
    capabilities: before?.capabilities === after.capabilities ? null : { before: before?.capabilities ?? null, after: after.capabilities } };
}

export async function evolutionCensus(db: Store, tenantId: string, days = 14) {
  const snaps = (await listSnapshots(db, tenantId, days + 1)).reverse();
  const steps = snaps.map((s, i) => diffSnapshots(i ? snaps[i - 1]! : null, s)).slice(1);
  const last = snaps.at(-1) ?? null;
  return { snapshots: snaps.length, last: last ? { id: last.id, exercises: Object.keys(last.exercises).length,
    filled: Object.values(last.exercises).filter((e) => e.chars > 0).length, methods: Object.keys(last.methods).length, sops: Object.keys(last.sops).length,
    publication: last.publication, capabilities: last.capabilities } : null, steps: steps.reverse() };
}
export type EvolutionCensus = Awaited<ReturnType<typeof evolutionCensus>>;
