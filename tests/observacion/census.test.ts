// OBSERVATION_CENSUS_V1: el censo cognitivo lee lo registrado y respeta la empresa de la sesion.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";

const now = new Date().toISOString();
const ref = (tenantId: string, id: string) => ({ tenantId, kind: "event", id, revision: 1 });
function record(tenantId: string, id: string, kind: "card" | "memory", extra: Record<string, unknown> = {}) {
  return { schemaVersion: "2.0", id, tenantId, revision: 1, kind, title: `t-${id}`, body: "b", epistemic: "hypothesis",
    evidence: [ref(tenantId, "e1")], sourceEventId: "e1", sourceRevision: 1, lifecycle: "active", createdAt: now, ...extra };
}

test("censo: circuito, tarjetas, memoria, grafo y atencion de la empresa activa, y nada de otra", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const A = EMPRESAS.a, B = EMPRESAS.b;
  await h.db.rawQuery(`INSERT INTO cognition_v2_chat_runs(tenant,id,actor,state,observation_pending,persona_id) VALUES
    ($1,'r1','u','completed',false,'laia'),($1,'r2','u','completed',true,'laia'),($1,'r3','u','failed',false,null),($2,'rb','u','completed',false,'juan')`, [A, B]);
  await h.db.rawQuery(`INSERT INTO cognition_v2_slow_jobs(tenant,id,actor,data,state,next_at,failure_code) VALUES
    ($1,'j1','u','{}','completed',now(),null),($1,'j2','u','{}','failed',now(),'PROVIDER_TIMEOUT')`, [A]);
  let seq = 1;
  const obj = (tenant: string, r: Record<string, unknown>) => h.db.rawQuery(
    `INSERT INTO cognition_v2_objects(tenant,id,revision,kind,data,sequence) VALUES($1,$2,1,$3,$4::jsonb,$5)`,
    [tenant, r.id, r.kind, JSON.stringify(r), seq++]);
  await obj(A, record(A, "c1", "card", { ontology: { family: "decision" } }));
  await obj(A, record(A, "m1", "memory", { memoryKind: "episodic", evidence: [{ tenantId: A, kind: "receipt", id: "x", revision: 1 }] }));
  await obj(B, record(B, "cb", "card"));
  await h.db.rawQuery(`INSERT INTO cognition_v2_edges(tenant,id,data) VALUES($1,'g1',$2::jsonb)`,
    [A, JSON.stringify({ id: "g1", tenantId: A, from: { tenantId: A, kind: "card", id: "c1", revision: 1 }, to: { tenantId: A, kind: "memory", id: "m1", revision: 1 }, relation: "supports" })]);
  const sel = (id: string, relevance: number, score: number) => ({ id, revision: 1, signals: { relevance, confidence: 1, novelty: 0, urgency: 0, contradiction: 0 }, score, epistemic: "hypothesis" });
  await h.db.rawQuery(`INSERT INTO cognition_v2_attention(tenant,id,actor,data) VALUES($1,'a1','u',$2::jsonb)`, [A, JSON.stringify({ selected: [sel("c1", 1, 0.8), sel("m1", 0.5, 0.4)] })]);

  await h.db.put(`${A}:${A}`, "agent-roles", { id: "laia", name: "LAIA", tone: "warm", objetivo: "Atender y coordinar", active: true,
    sops: ["s1"], allowedTools: ["read_workspace"], permissions: [], memories: [{ kind: "preference", text: "Prefiere respuestas breves" }],
    memoryPolicy: { read: true, write: true, maxRecall: 10 } });
  await h.db.rawQuery(`UPDATE cognition_v2_chat_runs SET persona_digest=id WHERE tenant=$1 AND persona_id='laia'`, [A]);
  await h.db.put(`${A}:kernel`, "operation-decisions", { id: "d1", tenantId: A, owner: h.ownerId, status: "accepted",
    target: { kind: "capability", id: "save_artifact", risk: "low" }, roleId: "ejecutor", ruleIds: ["default:human"], taskId: "t1" });
  await h.db.put(`${A}:kernel`, "operation-decisions", { id: "d2", tenantId: A, owner: h.ownerId, status: "denied", reason: "POLICY_DENIED",
    target: { kind: "sop", id: "s1" }, ruleIds: [] });
  await h.db.put(`${A}:${h.ownerId}`, "tasks", { id: "t1", tenantId: A, kind: "operation", status: "succeeded", updatedAt: now });
  const census = await h.json<Record<string, any>>("a", "/api/observation/census");
  const ops = Object.fromEntries(census.operations.map((o: any) => [o.decisionId, [o.status, o.target, o.taskStatus, o.reason]]));
  assert.deepEqual(ops, { d1: ["accepted", "capability:save_artifact", "succeeded", null], d2: ["denied", "sop:s1", null, "POLICY_DENIED"] });
  assert.deepEqual(census.circuit.kernel.decisions, { accepted: 1, denied: 1 });
  assert.deepEqual(census.agents.roles.map((r: any) => [r.id, r.memories, r.memoryKinds, r.memoryPolicy.write, r.sops, r.personalityRevisions]),
    [["laia", 1, { preference: 1 }, true, 1, 2]]);
  assert.equal(census.tenantId, A);
  assert.deepEqual(census.circuit.fast.turns, { completed: 2, failed: 1 });
  assert.equal(census.circuit.fast.pendingSlowObservation, 1);
  assert.equal(census.circuit.observedTurnRatio, 0.5);
  assert.deepEqual(census.circuit.slow.failures, { PROVIDER_TIMEOUT: 1 });
  assert.deepEqual(census.personas, [{ persona: "laia", turns: 2 }, { persona: "(sin persona)", turns: 1 }]);
  assert.deepEqual(census.cards.byFamily, { decision: 1 });
  assert.deepEqual(census.memory.fedBy, { receipt: 1 });
  assert.deepEqual(census.graph.layers, [{ relation: "supports", from: "card", to: "memory", count: 1 }]);
  assert.deepEqual(census.attention.workspaces, [{ actor: "u", count: 1 }]);
  assert.equal(census.attention.selectedItems, 2);
  assert.equal(census.attention.meanVector.relevance, 0.75);
  assert.deepEqual(census.attention.mostAttended.map((m: any) => [m.id, m.title]).sort(), [["c1", "t-c1"], ["m1", "t-m1"]]);

  assert.ok(Object.keys(census.company.recordsTouched).length > 0, "registros de negocio de la empresa en el periodo");
  assert.equal(typeof census.company.approvals, "object");
  const { globalMetrics } = await import("../../apps/server/src/metrics/registry.ts");
  const exposition = globalMetrics.render();
  assert.match(exposition, /agente_observation_fast_turns\{[^}]*tenant="empresa-a"[^}]*\} 2/);
  assert.match(exposition, /agente_observation_observed_turn_ratio\{tenant="empresa-a"\} 0\.5/);
  const md = await (await h.pedir("a", "/api/observation/census?format=md")).text();
  assert.match(md, /Censo cognitivo · empresa-a/);
  assert.match(md, /card —supports→ memory: 1/);

  const other = await h.json<Record<string, any>>("b", "/api/observation/census");
  assert.equal(other.tenantId, B);
  assert.deepEqual(other.circuit.fast.turns, { completed: 1 });
  assert.deepEqual(other.graph.layers, []);
});

test("informes: catalogo, generar y guardar, listar y leer solo en la propia empresa", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const { reports } = await h.json<{ reports: { id: string }[] }>("a", "/api/observation/reports");
  assert.ok(reports.some((r) => r.id === "circuito") && reports.some((r) => r.id === "dogfooding"));
  assert.equal((await h.pedir("a", "/api/observation/reports/no-existe/runs", { method: "POST" })).status, 404);
  const run = await h.json<{ id: string; markdown: string; reportId: string }>("a", "/api/observation/reports/circuito/runs", { method: "POST" });
  assert.equal(run.reportId, "circuito");
  assert.match(run.markdown, /¿Pasa todo por el runtime\? · empresa-a/);
  assert.match(run.markdown, /Circuito Slow → Kernel → Runtime → Fast/);
  const { runs } = await h.json<{ runs: { id: string; markdown?: string }[] }>("a", "/api/observation/reports/runs");
  assert.deepEqual(runs.map((r) => r.id), [run.id]);
  assert.equal(runs[0]!.markdown, undefined, "la lista no carga el texto");
  assert.equal((await h.json<{ markdown: string }>("a", `/api/observation/reports/runs/${run.id}`)).markdown, run.markdown);
  assert.equal((await h.pedir("b", `/api/observation/reports/runs/${run.id}`)).status, 404, "otra empresa no lo ve");
  assert.deepEqual((await h.json<{ runs: unknown[] }>("b", "/api/observation/reports/runs")).runs, []);
});

import { generateDailyReports, parseDailyReports, refreshObservationMetrics } from "../../apps/server/src/engine/observation/scheduler.ts";
test("programador: informe diario por empresa, idempotente y con ids del catalogo", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  assert.throws(() => parseDailyReports("circuito,inventado"), /OBSERVATION_REPORT_UNKNOWN/);
  assert.deepEqual(parseDailyReports(" circuito, dogfooding ,circuito"), ["circuito", "dogfooding"]);
  const now = new Date("2026-12-13T08:00:00Z");
  const first = await generateDailyReports(h.db, [EMPRESAS.a, EMPRESAS.b], ["circuito", "dogfooding"], now);
  assert.deepEqual(first, { date: "2026-12-12", created: 4, failed: 0 });
  const again = await generateDailyReports(h.db, [EMPRESAS.a, EMPRESAS.b], ["circuito", "dogfooding"], now);
  assert.equal(again.created, 0, "repetir el mismo dia no duplica");
  const { runs } = await h.json<{ runs: { id: string; period: { from: string } }[] }>("a", "/api/observation/reports/runs");
  assert.deepEqual(runs.map((r) => r.id).sort(), ["daily-circuito-2026-12-12", "daily-dogfooding-2026-12-12"]);
  assert.equal(runs[0]!.period.from, "2026-12-12T00:00:00.000Z");
});

test("informe -> tarjeta privada de Cognition V2, enlazada a su documento en el grafo", async (t) => {
  const prev = process.env.COGNITION_V2_TENANTS;
  process.env.COGNITION_V2_TENANTS = EMPRESAS.a;
  t.after(() => { if (prev === undefined) delete process.env.COGNITION_V2_TENANTS; else process.env.COGNITION_V2_TENANTS = prev; });
  const h = await arrancar();
  t.after(() => h.cerrar());
  const run = await h.json<{ id: string; cardId: string | null }>("a", "/api/observation/reports/conocimiento/runs", { method: "POST" });
  assert.equal(run.cardId, `report-${run.id}`);
  const runtime = (h.server.agent as unknown as { cognitionV2?: { projector: { tick(t: string): Promise<unknown> } } }).cognitionV2;
  const projector = runtime?.projector;
  assert.ok(projector, "Cognition V2 montada para la empresa");
  await projector!.tick(EMPRESAS.a);
  const [card] = await h.db.rawQuery<{ data: { kind: string; visibility: { ownerActorId: string }; epistemic: string } }>(
    `SELECT data FROM cognition_v2_objects WHERE tenant=$1 AND id=$2`, [EMPRESAS.a, run.cardId]);
  assert.ok(card, "la tarjeta se proyecta");
  assert.equal(card!.data.kind, "card");
  assert.equal(card!.data.epistemic, "reported_fact");
  assert.equal(card!.data.visibility.ownerActorId, h.ownerId);
  const census = await h.json<{ cards: { recent: { id: string }[] }; graph: { layers: { from: string; to: string }[] } }>("a", "/api/observation/census");
  assert.ok(census.cards.recent.some((c) => c.id === run.cardId));
  assert.ok(census.graph.layers.some((l) => l.from === "card" && l.to === "document"), "arista tarjeta -> documento");
});

test("slow por dentro, SOPs, consumo de modelos y replay de un turno, solo de la empresa activa", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const A = EMPRESAS.a, B = EMPRESAS.b;
  const at = (ms: number) => new Date(Date.parse(now) - 60_000 + ms).toISOString();
  let seq = 1;
  const ev = (tenant: string, id: string, type: string, ms: number, payload: Record<string, unknown>, correlationId?: string) =>
    h.db.rawQuery(`INSERT INTO cognition_v2_events(tenant,sequence,event_id,event) VALUES($1,$2,$3,$4::jsonb)`, [tenant, seq++, id, JSON.stringify({
      id, tenantId: tenant, owner: "u", type, schemaVersion: "1.0", emittedAt: at(ms), source: { kind: "system", id: "test" }, payload,
      ...(correlationId ? { correlationId } : {}) })]);
  await ev(A, "turn1", "cognition.v2.turn.admitted", 0, { threadId: "th" }, "turn1");
  await ev(A, "s1q", "cognition.v2.slow.status", 100, { jobId: "j1", state: "queued" }, "turn1");
  await ev(A, "s1c", "cognition.v2.slow.status", 2100, { jobId: "j1", state: "completed" }, "turn1");
  await ev(A, "p1", "cognition.v2.record.proposed", 2200, { record: { id: "slow:j1", kind: "card" } }, "turn1");
  await ev(B, "turnB", "cognition.v2.turn.admitted", 0, {}, "turnB");
  await h.db.rawQuery(`INSERT INTO cognition_v2_chat_runs(tenant,id,actor,state,observation_pending,persona_id,input_event_id) VALUES($1,'r1','u','completed',false,'laia','turn1')`, [A]);
  await h.db.rawQuery(`INSERT INTO cognition_v2_slow_jobs(tenant,id,actor,data,state,next_at,attempts) VALUES($1,'j1','u',$2::jsonb,'completed',now(),2)`,
    [A, JSON.stringify({ origin: { inputEventId: "turn1" }, skill: { id: "resumen" } })]);
  await h.db.rawQuery(`INSERT INTO cognition_v2_objects(tenant,id,revision,kind,data,sequence) VALUES($1,'slow:j1',1,'card',$2::jsonb,1)`,
    [A, JSON.stringify(record(A, "slow:j1", "card", { title: "Idea del turno" }))]);
  await h.db.rawQuery(`INSERT INTO cognition_v2_lane_usage(tenant,lane,day,calls) VALUES($1,'fast',$2,7),($1,'slow',$2,3),($3,'fast',$2,99)`, [A, now.slice(0, 10), B]);
  await h.db.put(`${A}:${h.ownerId}`, "tasks", { id: "ts1", tenantId: A, kind: "sop", status: "succeeded", input: { sopId: "cobros" }, updatedAt: now });
  await h.db.put(`${A}:${h.ownerId}`, "runs", { id: "run1", taskId: "ts1", roleId: "ejecutor", status: "succeeded", startedAt: at(0), finishedAt: at(1500) });
  await h.db.put(`${A}:${h.ownerId}`, "sop-trigger-state", { id: "cobros", lastFiredAt: now });

  const c = await h.json<Record<string, any>>("a", "/api/observation/census");
  assert.equal(c.slow.jobsInPeriod, 1);
  assert.equal(c.slow.p95Ms, 2000);
  assert.equal(c.slow.retried, 1);
  assert.deepEqual(c.slow.bySkill.map((s: any) => [s.skill, s.state, s.count]), [["resumen", "completed", 1]]);
  assert.equal(c.consumption.totalCalls, 10);
  assert.equal(c.consumption.tokens, null);
  assert.deepEqual(c.procedures.sops, [{ sop: "cobros", status: "succeeded", count: 1 }]);
  assert.deepEqual(c.procedures.triggersFired.map((x: any) => x.sop), ["cobros"]);
  assert.deepEqual(c.procedures.runsByRole, [{ role: "ejecutor", count: 1, failed: 0, avgMs: 1500 }]);
  const { globalMetrics } = await import("../../apps/server/src/metrics/registry.ts");
  assert.match(globalMetrics.render(), /agente_observation_model_calls\{tenant="empresa-a",lane="fast"\} 7/);
  const md = await (await h.pedir("a", "/api/observation/census?format=md")).text();
  assert.match(md, /## Slow por dentro/);
  assert.match(md, /Carril slow: 3/);

  const turns = await h.json<{ turns: any[] }>("a", "/api/observation/turns");
  assert.deepEqual(turns.turns.map((x) => [x.inputEventId, x.state, x.persona]), [["turn1", "completed", "laia"]]);
  const trace = await h.json<Record<string, any>>("a", "/api/observation/turns/turn1");
  assert.deepEqual(trace.timeline.map((x: any) => x.stage), ["fast", "slow", "slow", "conocimiento"]);
  assert.equal(trace.durationMs, 2200);
  assert.equal(trace.fast.persona, "laia");
  assert.deepEqual(trace.slow.map((j: any) => [j.jobId, j.attempts, j.skill]), [["j1", 2, "resumen"]]);
  assert.deepEqual(trace.knowledge.map((k: any) => [k.id, k.title]), [["slow:j1", "Idea del turno"]]);
  assert.equal((await h.pedir("a", "/api/observation/turns/turnB")).status, 404, "un turno de otra empresa no existe");
  assert.equal((await h.pedir("a", "/api/observation/turns/nope")).status, 404);
});

test("alertas: reglas como datos sobre el censo, distinguen silencio de averia", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const A = EMPRESAS.a;
  const empty = await h.json<{ alerts: any[] }>("a", "/api/observation/alerts");
  const state = (r: { alerts: any[] }) => Object.fromEntries(r.alerts.map((a) => [a.id, a.state]));
  assert.equal(state(empty)["slow-no-observa"], "no-data");
  assert.equal(state(empty)["sin-dogfooding"], "firing");
  await h.db.rawQuery(`INSERT INTO cognition_v2_chat_runs(tenant,id,actor,state,observation_pending) VALUES
    ($1,'r1','u','completed',true),($1,'r2','u','completed',true),($1,'r3','u','completed',false)`, [A]);
  await h.db.put(`${A}:kernel`, "operation-decisions", { id: "d1", tenantId: A, owner: h.ownerId, status: "denied", target: { kind: "sop", id: "s" } });
  const after = await h.json<{ alerts: any[] }>("a", "/api/observation/alerts");
  assert.equal(state(after)["slow-no-observa"], "firing");
  assert.equal(state(after)["kernel-rechaza"], "firing");
  assert.equal(state(after)["sin-dogfooding"], "ok");
  const { globalMetrics } = await import("../../apps/server/src/metrics/registry.ts");
  assert.match(globalMetrics.render(), /agente_observation_alert_firing\{tenant="empresa-a",alert="kernel-rechaza"\} 1/);
});

test("refresco de metricas: censo y alertas de cada empresa sin que nadie abra la app", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  await h.db.rawQuery(`INSERT INTO cognition_v2_chat_runs(tenant,id,actor,state,observation_pending) VALUES($1,'r1','u','completed',false)`, [EMPRESAS.b]);
  const r = await refreshObservationMetrics(h.db, [EMPRESAS.a, EMPRESAS.b]);
  assert.deepEqual([r.refreshed, r.failed], [2, 0]);
  const { globalMetrics } = await import("../../apps/server/src/metrics/registry.ts");
  const text = globalMetrics.render();
  assert.match(text, /agente_observation_alert_firing\{tenant="empresa-a",alert="sin-dogfooding"\} 1/);
  assert.match(text, /agente_observation_alert_firing\{tenant="empresa-b",alert="sin-dogfooding"\} 0/);
});
