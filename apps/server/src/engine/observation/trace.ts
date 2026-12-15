// OBSERVATION_TURN_TRACE_V1 - replay de un turno: todo lo que provoco un mensaje
// humano, en orden. El hilo conductor es el id del evento que admitio el turno:
// Fast lo usa como input_event_id y Slow y sus propuestas como correlationId.
// Solo lee; nunca devuelve el texto del mensaje ni de la respuesta.
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import { cognitionInstalled } from "./installed.ts";

type Row = Record<string, unknown>;
const STAGE: Record<string, string> = {
  "cognition.v2.turn.admitted": "fast",
  "cognition.v2.prompt.rendered": "fast",
  "cognition.v2.slow.status": "slow",
  "cognition.v2.record.proposed": "conocimiento",
};
const stageOf = (type: string) => STAGE[type] ?? (type.includes("slow") ? "slow" : type.includes("kernel") || type.includes("decision") ? "kernel" : "bus");

export interface TurnSummary { inputEventId: string; at: string; owner: string; state: string | null; persona: string | null }

/** Los ultimos turnos humanos de la empresa, para elegir cual reproducir. */
export async function recentTurns(db: Store, tenantId: string, limit = 30): Promise<TurnSummary[]> {
  if (!await cognitionInstalled(db)) return [];
  return withCognitionTenant(db, tenantId, async () => {
    const rows = await db.rawQuery<Row>(`SELECT e.event_id AS id, e.event->>'emittedAt' AS at, e.event->>'owner' AS owner, r.state, r.persona_id AS persona
      FROM cognition_v2_events e LEFT JOIN cognition_v2_chat_runs r ON r.tenant=e.tenant AND r.input_event_id=e.event_id
      WHERE e.tenant=$1 AND e.event->>'type'='cognition.v2.turn.admitted' ORDER BY e.sequence DESC LIMIT $2`, [tenantId, Math.min(Math.max(limit, 1), 100)]);
    return rows.map((r) => ({ inputEventId: String(r.id), at: String(r.at), owner: String(r.owner ?? ""),
      state: r.state == null ? null : String(r.state), persona: r.persona == null ? null : String(r.persona) }));
  });
}

export async function turnTrace(db: Store, tenantId: string, inputEventId: string) {
  if (!await cognitionInstalled(db)) return null;
  return withCognitionTenant(db, tenantId, async () => {
    const q = <T extends Row>(sql: string, params: unknown[] = []) => db.rawQuery<T>(sql, [tenantId, inputEventId, ...params]);
    const events = await q(`SELECT sequence, event FROM cognition_v2_events WHERE tenant=$1
      AND (event_id=$2 OR event->>'correlationId'=$2 OR event->>'causationId'=$2) ORDER BY sequence LIMIT 300`);
    if (!events.length) return null;
    const [run] = await q(`SELECT id, state, persona_id AS persona, persona_digest AS "personaDigest", observation_pending AS pending, length(coalesce(response,'')) AS "responseChars", receipt_id AS "receiptId"
      FROM cognition_v2_chat_runs WHERE tenant=$1 AND input_event_id=$2`);
    const jobs = await q(`SELECT id, state, attempts, failure_code AS "failureCode", data->'skill'->>'id' AS skill FROM cognition_v2_slow_jobs
      WHERE tenant=$1 AND data->'origin'->>'inputEventId'=$2 ORDER BY id`);
    const proposedIds = events.map((e) => (e.event as { payload?: { record?: { id?: string } } }).payload?.record?.id).filter((x): x is string => typeof x === "string");
    const objects = proposedIds.length ? await q(`SELECT DISTINCT ON(id) id, kind, revision, data->>'title' AS title, data->>'epistemic' AS epistemic, data->>'lifecycle' AS lifecycle
      FROM cognition_v2_objects WHERE tenant=$1 AND $2::text IS NOT NULL AND id = ANY($3::text[]) ORDER BY id, revision DESC`, [proposedIds]) : [];
    const edges = proposedIds.length ? await q(`SELECT data->>'relation' AS relation, data->'from'->>'id' AS "from", data->'to'->>'kind' AS "toKind", data->'to'->>'id' AS "to"
      FROM cognition_v2_edges WHERE tenant=$1 AND $2::text IS NOT NULL AND data->'from'->>'id' = ANY($3::text[]) LIMIT 100`, [proposedIds]) : [];
    // Lo que vio el modelo: sobres de prompt del run (Fast/Slow) con sus segmentos de contexto y,
    // si existe, la evidencia del contexto transversal (donde estabas, metodo, fuentes, omisiones).
    // Nunca devuelve el texto del prompt ni de los mensajes.
    const runKey = run ? String(run.id) : null;
    const prompts = runKey ? await q(`SELECT id, lane, created_at AS "createdAt", data->'segments' AS segments, data->'turnContext' AS "turnContext",
      (data->>'tokens')::int AS tokens, (data->>'messageTokens')::int AS "messageTokens", jsonb_array_length(coalesce(data->'messages','[]'::jsonb)) AS messages,
      data->>'snapshotId' AS "snapshotId", data->>'digest' AS digest, data->>'threadId' AS "threadId", data->>'runId' AS "clientRunId"
      FROM cognition_v2_prompts WHERE tenant=$1 AND $2::text IS NOT NULL AND data->>'runKey'=$3 ORDER BY created_at LIMIT 20`, [runKey]).catch(() => []) : [];
    if (runKey) {
      const more = await q(`SELECT sequence, event FROM cognition_v2_events WHERE tenant=$1 AND $2::text IS NOT NULL AND event->>'correlationId'=$3 ORDER BY sequence LIMIT 100`, [runKey]);
      const seen = new Set(events.map((e) => Number(e.sequence)));
      for (const e of more) if (!seen.has(Number(e.sequence))) events.push(e);
      events.sort((a, b) => Number(a.sequence) - Number(b.sequence));
    }
    const start = Date.parse(String((events[0]!.event as { emittedAt?: string }).emittedAt));
    const timeline = events.map((e) => {
      const ev = e.event as { id: string; type: string; emittedAt: string; source?: { kind?: string; id?: string }; payload?: Record<string, unknown> };
      const p = ev.payload ?? {};
      const detail = ev.type === "cognition.v2.slow.status" ? `trabajo ${String(p.jobId ?? "").slice(0, 12)} → ${String(p.state ?? "")}`
        : ev.type === "cognition.v2.record.proposed" ? `propone ${String((p.record as { kind?: string } | undefined)?.kind ?? "registro")} ${String((p.record as { id?: string } | undefined)?.id ?? "")}`
        : ev.type === "cognition.v2.prompt.rendered" ? `prompt ${String(p.promptId ?? p.templateId ?? "")}`.trim()
        : "";
      return { sequence: Number(e.sequence), at: ev.emittedAt, offsetMs: Date.parse(ev.emittedAt) - start, stage: stageOf(ev.type),
        type: ev.type, source: `${ev.source?.kind ?? "?"}:${ev.source?.id ?? "?"}`, detail };
    });
    return {
      kind: "turn-trace" as const, tenantId, inputEventId,
      fast: run ? { runId: String(run.id), state: String(run.state), persona: run.persona == null ? null : String(run.persona), pendingSlowObservation: run.pending === true,
        personaDigest: run.personaDigest == null ? null : String(run.personaDigest).slice(0, 12), responseChars: Number(run.responseChars ?? 0), receiptId: run.receiptId == null ? null : String(run.receiptId) } : null,
      prompts: prompts.map((p) => {
        const segs = (Array.isArray(p.segments) ? p.segments : []) as { id: string; revision: number; tokens: number }[];
        const tc = (p.turnContext ?? null) as null | { location?: Record<string, unknown>; method?: Record<string, unknown>;
          sources?: { kind: string; documentId: string; revision: string | null; fragmentId: string }[]; omitted?: string[] };
        return { threadId: p.threadId == null ? null : String(p.threadId), clientRunId: p.clientRunId == null ? null : String(p.clientRunId), lane: String(p.lane), at: String(p.createdAt), tokens: Number(p.tokens ?? 0), messageTokens: Number(p.messageTokens ?? 0), messages: Number(p.messages ?? 0),
          snapshotId: p.snapshotId == null ? null : String(p.snapshotId), digest: String(p.digest ?? "").slice(0, 12),
          segments: segs.map((x) => ({ id: x.id, revision: x.revision, tokens: x.tokens })),
          turnContext: tc ? { location: tc.location ?? null, method: tc.method ?? null,
            sources: (tc.sources ?? []).map((x) => ({ kind: x.kind, documentId: x.documentId, revision: x.revision, fragmentId: x.fragmentId })), omitted: tc.omitted ?? [] } : null };
      }),
      slow: jobs.map((j) => ({ jobId: String(j.id), state: String(j.state), attempts: Number(j.attempts ?? 0), failureCode: j.failureCode == null ? null : String(j.failureCode), skill: j.skill == null ? null : String(j.skill) })),
      knowledge: objects.map((o) => ({ id: String(o.id), kind: String(o.kind), revision: Number(o.revision), title: o.title == null ? null : String(o.title),
        epistemic: o.epistemic == null ? null : String(o.epistemic), lifecycle: o.lifecycle == null ? null : String(o.lifecycle) })),
      edges: edges.map((e) => ({ relation: String(e.relation), from: String(e.from), to: `${String(e.toKind)}:${String(e.to)}` })),
      timeline, durationMs: timeline.length ? timeline.at(-1)!.offsetMs : 0,
    };
  });
}

export type TurnTrace = NonNullable<Awaited<ReturnType<typeof turnTrace>>>;

/** OBSERVATION_SESSIONS_V1 - los turnos de un periodo, cada uno con el resumen de su traza. */
export async function sessionsInPeriod(db: Store, tenantId: string, period: { from: string; until: string }, limit = 20) {
  if (!await cognitionInstalled(db)) return [];
  const ids = await withCognitionTenant(db, tenantId, () => db.rawQuery<Row>(`SELECT event_id AS id FROM cognition_v2_events
    WHERE tenant=$1 AND event->>'type'='cognition.v2.turn.admitted' AND event->>'emittedAt' >= $2 AND event->>'emittedAt' < $3
    ORDER BY sequence DESC LIMIT $4`, [tenantId, period.from, period.until, Math.min(Math.max(limit, 1), 100)]));
  const out = [];
  for (const r of ids) {
    const t = await turnTrace(db, tenantId, String(r.id));
    if (!t) continue;
    const stages: Record<string, number> = {};
    for (const e of t.timeline) stages[e.stage] = (stages[e.stage] ?? 0) + 1;
    out.push({ inputEventId: t.inputEventId, at: t.timeline[0]?.at ?? null, persona: t.fast?.persona ?? null, state: t.fast?.state ?? null,
      pendingSlowObservation: t.fast?.pendingSlowObservation ?? false, durationMs: t.durationMs, stages,
      slow: t.slow.map((j) => `${j.skill ?? "sin skill"} · ${j.state}${j.failureCode ? ` (${j.failureCode})` : ""}`),
      knowledge: t.knowledge.map((k) => `${k.kind}: ${k.title ?? k.id}${k.epistemic ? ` (${k.epistemic})` : ""}`), edges: t.edges.length });
  }
  return out;
}
