// OBSERVATION_DETERMINISTIC_CIRCUIT_V1: bus, cadena causal, Slow por trabajo, JEV, thoughts y grafo,
// sin cuerpos de texto y solo de la empresa activa.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";

test("circuito determinista: bus, cadena, slow, JEV, thoughts y grafo", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const A = EMPRESAS.a, B = EMPRESAS.b, at = new Date().toISOString();
  const ev = (tenant: string, seq: number, id: string, type: string, payload: Record<string, unknown>, extra: Record<string, unknown> = {}) => h.db.rawQuery(
    `INSERT INTO cognition_v2_events(tenant,sequence,event_id,event) VALUES($1,$2,$3,$4::jsonb)`,
    [tenant, seq, id, JSON.stringify({ id, tenantId: tenant, owner: "u", type, schemaVersion: "1.0", emittedAt: at, source: { kind: "system", id: "t" }, payload, ...extra })]);
  await ev(A, 1, "turn", "cognition.v2.turn.admitted", { threadId: "th" }, { correlationId: "turn" });
  await ev(A, 2, "q", "cognition.v2.slow.status", { jobId: "j1", state: "queued" }, { correlationId: "turn", causationId: "turn" });
  await ev(A, 3, "c", "cognition.v2.slow.status", { jobId: "j1", state: "completed" }, { correlationId: "turn", causationId: "q" });
  await ev(A, 4, "p", "cognition.v2.record.proposed", { record: { id: "slow:j1", kind: "thought", body: "CUERPO SECRETO" } }, { correlationId: "turn", causationId: "c" });
  await ev(B, 1, "ajeno", "cognition.v2.turn.admitted", {});
  await h.db.rawQuery(`INSERT INTO cognition_v2_cursors(tenant,consumer,sequence) VALUES($1,'projection',4),($1,'slow',2)`, [A]);
  await h.db.rawQuery(`INSERT INTO cognition_v2_inbox(tenant,consumer,event_id,attempts,status) VALUES($1,'projection','p',1,'committed'),($1,'slow','c',5,'dead_letter')`, [A]);
  const classification = { classifier: "jev", version: "m/choice-bundle-v1", labels: [], uncertainty: 0.2, review: "proposed", ontology: { family: "decision" },
    providerEvidence: { model: "m", egressReceiptId: "eg1", answers: { family: { choice: "decision", confidence: 0.9 }, urgency: { choice: "weak", confidence: 0.6 } } } };
  await h.db.rawQuery(`INSERT INTO cognition_v2_slow_jobs(tenant,id,actor,data,state,next_at,attempts,output,output_digest,classification) VALUES($1,'j1','u',$2::jsonb,'completed',now(),1,'{"body":"SALIDA SECRETA"}','d',$3::jsonb)`,
    [A, JSON.stringify({ origin: { inputEventId: "turn" }, evidence: [{ id: "e" }] }), JSON.stringify(classification)]);
  await h.db.rawQuery(`INSERT INTO cognition_v2_egress_receipts(tenant,id,actor,operation,state,grant_digest,binding,expires_at,created_at,result) VALUES
    ($1,'eg1','u','op1','succeeded','g','{}',now(),now(),'{"state":"succeeded"}'),($1,'eg2','u','op2','failed','g','{}',now(),now(),'{"state":"failed","reason":"JEV_TIMEOUT"}')`, [A]);
  const obj = (id: string, kind: string, seq: number, extra: Record<string, unknown> = {}) => h.db.rawQuery(`INSERT INTO cognition_v2_objects(tenant,id,revision,kind,data,sequence) VALUES($1,$2,1,$3,$4::jsonb,$5)`,
    [A, id, kind, JSON.stringify({ id, kind, epistemic: "hypothesis", body: "CUERPO SECRETO", evidence: [{ id: "e" }], sourceEventId: "j1", ...extra }), seq]);
  await obj("slow:j1", "thought", 10);
  await obj("card-1", "card", 11, { title: "Tarjeta" });
  await obj("mem-1", "memory", 12);
  const edge = (id: string, from: [string, string], to: [string, string], relation: string) => h.db.rawQuery(`INSERT INTO cognition_v2_edges(tenant,id,data,source_event_id) VALUES($1,$2,$3::jsonb,'p')`,
    [A, id, JSON.stringify({ from: { kind: from[0], id: from[1] }, to: { kind: to[0], id: to[1] }, relation })]);
  await edge("e1", ["thought", "slow:j1"], ["card", "card-1"], "supports");
  await edge("e2", ["card", "card-1"], ["memory", "mem-1"], "derived_from");

  const bus = await h.json<Record<string, any>>("a", "/api/observation/bus");
  assert.equal(bus.lastSequence, 4);
  assert.deepEqual(bus.consumers.map((c: any) => [c.consumer, c.lag]), [["projection", 0], ["slow", 2]]);
  assert.deepEqual(bus.problems.map((p: any) => [p.consumer, p.status, p.type]), [["slow", "dead_letter", "cognition.v2.slow.status"]]);

  const chain = await h.json<Record<string, any>>("a", "/api/observation/events/c/chain");
  assert.deepEqual(chain.ancestors.map((e: any) => e.id), ["turn", "q"]);
  assert.deepEqual(chain.effects.map((e: any) => e.id), ["p"]);
  assert.deepEqual(chain.consumers.map((x: any) => [x.consumer, x.passed, x.inbox?.status ?? null]), [["projection", true, null], ["slow", false, "dead_letter"]]);

  const job = await h.json<Record<string, any>>("a", "/api/observation/slow/j1");
  assert.deepEqual(job.phases.map((p: any) => p.state), ["queued", "completed"]);
  assert.deepEqual(job.output, { present: true, bound: true });
  assert.equal(job.classification.family, "decision");
  assert.equal(job.proposal.id, "p");
  assert.ok(job.objects.some((o: any) => o.id === "slow:j1" && o.kind === "thought"));

  const jev = await h.json<Record<string, any>>("a", "/api/observation/jev");
  assert.deepEqual(jev.byClassifier, { jev: 1 });
  assert.deepEqual(jev.questions.find((q: any) => q.question === "urgency"), { question: "urgency", choices: { weak: 1 }, meanConfidence: 0.6 });
  assert.deepEqual(jev.egress.map((e: any) => [e.state, e.reason]).sort(), [["failed", "JEV_TIMEOUT"], ["succeeded", null]]);

  const th = await h.json<Record<string, any>>("a", "/api/observation/thoughts");
  assert.equal(th.total, 1);
  assert.deepEqual(th.list[0].edges, ["—supports→ card:card-1"]);

  const g = await h.json<Record<string, any>>("a", "/api/observation/graph/card-1?depth=2");
  assert.equal(g.node.title, "Tarjeta");
  assert.deepEqual(g.layers, { "thought→card": 1, "card→memory": 1 });
  assert.equal(g.edges[0].sourceEventId, "p");

  const all = JSON.stringify([bus, chain, job, jev, th, g]);
  assert.doesNotMatch(all, /CUERPO SECRETO|SALIDA SECRETA/, "nunca cuerpos de texto");
  assert.equal((await h.pedir("a", "/api/observation/events/ajeno/chain")).status, 404, "solo la empresa activa");
  const md = await (await h.pedir("a", "/api/observation/census?format=md")).text();
  assert.match(md, /## Bus de eventos/);
  assert.match(md, /slow: cursor 2 · retraso 2/);
  assert.match(md, /## JEV y clasificación de Slow/);
});
