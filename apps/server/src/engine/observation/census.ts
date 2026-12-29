// OBSERVATION_CENSUS_V1 - primer informe de observacion: censo cognitivo y del
// circuito de una empresa. Solo lee lo que el codigo ya deja registrado; no
// escribe, no llama a modelos ni a proveedores. Cada seccion es una "lente" que
// otros informes pueden reutilizar (grafo, atencion, tarjetas, memoria,
// personas y circuito Slow -> Kernel -> Runtime -> Fast).
import type { Store } from "../../db.ts";
import { withCognitionTenant } from "../cognition/v2/rls.ts";
import { globalMetrics } from "../../metrics/registry.ts";
import { sopInventory, sopsMarkdown } from "./sops.ts";
import { sessionsInPeriod } from "./trace.ts";
import { cognitionInstalled } from "./installed.ts";
import { notebookCensus } from "./notebook.ts";
import { capabilityCensus } from "./capabilities.ts";
import { effectsCensus } from "./effects.ts";
import { learningCensus } from "./learning.ts";
import { evolutionCensus } from "./snapshots.ts";
import { busCensus, jevCensus, setAside, thoughts } from "./circuit.ts";

// OBSERVATION_METRICS_V1 - las cifras del ultimo censo de cada empresa, para Grafana.
const GAUGES = {
  agente_observation_fast_turns: "Turnos de Fast por estado (ultimo censo)",
  agente_observation_slow_jobs: "Trabajos de Slow por estado (ultimo censo)",
  agente_observation_kernel_decisions: "Decisiones del kernel por estado (ultimo censo)",
  agente_observation_cards: "Tarjetas por certeza en el periodo (ultimo censo)",
  agente_observation_memories: "Memorias por tipo en el periodo (ultimo censo)",
  agente_observation_graph_edges: "Aristas del grafo por relacion (ultimo censo)",
  agente_observation_observed_turn_ratio: "Fraccion de turnos completados observados por Slow",
  agente_observation_slow_p95_ms: "p95 de la duracion de los trabajos de Slow en el periodo (ultimo censo)",
  agente_observation_model_calls: "Llamadas a modelos por carril en el periodo (ultimo censo)",
  agente_observation_sop_runs: "Ejecuciones de SOP por estado en el periodo (ultimo censo)",
} as const;
for (const [name, help] of Object.entries(GAUGES)) globalMetrics.gauge(name, help);

export interface CensusPeriod { from: string; until: string }
type Row = Record<string, unknown>;
const n = (v: unknown) => Number(v ?? 0);
const count = (rows: Row[], key: string) =>
  Object.fromEntries(rows.map((r) => [String(r[key] ?? "unknown"), n(r.count)]));

/** Ultima revision de cada objeto cognitivo de la empresa. */
const LATEST = `SELECT DISTINCT ON(id) id,kind,data FROM cognition_v2_objects WHERE tenant=$1 ORDER BY id,revision DESC`;

export async function cognitiveCensus(db: Store, tenantId: string, period: CensusPeriod) {
  if (!(Date.parse(period.from) < Date.parse(period.until))) throw new RangeError("CENSUS_PERIOD_INVALID");
  const cognition = await cognitionInstalled(db);
  const base = await withCognitionTenant(db, tenantId, async () => {
    // Sin Cognition V2 las consultas a sus tablas devuelven vacio en vez de romper el censo.
    const q = <T extends Row>(sql: string, params: unknown[] = []) =>
      !cognition && sql.includes("cognition_v2_") ? Promise.resolve([] as T[]) : db.rawQuery<T>(sql, [tenantId, ...params]);
    const inPeriod = `data->>'createdAt' >= $2 AND data->>'createdAt' < $3`;

    // Circuito: Fast (turnos) -> Slow (trabajos) -> Kernel (decisiones) -> Runtime (tareas).
    const turns = await q(`SELECT state, count(*)::int AS count FROM cognition_v2_chat_runs WHERE tenant=$1 GROUP BY state`);
    const pendingObservation = await q(`SELECT count(*)::int AS count FROM cognition_v2_chat_runs WHERE tenant=$1 AND state='completed' AND observation_pending`);
    const personas = await q(`SELECT coalesce(persona_id,'(sin persona)') AS persona, count(*)::int AS count FROM cognition_v2_chat_runs WHERE tenant=$1 GROUP BY 1 ORDER BY 2 DESC LIMIT 20`);
    const slow = await q(`SELECT state, count(*)::int AS count FROM cognition_v2_slow_jobs WHERE tenant=$1 GROUP BY state`);
    const slowFailures = await q(`SELECT failure_code, count(*)::int AS count FROM cognition_v2_slow_jobs WHERE tenant=$1 AND failure_code IS NOT NULL GROUP BY failure_code ORDER BY 2 DESC LIMIT 10`);
    const decisions = await q(`SELECT data->>'status' AS status, count(*)::int AS count FROM records WHERE owner=$1 || ':kernel' AND kind='operation-decisions' GROUP BY 1`);
    const tasks = await q(`SELECT data->>'kind' AS kind, data->>'status' AS status, count(*)::int AS count FROM records
      WHERE kind='tasks' AND data->>'tenantId'=$1 AND data->>'updatedAt' >= $2 AND data->>'updatedAt' < $3 GROUP BY 1,2`, [period.from, period.until]);

    // Tarjetas y memoria: que se crea, con que certeza y de que se alimenta.
    const cards = await q(`SELECT data->>'epistemic' AS epistemic, data->>'lifecycle' AS lifecycle, count(*)::int AS count
      FROM (${LATEST}) o WHERE kind='card' AND ${inPeriod} GROUP BY 1,2`, [period.from, period.until]);
    const cardFamilies = await q(`SELECT coalesce(data->'ontology'->>'family', data->'classification'->>'family', '(sin familia)') AS family, count(*)::int AS count
      FROM (${LATEST}) o WHERE kind='card' AND ${inPeriod} GROUP BY 1 ORDER BY 2 DESC LIMIT 20`, [period.from, period.until]);
    const recentCards = await q(`SELECT id, data->>'title' AS title, data->>'epistemic' AS epistemic, data->>'createdAt' AS "createdAt"
      FROM (${LATEST}) o WHERE kind='card' AND ${inPeriod} ORDER BY data->>'createdAt' DESC LIMIT 10`, [period.from, period.until]);
    const memories = await q(`SELECT data->>'memoryKind' AS "memoryKind", data->>'epistemic' AS epistemic, count(*)::int AS count
      FROM (${LATEST}) o WHERE kind='memory' AND ${inPeriod} GROUP BY 1,2`, [period.from, period.until]);
    const memorySources = await q(`SELECT ev->>'kind' AS source, count(*)::int AS count
      FROM (${LATEST}) o, jsonb_array_elements(data->'evidence') ev WHERE kind='memory' AND ${inPeriod} GROUP BY 1 ORDER BY 2 DESC`, [period.from, period.until]);
    const objectsByKind = await q(`SELECT kind, count(*)::int AS count FROM (${LATEST}) o GROUP BY kind`);

    // Grafo multicapa: relaciones entre capas (tipo de origen -> tipo de destino).
    const graph = await q(`SELECT data->>'relation' AS relation, data->'from'->>'kind' AS "from", data->'to'->>'kind' AS "to", count(*)::int AS count
      FROM cognition_v2_edges WHERE tenant=$1 GROUP BY 1,2,3 ORDER BY 4 DESC LIMIT 50`);

    // Atencion: cuantos espacios de atencion hay y de quien.
    const attention = await q(`SELECT actor, count(*)::int AS count FROM cognition_v2_attention WHERE tenant=$1 GROUP BY actor ORDER BY 2 DESC LIMIT 20`);

    // Vectores de atencion: media de las senales de lo seleccionado y lo mas atendido.
    const vector = await q(`SELECT count(*)::int AS items, avg((s->'signals'->>'relevance')::float) AS relevance, avg((s->'signals'->>'confidence')::float) AS confidence,
      avg((s->'signals'->>'novelty')::float) AS novelty, avg((s->'signals'->>'urgency')::float) AS urgency,
      avg((s->'signals'->>'contradiction')::float) AS contradiction, avg((s->>'score')::float) AS score
      FROM cognition_v2_attention a, jsonb_array_elements(coalesce(a.data->'selected','[]'::jsonb)) s WHERE a.tenant=$1`);
    const attended = await q(`SELECT g.id, g.kind, g.count, g.score,
      (SELECT o.data->>'title' FROM cognition_v2_objects o WHERE o.tenant=$1 AND o.id=g.id ORDER BY o.revision DESC LIMIT 1) AS title
      FROM (SELECT s->>'id' AS id, coalesce(s->>'kind','record') AS kind, count(*)::int AS count, avg((s->>'score')::float) AS score
        FROM cognition_v2_attention a, jsonb_array_elements(coalesce(a.data->'selected','[]'::jsonb)) s WHERE a.tenant=$1
        GROUP BY 1,2 ORDER BY 3 DESC LIMIT 10) g`);

    // Diario: que tipos de eventos han pasado en el periodo.
    const events = await q(`SELECT event->>'type' AS type, count(*)::int AS count FROM cognition_v2_events
      WHERE tenant=$1 AND event->>'emittedAt' >= $2 AND event->>'emittedAt' < $3 GROUP BY 1 ORDER BY 2 DESC LIMIT 40`, [period.from, period.until]);

    // Empresa (dogfooding): que datos de negocio genera y como van tareas y aprobaciones.
    const records = await q(`SELECT kind, count(*)::int AS count FROM records WHERE starts_with(owner, $1 || ':')
      AND updated_at >= $2::timestamptz AND updated_at < $3::timestamptz GROUP BY kind ORDER BY 2 DESC LIMIT 40`, [period.from, period.until]);
    const approvals = await q(`SELECT data->>'status' AS status, count(*)::int AS count FROM records WHERE starts_with(owner, $1 || ':')
      AND kind='actions' AND updated_at >= $2::timestamptz AND updated_at < $3::timestamptz GROUP BY 1`, [period.from, period.until]);

    // Operaciones del kernel: cada decision con su objetivo, motivo y la tarea que la ejecuto.
    const operations = await q(`SELECT d.data AS decision, t.data->>'status' AS "taskStatus", t.data->>'error' AS "taskError", d.updated_at AS at
      FROM records d LEFT JOIN records t ON t.kind='tasks' AND t.owner = $1 || ':' || (d.data->>'owner') AND t.id = d.data->>'taskId'
      WHERE d.owner = $1 || ':kernel' AND d.kind='operation-decisions' AND d.updated_at >= $2::timestamptz AND d.updated_at < $3::timestamptz
      ORDER BY d.updated_at DESC LIMIT 25`, [period.from, period.until]);

    // Empleados digitales: identidad, tono, objetivo y de que se alimenta su personalidad.
    const roles = await q(`SELECT data FROM records WHERE owner=$1 || ':' || $1 AND kind='agent-roles' ORDER BY id LIMIT 100`);
    const personaRevisions = await q(`SELECT coalesce(persona_id,'(sin persona)') AS persona, count(DISTINCT persona_digest)::int AS count
      FROM cognition_v2_chat_runs WHERE tenant=$1 AND persona_digest IS NOT NULL GROUP BY 1`);
    const revisionsBy = count(personaRevisions, "persona");
    const agents = roles.map((r) => {
      const d = (r.data ?? {}) as Record<string, unknown>;
      const memories = Array.isArray(d.memories) ? d.memories as { kind?: string }[] : [];
      const memoryKinds: Record<string, number> = {};
      for (const m of memories) memoryKinds[String(m.kind ?? "unknown")] = (memoryKinds[String(m.kind ?? "unknown")] ?? 0) + 1;
      const policy = (d.memoryPolicy ?? {}) as { read?: boolean; write?: boolean; maxRecall?: number };
      const len = (v: unknown) => Array.isArray(v) ? v.length : 0;
      return { id: String(d.id ?? ""), name: String(d.name ?? ""), active: d.active !== false, tone: String(d.tone ?? ""),
        objective: String(d.objetivo ?? "").slice(0, 200), memories: memories.length, memoryKinds,
        memoryPolicy: { read: policy.read !== false, write: policy.write === true, maxRecall: policy.maxRecall ?? null },
        sops: len(d.sops), skills: len(d.skills), allowedTools: len(d.allowedTools), permissions: len(d.permissions),
        personalityRevisions: revisionsBy[String(d.id ?? "")] ?? 0 };
    });

    // Slow por dentro: cuanto tarda cada trabajo (de "queued" a su final), reintentos y skills.
    const slowTimes = await q(`SELECT e.event->'payload'->>'jobId' AS job, min(e.event->>'emittedAt') AS start,
      max(e.event->>'emittedAt') FILTER (WHERE e.event->'payload'->>'state' IN ('completed','failed','cancelled')) AS "end",
      (array_agg(e.event->'payload'->>'state' ORDER BY e.sequence DESC))[1] AS state
      FROM cognition_v2_events e WHERE e.tenant=$1 AND e.event->>'type'='cognition.v2.slow.status'
      AND e.event->>'emittedAt' >= $2 AND e.event->>'emittedAt' < $3 GROUP BY 1`, [period.from, period.until]);
    const slowSkills = await q(`SELECT coalesce(data->'skill'->>'id','(sin skill)') AS skill, state, count(*)::int AS count,
      coalesce(avg(attempts),0)::float AS attempts FROM cognition_v2_slow_jobs WHERE tenant=$1 GROUP BY 1,2 ORDER BY 3 DESC LIMIT 30`);
    const slowRetried = await q(`SELECT count(*)::int AS count FROM cognition_v2_slow_jobs WHERE tenant=$1 AND attempts > 1`);

    // Consumo de modelos: llamadas por carril (fast/slow/...) y dia. Tokens y coste en euros: pendiente (stub).
    const lanes = await q(`SELECT lane, left(day,10) AS day, sum(calls)::int AS calls FROM cognition_v2_lane_usage
      WHERE tenant=$1 AND left(day,10) >= left($2,10) AND left(day,10) <= left($3,10) GROUP BY 1,2 ORDER BY 2,1`, [period.from, period.until]);

    // Procedimientos: que SOPs se ejecutan, como acaban, que disparadores saltan y cuanto tardan los runs por rol.
    const sopRuns = await q(`SELECT coalesce(data->'input'->>'sopId', data->'state'->>'sopId', '(sin sop)') AS sop, data->>'status' AS status, count(*)::int AS count
      FROM records WHERE kind='tasks' AND data->>'tenantId'=$1 AND data->>'kind'='sop'
      AND data->>'updatedAt' >= $2 AND data->>'updatedAt' < $3 GROUP BY 1,2 ORDER BY 3 DESC LIMIT 40`, [period.from, period.until]);
    const sopTriggers = await q(`SELECT id AS sop, data->>'lastFiredAt' AS "lastFiredAt" FROM records
      WHERE starts_with(owner, $1 || ':') AND kind='sop-trigger-state' AND data->>'lastFiredAt' >= $2 AND data->>'lastFiredAt' < $3
      ORDER BY 2 DESC LIMIT 40`, [period.from, period.until]);
    const roleRuns = await q(`SELECT coalesce(data->>'roleId','(sin rol)') AS role, count(*)::int AS count,
      count(*) FILTER (WHERE data->>'status' IN ('failed','error'))::int AS failed,
      avg(extract(epoch FROM (data->>'finishedAt')::timestamptz - (data->>'startedAt')::timestamptz) * 1000)
        FILTER (WHERE data->>'finishedAt' IS NOT NULL)::float AS "avgMs"
      FROM records WHERE starts_with(owner, $1 || ':') AND kind='runs' AND data->>'startedAt' >= $2 AND data->>'startedAt' < $3
      GROUP BY 1 ORDER BY 2 DESC LIMIT 30`, [period.from, period.until]);

    const turnsTotal = turns.reduce((s, r) => s + n(r.count), 0);
    const completedTurns = n(turns.find((r) => r.state === "completed")?.count);
    return {
      kind: "cognitive-census" as const, schemaVersion: 1 as const, tenantId, period, cognitionInstalled: cognition,
      circuit: {
        fast: { turns: count(turns, "state"), total: turnsTotal, pendingSlowObservation: n(pendingObservation[0]?.count) },
        slow: { jobs: count(slow, "state"), failures: count(slowFailures, "failure_code") },
        kernel: { decisions: count(decisions, "status") },
        runtime: { tasks: tasks.map((r) => ({ kind: r.kind, status: r.status, count: n(r.count) })) },
        observedTurnRatio: completedTurns ? 1 - n(pendingObservation[0]?.count) / completedTurns : null,
      },
      personas: personas.map((r) => ({ persona: r.persona, turns: n(r.count) })),
      cards: { byCertainty: cards.map((r) => ({ epistemic: r.epistemic, lifecycle: r.lifecycle, count: n(r.count) })),
        byFamily: count(cardFamilies, "family"), recent: recentCards, storedIn: "cognition_v2_objects (kind=card)" },
      memory: { byKind: memories.map((r) => ({ memoryKind: r.memoryKind, epistemic: r.epistemic, count: n(r.count) })),
        fedBy: count(memorySources, "source"), storedIn: "cognition_v2_objects (kind=memory)" },
      objects: count(objectsByKind, "kind"),
      graph: { layers: graph.map((r) => ({ relation: r.relation, from: r.from, to: r.to, count: n(r.count) })), storedIn: "cognition_v2_edges" },
      attention: { workspaces: attention.map((r) => ({ actor: r.actor, count: n(r.count) })), storedIn: "cognition_v2_attention",
        selectedItems: n(vector[0]?.items),
        meanVector: n(vector[0]?.items) ? { relevance: n(vector[0]!.relevance), confidence: n(vector[0]!.confidence), novelty: n(vector[0]!.novelty),
          urgency: n(vector[0]!.urgency), contradiction: n(vector[0]!.contradiction), score: n(vector[0]!.score) } : null,
        mostAttended: attended.map((r) => ({ id: String(r.id), kind: String(r.kind), title: r.title === null ? null : String(r.title), count: n(r.count), score: n(r.score) })) },
      journal: count(events, "type"),
      company: { recordsTouched: count(records, "kind"), approvals: count(approvals, "status") },
      operations: operations.map((r) => {
        const d = (r.decision ?? {}) as { id?: string; status?: string; reason?: string; target?: { kind?: string; id?: string; risk?: string }; roleId?: string; taskId?: string; ruleIds?: string[] };
        return { decisionId: String(d.id ?? ""), status: String(d.status ?? ""), reason: d.reason ?? null,
          target: `${d.target?.kind ?? "?"}:${d.target?.id ?? "?"}`, risk: d.target?.risk ?? null, roleId: d.roleId ?? null,
          rules: d.ruleIds ?? [], taskId: d.taskId ?? null, taskStatus: r.taskStatus === null ? null : String(r.taskStatus),
          taskError: r.taskError === null || r.taskError === undefined ? null : String(r.taskError).slice(0, 200), at: String(r.at) };
      }),
      slow: (() => {
        const durations = slowTimes.filter((r) => r.end).map((r) => Date.parse(String(r.end)) - Date.parse(String(r.start))).sort((a, b) => a - b);
        const pct = (p: number) => durations.length ? durations[Math.min(durations.length - 1, Math.floor(p * durations.length))]! : null;
        return { jobsInPeriod: slowTimes.length, finished: durations.length, p50Ms: pct(0.5), p95Ms: pct(0.95), maxMs: durations.at(-1) ?? null,
          stillOpen: slowTimes.filter((r) => !r.end).length, retried: n(slowRetried[0]?.count),
          bySkill: slowSkills.map((r) => ({ skill: String(r.skill), state: String(r.state), count: n(r.count), attempts: n(r.attempts) })) };
      })(),
      consumption: { lanes: lanes.map((r) => ({ lane: String(r.lane), day: String(r.day), calls: n(r.calls) })),
        totalCalls: lanes.reduce((s, r) => s + n(r.calls), 0), tokens: null, costEur: null,
        note: "Llamadas a modelos por carril. Tokens y coste: pendiente de registrar el uso que devuelve el proveedor." },
      procedures: { sops: sopRuns.map((r) => ({ sop: String(r.sop), status: String(r.status), count: n(r.count) })),
        triggersFired: sopTriggers.map((r) => ({ sop: String(r.sop), lastFiredAt: String(r.lastFiredAt) })),
        runsByRole: roleRuns.map((r) => ({ role: String(r.role), count: n(r.count), failed: n(r.failed), avgMs: r.avgMs === null ? null : Math.round(n(r.avgMs)) })) },
      agents: { roles: agents, personalityRevisions: revisionsBy, storedIn: "records (kind=agent-roles)" },
    };
  });
  // Taller del director: los SOPs escritos (con su ensayo) y cada turno del periodo con su traza.
  const sops = await sopInventory(db, tenantId, period.from);
  const sessions = await sessionsInPeriod(db, tenantId, period);
  const notebook = await notebookCensus(db, tenantId, period);
  const capabilities = await capabilityCensus();
  const effects = await effectsCensus(db, tenantId, period);
  const learning = await learningCensus(db, tenantId, period, cognition);
  const evolution = await evolutionCensus(db, tenantId);
  const bus = { ...await busCensus(db, tenantId), setAside: await setAside(db, tenantId) };
  const jev = await jevCensus(db, tenantId);
  const thought = await thoughts(db, tenantId, 15);
  return { ...base, sops, sessions, notebook, capabilities, effects, learning, evolution, bus, jev, thoughts: thought };
}

export type CognitiveCensus = Awaited<ReturnType<typeof cognitiveCensus>>;

export function publishCensusMetrics(c: CognitiveCensus): void {
  const tenant = c.tenantId;
  for (const [state, v] of Object.entries(c.circuit.fast.turns)) globalMetrics.set("agente_observation_fast_turns", v, { tenant, state });
  for (const [state, v] of Object.entries(c.circuit.slow.jobs)) globalMetrics.set("agente_observation_slow_jobs", v, { tenant, state });
  for (const [status, v] of Object.entries(c.circuit.kernel.decisions)) globalMetrics.set("agente_observation_kernel_decisions", v, { tenant, status });
  const byCertainty: Record<string, number> = {};
  for (const x of c.cards.byCertainty) byCertainty[String(x.epistemic)] = (byCertainty[String(x.epistemic)] ?? 0) + x.count;
  for (const [epistemic, v] of Object.entries(byCertainty)) globalMetrics.set("agente_observation_cards", v, { tenant, epistemic });
  const byKind: Record<string, number> = {};
  for (const x of c.memory.byKind) byKind[String(x.memoryKind)] = (byKind[String(x.memoryKind)] ?? 0) + x.count;
  for (const [kind, v] of Object.entries(byKind)) globalMetrics.set("agente_observation_memories", v, { tenant, kind });
  const byRelation: Record<string, number> = {};
  for (const l of c.graph.layers) byRelation[String(l.relation)] = (byRelation[String(l.relation)] ?? 0) + l.count;
  for (const [relation, v] of Object.entries(byRelation)) globalMetrics.set("agente_observation_graph_edges", v, { tenant, relation });
  if (c.circuit.observedTurnRatio !== null) globalMetrics.set("agente_observation_observed_turn_ratio", c.circuit.observedTurnRatio, { tenant });
  if (c.slow.p95Ms !== null) globalMetrics.set("agente_observation_slow_p95_ms", c.slow.p95Ms, { tenant });
  const byLane: Record<string, number> = {};
  for (const l of c.consumption.lanes) byLane[l.lane] = (byLane[l.lane] ?? 0) + l.calls;
  for (const [lane, v] of Object.entries(byLane)) globalMetrics.set("agente_observation_model_calls", v, { tenant, lane });
  const bySop: Record<string, number> = {};
  for (const s of c.procedures.sops) bySop[s.status] = (bySop[s.status] ?? 0) + s.count;
  for (const [status, v] of Object.entries(bySop)) globalMetrics.set("agente_observation_sop_runs", v, { tenant, status });
}

export type CensusLens = "bus" | "jev" | "thoughts" | "evolution" | "learning" | "effects" | "notebook" | "capabilities" | "sessions" | "sops" | "circuit" | "slow" | "procedures" | "consumption" | "operations" | "personas" | "agents" | "cards" | "memory" | "graph" | "attention" | "journal" | "company";
export const ALL_LENSES: readonly CensusLens[] = ["bus", "jev", "thoughts", "evolution", "notebook", "learning", "effects", "sessions", "sops", "capabilities", "circuit", "slow", "procedures", "consumption", "operations", "personas", "agents", "cards", "memory", "graph", "attention", "journal", "company"];
const kv = (o: Record<string, number>) => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(" · ") || "—";

/** Cada lente se escribe sola: un informe es una seleccion de lentes. */
export const LENS_MARKDOWN: Record<CensusLens, (c: CognitiveCensus) => string[]> = {
  circuit: (c) => {
    const ratio = c.circuit.observedTurnRatio === null ? "—" : `${Math.round(c.circuit.observedTurnRatio * 100)} %`;
    return ["## Circuito Slow → Kernel → Runtime → Fast",
      `- Fast, turnos: ${kv(c.circuit.fast.turns)} (pendientes de observar por Slow: ${c.circuit.fast.pendingSlowObservation}; observados: ${ratio})`,
      `- Slow, trabajos: ${kv(c.circuit.slow.jobs)}; fallos: ${kv(c.circuit.slow.failures)}`,
      `- Kernel, decisiones: ${kv(c.circuit.kernel.decisions)}`,
      `- Runtime, tareas: ${c.circuit.runtime.tasks.map((t) => `${t.kind}/${t.status} ${t.count}`).join(" · ") || "—"}`];
  },
  bus: (c) => { const b = c.bus; return ["## Bus de eventos", `- Último evento: secuencia ${b.lastSequence} (${b.events} eventos)`,
    ...b.consumers.map((x) => `- ${x.consumer}: cursor ${x.sequence ?? "—"} · retraso ${x.lag ?? "—"} · bandeja ${Object.entries(x.inbox).map(([k, v]) => `${k} ${v}`).join(" · ") || "—"}`),
    ...(b.problems.length ? ["- Problemas:", ...b.problems.slice(0, 15).map((p) => `  - ${p.status} · ${p.consumer} · ${p.type ?? "?"} · ${p.attempts} intentos · ${p.eventId}`)] : [])]; },
  jev: (c) => { const j = c.jev; return ["## JEV y clasificación de Slow", `- Trabajos clasificados: ${j.classified} · clasificador: ${Object.entries(j.byClassifier).map(([k, v]) => `${k} ${v}`).join(" · ") || "—"} · incertidumbre media ${j.meanUncertainty ?? "—"}`,
    `- Familias: ${Object.entries(j.byFamily).map(([k, v]) => `${k} ${v}`).join(" · ") || "—"} · revisión: ${Object.entries(j.byReview).map(([k, v]) => `${k} ${v}`).join(" · ") || "—"}`,
    ...j.questions.map((q) => `- ${q.question}: ${Object.entries(q.choices).map(([k, v]) => `${k} ${v}`).join(" · ")}${q.meanConfidence !== null ? ` (confianza media ${q.meanConfidence})` : ""}`),
    `- Salidas a proveedor (egress): ${j.egress.map((e) => `${e.state}${e.reason ? `/${e.reason}` : ""} ${e.count}`).join(" · ") || "—"}`]; },
  thoughts: (c) => ["## Thoughts", `- ${c.thoughts.total} thoughts`, ...c.thoughts.list.map((t) => `- ${t.id} rev ${t.revision} · ${t.epistemic ?? "?"} · ${t.evidence} evidencias${t.edges.length ? ` · ${t.edges.join("; ")}` : ""}`)],
  evolution: (c) => { const e = c.evolution; if (!e.last) return ["## Empresa compilada en el tiempo", "- Aún no hay fotos diarias (las toma el refresco de observación; también POST /api/observation/snapshots)."];
    const list = (x: { added: string[]; removed: string[]; changed: string[] }) => [x.added.length ? `+${x.added.join(", ")}` : "", x.changed.length ? `~${x.changed.join(", ")}` : "", x.removed.length ? `−${x.removed.join(", ")}` : ""].filter(Boolean).join(" ") || "sin cambios";
    return ["## Empresa compilada en el tiempo", `- Última foto ${e.last.id}: ${e.last.filled}/64 ejercicios con contenido · ${e.last.methods} métodos · ${e.last.sops} SOPs · publicación ${e.last.publication ? `v${e.last.publication.version}` : "ninguna"} · ${e.last.capabilities ?? "?"} capacidades`,
      ...e.steps.slice(0, 10).map((s) => `- ${s.from} → ${s.to}: ejercicios ${list(s.exercises)} · métodos ${list(s.methods)} · SOPs ${list(s.sops)}${s.publication ? ` · publicación v${s.publication.before?.version ?? "—"} → v${s.publication.after?.version ?? "—"}` : ""}${s.capabilities ? ` · capacidades ${s.capabilities.before ?? "?"} → ${s.capabilities.after ?? "?"}` : ""}`)]; },
  learning: (c) => { const l = c.learning; return ["## Entrenamiento agéntico y consumo",
    ...(l.methodUse.length ? l.methodUse.map((m) => `- Método ${m.method} rev ${m.revision}: usado ${m.uses} vez/veces (última ${m.last})${m.stale ? ` · ⚠️ obsoleto (vigente: ${m.current ? `${m.current.state} rev ${m.current.revision}` : "no existe"})` : ""}`) : ["- Ningún turno ha usado todavía un método confirmado."]),
    `- Consumo estimado (≈4 bytes/token${l.consumption.priced ? ", con precios configurados" : ", sin precios: define OBSERVATION_MODEL_PRICES"}):`,
    ...l.consumption.lanes.map((x) => `  - ${x.lane}: ${x.prompts} prompts · ${x.inTokens} tokens de entrada · ${x.outTokens} de salida${x.costEur !== null ? ` · ${x.costEur} €` : ""}`),
    ...l.consumption.byPersona.map((x) => `  - ${x.persona}: ${x.turns} turnos · ${x.inTokens}/${x.outTokens} tokens${x.costEur !== null ? ` · ${x.costEur} €` : ""}`)]; },
  effects: (c) => { const f = c.effects; return ["## Efectos de negocio (recibos)", `- ${f.total} recibos en el periodo: ${Object.entries(f.totals).map(([k, v]) => `${k} ${v}`).join(" · ") || "—"}`,
    ...f.byCapability.map((x) => `- ${x.capability}: ${Object.entries(x.states).map(([k, v]) => `${k} ${v}`).join(" · ")}`),
    ...(f.toReconcile.length ? ["- Por reconciliar:", ...f.toReconcile.slice(0, 15).map((r) => `  - ${r.capability} · ${r.state} · ${r.operation} · ${r.at}`)] : [])]; },
  notebook: (c) => { const n = c.notebook; return ["## Cuaderno de Mi Empresa (materia prima de la empresa compilada)",
    `- Ejercicios con contenido: ${n.exercises.filled} de ${n.exercises.total} · editados en el periodo: ${n.exercises.editedInPeriod}`,
    `- Por área: ${n.areas.map((a) => `${a.area} ${a.filled}/8`).join(" · ")}`,
    `- Métodos confirmados: ${n.methods.confirmed} · retirados: ${n.methods.withdrawn} · revisiones: ${Object.entries(n.methods.revisions).map(([k, v]) => `${k} ${v}`).join(" · ") || "—"}`,
    ...n.recent.slice(0, 8).map((r) => `- ${r.id} · v${r.version} · ${r.blocks} bloques · ${r.chars} caracteres · ${r.updatedAt ?? "?"}`)]; },
  capabilities: (c) => { const k = c.capabilities; if (!k) return ["## Capacidades", "- Fuente no registrada en este proceso."];
    return ["## Capacidades del runtime", `- Contratos: ${k.total} (${Object.entries(k.byKind).map(([a, b]) => `${a} ${b}`).join(" · ")}) · riesgo: ${Object.entries(k.byRisk).map(([a, b]) => `${a} ${b}`).join(" · ")}`,
      `- Con efectos: ${k.withEffects} · requieren aprobación: ${k.requiresApproval} · ejecutores de herramientas: ${k.executors}${k.withoutExecutor.length ? ` · ⚠️ herramientas sin ejecutor: ${k.withoutExecutor.slice(0, 10).join(", ")}` : ""}`,
      `- Paquetes de repos hijos instalados: ${k.packages.join(", ") || "ninguno (o la composición no entrega evidencia)"}`]; },
  sessions: (c) => ["## Sesiones de trabajo (cada turno y lo que provocó)", ...(c.sessions.length ? c.sessions.map((t) =>
      `- ${t.at ?? "?"} · ${t.persona ?? "sin persona"} · ${t.state ?? "sin run"} · ${t.durationMs} ms · ${Object.entries(t.stages).map(([k, v]) => `${k} ${v}`).join(", ")}`
      + (t.pendingSlowObservation ? " · ⏳ pendiente de Slow" : "")
      + (t.slow.length ? `\n  Slow: ${t.slow.join("; ")}` : "") + (t.knowledge.length ? `\n  Creó: ${t.knowledge.join("; ")}` : "")
      + `\n  Replay: /api/observation/turns/${t.inputEventId}`) : ["- Sin turnos en el periodo."])],
  sops: (c) => ["## SOPs de la empresa", ...sopsMarkdown(c.sops)],
  slow: (c) => {
    const ms = (v: number | null) => v === null ? "—" : v < 1000 ? `${v} ms` : `${(v / 1000).toFixed(1)} s`;
    return ["## Slow por dentro", `- Trabajos en el periodo: ${c.slow.jobsInPeriod} (terminados ${c.slow.finished}, abiertos ${c.slow.stillOpen}, con reintentos ${c.slow.retried})`,
      `- Duración: p50 ${ms(c.slow.p50Ms)} · p95 ${ms(c.slow.p95Ms)} · máx ${ms(c.slow.maxMs)}`,
      ...c.slow.bySkill.map((s) => `- ${s.skill} · ${s.state}: ${s.count} (intentos medios ${s.attempts.toFixed(1)})`)];
  },
  procedures: (c) => ["## SOPs y procedimientos",
    `- Ejecuciones: ${c.procedures.sops.map((s) => `${s.sop}/${s.status} ${s.count}`).join(" · ") || "—"}`,
    `- Disparadores que saltaron: ${c.procedures.triggersFired.map((t) => t.sop).join(" · ") || "—"}`,
    ...c.procedures.runsByRole.map((r) => `- Rol ${r.role}: ${r.count} run(s), ${r.failed} fallidos, media ${r.avgMs === null ? "—" : `${r.avgMs} ms`}`)],
  consumption: (c) => ["## Consumo de modelos", `- Llamadas totales: ${c.consumption.totalCalls}`,
    ...Object.entries(c.consumption.lanes.reduce<Record<string, number>>((a, l) => ({ ...a, [l.lane]: (a[l.lane] ?? 0) + l.calls }), {})).map(([l, v]) => `- Carril ${l}: ${v}`),
    `- ${c.consumption.note}`],
  operations: (c) => ["## Operaciones del kernel (más recientes)", c.operations.map((o) =>
      `- ${o.status} · ${o.target}${o.risk ? ` (${o.risk})` : ""}${o.roleId ? ` · rol ${o.roleId}` : ""}${o.reason ? ` · motivo ${o.reason}` : ""}`
      + (o.taskId ? ` · tarea ${o.taskStatus ?? "no encontrada"}${o.taskError ? ` (${o.taskError})` : ""}` : "")).join("\n") || "—"],
  agents: (c) => ["## Empleados digitales", c.agents.roles.map((a) => `- ${a.name || a.id}${a.active ? "" : " (inactivo)"}: tono ${a.tone || "—"}, `
      + `${a.memories} memoria(s) propias (${kv(a.memoryKinds)}), escribe memoria: ${a.memoryPolicy.write ? "sí" : "no"}, `
      + `${a.sops} SOP, ${a.allowedTools} herramientas, ${a.permissions} permisos, revisiones de personalidad en chat: ${a.personalityRevisions}`
      + (a.objective ? `\n  Objetivo: ${a.objective}` : "")).join("\n") || "—"],
  personas: (c) => ["## Personas (turnos)", c.personas.map((p) => `- ${p.persona}: ${p.turns}`).join("\n") || "—"],
  cards: (c) => ["## Tarjetas", `- Por certeza: ${c.cards.byCertainty.map((x) => `${x.epistemic}/${x.lifecycle} ${x.count}`).join(" · ") || "—"}`,
    `- Por familia: ${kv(c.cards.byFamily)}`, `- Guardadas en ${c.cards.storedIn}`,
    ...c.cards.recent.slice(0, 5).map((r) => `- Reciente: ${r.title} (${r.epistemic})`)],
  memory: (c) => ["## Memoria", `- Por tipo: ${c.memory.byKind.map((x) => `${x.memoryKind}/${x.epistemic} ${x.count}`).join(" · ") || "—"}`,
    `- Alimentada por: ${kv(c.memory.fedBy)}`],
  graph: (c) => ["## Grafo multicapa", c.graph.layers.map((l) => `- ${l.from} —${l.relation}→ ${l.to}: ${l.count}`).join("\n") || "—"],
  attention: (c) => {
    const v = c.attention.meanVector, f = (x: number) => x.toFixed(2);
    return ["## Atención", c.attention.workspaces.map((a) => `- ${a.actor}: ${a.count} vista(s)`).join("\n") || "—",
      `- Vector medio de lo seleccionado (${c.attention.selectedItems} elementos): ${v ? `relevancia ${f(v.relevance)} · confianza ${f(v.confidence)} · novedad ${f(v.novelty)} · urgencia ${f(v.urgency)} · contradicción ${f(v.contradiction)} · puntuación ${f(v.score)}` : "—"}`,
      ...c.attention.mostAttended.map((m) => `- Más atendido: ${m.title ?? m.id} (${m.kind}) ×${m.count}, puntuación ${f(m.score)}`)];
  },
  journal: (c) => ["## Diario de eventos", kv(c.journal)],
  company: (c) => ["## Empresa", `- Registros tocados: ${kv(c.company.recordsTouched)}`, `- Aprobaciones: ${kv(c.company.approvals)}`],
};

export function renderLenses(c: CognitiveCensus, title: string, lenses: readonly CensusLens[]): string {
  return [`# ${title} · ${c.tenantId}`, `Periodo ${c.period.from} → ${c.period.until}`,
    ...(c.cognitionInstalled ? [] : ["", "> ⚠️ Cognition V2 no está instalada en este despliegue: Fast, Slow, tarjetas, memoria, grafo, atención y sesiones salen vacíos."]),
    ...lenses.flatMap((l) => ["", ...LENS_MARKDOWN[l](c)])].join("\n");
}

/** El mismo censo en texto, para leerlo en la mega-app o por chat. */
export function censusMarkdown(c: CognitiveCensus): string {
  return renderLenses(c, "Censo cognitivo", ALL_LENSES);
}
