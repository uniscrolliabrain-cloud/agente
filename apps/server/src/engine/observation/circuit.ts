// OBSERVATION_DETERMINISTIC_CIRCUIT_V1 - el corazon determinista, en modo lectura:
// - bus: cada consumidor con su cursor, retraso frente al ultimo evento, bandeja (committed /
//   retry / dead_letter) y cartas muertas;
// - cadena causal de un evento (causationId hacia atras, causados/correlacionados hacia delante)
//   y su estado en cada consumidor;
// - Slow por trabajo: fases (status del bus), salida, clasificacion, propuesta y objetos;
// - JEV: clasificador usado, familia, revision, incertidumbre, respuestas por pregunta (eleccion,
//   confianza) y recibos de salida (egress) con sus motivos de fallo;
// - thoughts y grafo: thoughts recientes con su procedencia y aristas; vecindario de un nodo por capa
//   con el evento que creo cada arista.
// Nunca devuelve cuerpos de texto (ni de thoughts, ni de salidas de Slow, ni prompts).
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import { cognitionInstalled } from "./installed.ts";
import { UNASSIGNED } from "../events/bus.ts";

type Row = Record<string, unknown>;
const s = (v: unknown) => (v == null ? null : String(v));
async function run<T>(db: Store, tenantId: string, fn: (q: (sql: string, p?: unknown[]) => Promise<Row[]>) => Promise<T>, empty: T): Promise<T> {
  if (!await cognitionInstalled(db)) return empty;
  return withCognitionTenant(db, tenantId, () => fn((sql, p = []) => db.rawQuery<Row>(sql, [tenantId, ...p])));
}

export async function busCensus(db: Store, tenantId: string) {
  return run(db, tenantId, async (q) => {
    const [top] = await q(`SELECT coalesce(max(sequence),0)::bigint AS max, count(*)::int AS events FROM cognition_v2_events WHERE tenant=$1`);
    const max = Number(top?.max ?? 0);
    const cursors = await q(`SELECT consumer, sequence, fence, lease_owner AS "leaseOwner", lease_until AS "leaseUntil" FROM cognition_v2_cursors WHERE tenant=$1 ORDER BY consumer`);
    const inbox = await q(`SELECT consumer, status, count(*)::int AS count, max(attempts)::int AS "maxAttempts" FROM cognition_v2_inbox WHERE tenant=$1 GROUP BY 1,2`);
    const dead = await q(`SELECT i.consumer, i.event_id AS "eventId", i.attempts, i.status, e.event->>'type' AS type, e.event->>'emittedAt' AS at
      FROM cognition_v2_inbox i LEFT JOIN cognition_v2_events e ON e.tenant=i.tenant AND e.event_id=i.event_id
      WHERE i.tenant=$1 AND i.status IN ('dead_letter','retry') ORDER BY i.status, i.attempts DESC LIMIT 30`);
    const consumers = [...new Set([...cursors.map((c) => String(c.consumer)), ...inbox.map((i) => String(i.consumer))])].sort().map((consumer) => {
      const c = cursors.find((x) => x.consumer === consumer);
      const states = Object.fromEntries(inbox.filter((i) => i.consumer === consumer).map((i) => [String(i.status), Number(i.count)]));
      return { consumer, sequence: c ? Number(c.sequence) : null, lag: c ? max - Number(c.sequence) : null, fence: c ? Number(c.fence) : null,
        leaseOwner: s(c?.leaseOwner), leaseUntil: s(c?.leaseUntil), inbox: states };
    });
    return { lastSequence: max, events: Number(top?.events ?? 0), consumers,
      problems: dead.map((d) => ({ consumer: String(d.consumer), eventId: String(d.eventId), type: s(d.type), status: String(d.status), attempts: Number(d.attempts), at: s(d.at) })) };
  }, { lastSequence: 0, events: 0, consumers: [] as { consumer: string; sequence: number | null; lag: number | null; fence: number | null; leaseOwner: string | null; leaseUntil: string | null; inbox: Record<string, number> }[],
    problems: [] as { consumer: string; eventId: string; type: string | null; status: string; attempts: number; at: string | null }[] });
}

/** APARTADOS_V1 - lo que un oyente dejó aparte y todavía nadie ha vuelto a intentar. Vale también en una empresa sin Cognition. */
export async function setAside(db: Store, tenantId: string) {
  const rows = await db.withRecordsTenant(tenantId, () => db.rawQuery<Row>(`SELECT data FROM records WHERE owner=$1 AND kind='events-set-aside' AND data->>'retriedAt' IS NULL ORDER BY updated_at DESC LIMIT 100`, [`${tenantId}:${tenantId}`]));
  return rows.map(({ data }) => { const d = data as Row; return { listener: String(d.listener), eventId: String(d.eventId), type: s(d.type), at: s(d.at) }; });
}
/** COLA_PARADA_V1 - un evento que agotó sus intentos para su cola a propósito. Esto le da otra tanda: sigue siendo el siguiente, así que nada se salta ni se adelanta. */
export async function retryDeadLetter(db: Store, tenantId: string, consumer: string, eventId: string): Promise<boolean> {
  return run(db, tenantId, async (q) => (await q(`UPDATE cognition_v2_inbox SET status='retry',attempts=0,next_at=NULL WHERE tenant=$1 AND consumer=$2 AND event_id=$3 AND status='dead_letter' RETURNING event_id`, [consumer, eventId])).length === 1, false);
}
/** BANDEJA_SIN_EMPRESA_V1 - avisos guardados que nadie supo de qué empresa eran. Solo qué fueron, cuándo y de quién. */
export async function unassignedEvents(db: Store) {
  const rows = await db.withRecordsTenant(UNASSIGNED, () => db.rawQuery<Row>(`SELECT data FROM records WHERE owner LIKE $1 AND kind='system-events' ORDER BY updated_at DESC LIMIT 100`, [`${UNASSIGNED}:%`]));
  return rows.map(({ data }) => { const e = data as Row; return { id: String(e.id), type: s(e.type), at: s(e.emittedAt), owner: s(e.owner) }; });
}

const brief = (e: Row) => { const ev = e.event as Record<string, unknown>; const p = (ev.payload ?? {}) as Record<string, unknown>;
  return { sequence: Number(e.sequence), id: String(ev.id), type: String(ev.type), at: s(ev.emittedAt), source: `${(ev.source as Row | undefined)?.kind ?? "?"}:${(ev.source as Row | undefined)?.id ?? "?"}`,
    causationId: s(ev.causationId), correlationId: s(ev.correlationId), owner: s(ev.owner),
    payloadKeys: Object.keys(p).sort(), refs: Object.fromEntries(Object.entries(p).filter(([k, v]) => /(Id|id|Digest|state|revision|kind)$/.test(k) && (typeof v === "string" || typeof v === "number")).slice(0, 12)) }; };

export async function eventChain(db: Store, tenantId: string, eventId: string) {
  return run(db, tenantId, async (q) => {
    const [root] = await q(`SELECT sequence, event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2`, [eventId]);
    if (!root) return null;
    const ancestors: ReturnType<typeof brief>[] = [];
    let cause = s((root.event as Row).causationId);
    for (let i = 0; cause && i < 10; i++) {
      const [e] = await q(`SELECT sequence, event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2`, [cause]);
      if (!e) break;
      ancestors.unshift(brief(e));
      cause = s((e.event as Row).causationId);
    }
    const effects = await q(`SELECT sequence, event FROM cognition_v2_events WHERE tenant=$1 AND event_id<>$2
      AND (event->>'causationId'=$2 OR event->>'correlationId'=$2) ORDER BY sequence LIMIT 60`, [eventId]);
    const delivery = await q(`SELECT consumer, status, attempts FROM cognition_v2_inbox WHERE tenant=$1 AND event_id=$2 ORDER BY consumer`, [eventId]);
    const cursors = await q(`SELECT consumer, sequence FROM cognition_v2_cursors WHERE tenant=$1`);
    const seq = Number(root.sequence);
    return { event: brief(root), ancestors, effects: effects.map(brief),
      consumers: cursors.map((c) => ({ consumer: String(c.consumer), passed: Number(c.sequence) >= seq,
        inbox: delivery.find((d) => d.consumer === c.consumer) ? { status: String(delivery.find((d) => d.consumer === c.consumer)!.status), attempts: Number(delivery.find((d) => d.consumer === c.consumer)!.attempts) } : null })) };
  }, null);
}

export async function slowJob(db: Store, tenantId: string, jobId: string) {
  return run(db, tenantId, async (q) => {
    const [j] = await q(`SELECT id, actor, state, attempts, failure_code AS "failureCode", next_at AS "nextAt", lease_until AS "leaseUntil",
      output IS NOT NULL AS "hasOutput", output_digest IS NOT NULL AS "outputBound", classification, data->'skill' AS skill, data->'origin' AS origin,
      jsonb_array_length(coalesce(data->'evidence','[]'::jsonb)) AS evidence FROM cognition_v2_slow_jobs WHERE tenant=$1 AND id=$2`, [jobId]);
    if (!j) return null;
    const phases = await q(`SELECT sequence, event FROM cognition_v2_events WHERE tenant=$1 AND event->>'type'='cognition.v2.slow.status' AND event->'payload'->>'jobId'=$2 ORDER BY sequence`, [jobId]);
    const proposed = await q(`SELECT sequence, event FROM cognition_v2_events WHERE tenant=$1 AND event->>'type'='cognition.v2.record.proposed' AND event->'payload'->'record'->>'id'=$2`, ["slow:" + jobId]);
    const objects = await q(`SELECT DISTINCT ON(id) id, kind, revision, data->>'epistemic' AS epistemic, data->>'lifecycle' AS lifecycle FROM cognition_v2_objects
      WHERE tenant=$1 AND (id=$2 OR data->>'sourceEventId'=$3) ORDER BY id, revision DESC`, ["slow:" + jobId, jobId]);
    return { jobId, state: String(j.state), attempts: Number(j.attempts), failureCode: s(j.failureCode), skill: (j.skill as Row | null)?.id ?? null,
      origin: j.origin ?? null, evidence: Number(j.evidence), output: { present: j.hasOutput === true, bound: j.outputBound === true },
      classification: summarizeClassification(j.classification as Row | null),
      phases: phases.map((p) => { const b = brief(p); return { at: b.at, state: String(b.refs.state ?? "?"), sequence: b.sequence }; }),
      proposal: proposed[0] ? brief(proposed[0]) : null,
      objects: objects.map((o) => ({ id: String(o.id), kind: String(o.kind), revision: Number(o.revision), epistemic: s(o.epistemic), lifecycle: s(o.lifecycle) })) };
  }, null);
}

function summarizeClassification(c: Row | null) {
  if (!c) return null;
  const pe = (c.providerEvidence ?? null) as Row | null;
  const answers = (pe?.answers ?? {}) as Record<string, { choice?: string; confidence?: number }>;
  return { classifier: s(c.classifier), version: s(c.version), labels: (c.labels as string[] | undefined) ?? [], uncertainty: c.uncertainty ?? null, review: s(c.review),
    family: s((c.ontology as Row | undefined)?.family), model: s(pe?.model), egressReceiptId: s(pe?.egressReceiptId),
    answers: Object.fromEntries(Object.entries(answers).map(([k, a]) => [k, { choice: a.choice ?? null, confidence: a.confidence ?? null }])) };
}

export async function jevCensus(db: Store, tenantId: string) {
  return run(db, tenantId, async (q) => {
    const rows = await q(`SELECT id, state, classification FROM cognition_v2_slow_jobs WHERE tenant=$1 AND classification IS NOT NULL ORDER BY id DESC LIMIT 500`);
    const egress = await q(`SELECT state, coalesce(result->>'reason','') AS reason, count(*)::int AS count FROM cognition_v2_egress_receipts WHERE tenant=$1 GROUP BY 1,2`);
    const byClassifier: Record<string, number> = {}, byFamily: Record<string, number> = {}, byReview: Record<string, number> = {};
    const questions: Record<string, { choices: Record<string, number>; confidence: number; n: number }> = {};
    let unc = 0, uncN = 0;
    const recent = [];
    for (const r of rows) {
      const c = summarizeClassification(r.classification as Row)!;
      byClassifier[c.classifier ?? "?"] = (byClassifier[c.classifier ?? "?"] ?? 0) + 1;
      byFamily[c.family ?? "(sin familia)"] = (byFamily[c.family ?? "(sin familia)"] ?? 0) + 1;
      byReview[c.review ?? "?"] = (byReview[c.review ?? "?"] ?? 0) + 1;
      if (typeof c.uncertainty === "number") { unc += c.uncertainty; uncN++; }
      for (const [k, a] of Object.entries(c.answers)) {
        const qq = questions[k] ?? { choices: {}, confidence: 0, n: 0 };
        qq.choices[a.choice ?? "?"] = (qq.choices[a.choice ?? "?"] ?? 0) + 1;
        if (typeof a.confidence === "number") { qq.confidence += a.confidence; qq.n++; }
        questions[k] = qq;
      }
      if (recent.length < 15) recent.push({ jobId: String(r.id), state: String(r.state), ...c });
    }
    return { classified: rows.length, byClassifier, byFamily, byReview, meanUncertainty: uncN ? +(unc / uncN).toFixed(3) : null,
      questions: Object.entries(questions).map(([question, v]) => ({ question, choices: v.choices, meanConfidence: v.n ? +(v.confidence / v.n).toFixed(3) : null })),
      egress: egress.map((e) => ({ state: String(e.state), reason: String(e.reason) || null, count: Number(e.count) })), recent };
  }, { classified: 0, byClassifier: {} as Record<string, number>, byFamily: {} as Record<string, number>, byReview: {} as Record<string, number>, meanUncertainty: null as number | null,
    questions: [] as { question: string; choices: Record<string, number>; meanConfidence: number | null }[], egress: [] as { state: string; reason: string | null; count: number }[], recent: [] as unknown[] });
}

export async function thoughts(db: Store, tenantId: string, limit = 30) {
  return run(db, tenantId, async (q) => {
    const rows = await q(`SELECT DISTINCT ON(id) id, revision, sequence, data->>'epistemic' AS epistemic, data->>'lifecycle' AS lifecycle, data->>'createdAt' AS "createdAt",
      data->>'sourceEventId' AS "sourceEventId", jsonb_array_length(coalesce(data->'evidence','[]'::jsonb)) AS evidence, data->>'title' AS title
      FROM cognition_v2_objects WHERE tenant=$1 AND kind='thought' ORDER BY id, revision DESC`);
    const top = rows.sort((a, b) => Number(b.sequence) - Number(a.sequence)).slice(0, Math.min(Math.max(limit, 1), 100));
    const ids = top.map((r) => String(r.id));
    const edges = ids.length ? await q(`SELECT data->'from'->>'id' AS "from", data->'to'->>'id' AS "to", data->'to'->>'kind' AS "toKind", data->'from'->>'kind' AS "fromKind", data->>'relation' AS relation
      FROM cognition_v2_edges WHERE tenant=$1 AND (data->'from'->>'id' = ANY($2::text[]) OR data->'to'->>'id' = ANY($2::text[]))`, [ids]) : [];
    return { total: rows.length, list: top.map((r) => ({ id: String(r.id), revision: Number(r.revision), epistemic: s(r.epistemic), lifecycle: s(r.lifecycle), createdAt: s(r.createdAt),
      sourceEventId: s(r.sourceEventId), evidence: Number(r.evidence), title: s(r.title),
      edges: edges.filter((e) => e.from === r.id || e.to === r.id).map((e) => e.from === r.id ? `—${e.relation}→ ${e.toKind}:${e.to}` : `${e.fromKind}:${e.from} —${e.relation}→`) })) };
  }, { total: 0, list: [] as { id: string; revision: number; epistemic: string | null; lifecycle: string | null; createdAt: string | null; sourceEventId: string | null; evidence: number; title: string | null; edges: string[] }[] });
}

export async function graphNode(db: Store, tenantId: string, id: string, depth = 1) {
  return run(db, tenantId, async (q) => {
    const node = async (nid: string) => (await q(`SELECT id, kind, revision, data->>'title' AS title, data->>'epistemic' AS epistemic, data->>'lifecycle' AS lifecycle
      FROM cognition_v2_objects WHERE tenant=$1 AND id=$2 ORDER BY revision DESC LIMIT 1`, [nid]))[0] ?? null;
    const root = await node(id);
    const seen = new Set([id]);
    let frontier = [id];
    const edges: { from: string; fromKind: string; to: string; toKind: string; relation: string; sourceEventId: string | null; depth: number }[] = [];
    for (let d = 1; d <= Math.min(Math.max(depth, 1), 3) && frontier.length; d++) {
      const rows = await q(`SELECT data->'from'->>'id' AS "from", data->'from'->>'kind' AS "fromKind", data->'to'->>'id' AS "to", data->'to'->>'kind' AS "toKind",
        data->>'relation' AS relation, source_event_id AS "sourceEventId" FROM cognition_v2_edges
        WHERE tenant=$1 AND (data->'from'->>'id' = ANY($2::text[]) OR data->'to'->>'id' = ANY($2::text[])) LIMIT 200`, [frontier]);
      const next: string[] = [];
      for (const r of rows) {
        const e = { from: String(r.from), fromKind: String(r.fromKind), to: String(r.to), toKind: String(r.toKind), relation: String(r.relation), sourceEventId: s(r.sourceEventId), depth: d };
        if (!edges.some((x) => x.from === e.from && x.to === e.to && x.relation === e.relation)) edges.push(e);
        for (const n of [e.from, e.to]) if (!seen.has(n)) { seen.add(n); next.push(n); }
      }
      frontier = next;
    }
    if (!root && !edges.length) return null;
    const layers: Record<string, number> = {};
    for (const e of edges) layers[`${e.fromKind}→${e.toKind}`] = (layers[`${e.fromKind}→${e.toKind}`] ?? 0) + 1;
    return { node: root ? { id: String(root.id), kind: String(root.kind), revision: Number(root.revision), title: s(root.title), epistemic: s(root.epistemic), lifecycle: s(root.lifecycle) } : { id, kind: "?", revision: 0, title: null, epistemic: null, lifecycle: null },
      edges, layers, neighbors: seen.size - 1 };
  }, null);
}
