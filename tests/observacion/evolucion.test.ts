// OBSERVATION_EFFECTS_V1 / LEARNING_V1 / COMPANY_SNAPSHOTS_V1
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { takeCompanySnapshot } from "../../apps/server/src/engine/observation/snapshots.ts";

test("efectos: recibos por capacidad con la clasificacion del runtime y lista para reconciliar", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const A = EMPRESAS.a, owner = `${A}:${A}`;
  const claim = (id: string, capabilityId: string, status: string, outcome: string | null) =>
    h.db.put(owner, "idempotency-claims", { id, tenantId: A, owner: "u", capabilityId, status, outcome, operation: { kind: "task", id: "t-" + id } });
  await claim("c1", "drive.read", "done", "confirmed");
  await claim("c2", "email.send", "accepted", "accepted");
  await claim("c3", "email.send", "outcome_unknown", null);
  const c = await h.json<Record<string, any>>("a", "/api/observation/census");
  assert.deepEqual(c.effects.totals, { adapter_confirmed: 1, accepted_unconfirmed: 1, uncertain: 1 });
  assert.deepEqual(c.effects.toReconcile.map((r: any) => r.capability).sort(), ["email.send", "email.send"]);
});

test("entrenamiento y consumo: uso de metodos (obsoleto si la cabeza avanzo) y tokens estimados", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const A = EMPRESAS.a;
  process.env.OBSERVATION_MODEL_PRICES = JSON.stringify({ fast: { in: 1, out: 2 } });
  t.after(() => { delete process.env.OBSERVATION_MODEL_PRICES; });
  await h.db.put(`${A}:${A}`, "company-method-heads", { id: "h", methodId: "ventas", state: "confirmed", revision: 3 });
  await h.db.rawQuery(`INSERT INTO cognition_v2_chat_runs(tenant,id,actor,state,persona_id,response) VALUES($1,'r1','u','completed','laia',$2)`, [A, "x".repeat(400)]);
  const env = { runKey: "r1", tokens: 3600, messageTokens: 400, turnContext: { method: { methodId: "ventas", revision: 2 }, sources: [], omitted: [] } };
  await h.db.rawQuery(`INSERT INTO cognition_v2_prompts(tenant,id,actor,lane,snapshot_id,digest,data,created_at,expires_at) VALUES($1,'p1','u','fast','s','d',$2::jsonb,now(),now()+interval '1 day')`, [A, JSON.stringify(env)]);
  const c = await h.json<Record<string, any>>("a", "/api/observation/census");
  assert.deepEqual(c.learning.methodUse.map((m: any) => [m.method, m.revision, m.uses, m.stale]), [["ventas", 2, 1, true]]);
  assert.deepEqual(c.learning.consumption.lanes, [{ lane: "fast", prompts: 1, inTokens: 1000, outTokens: 100, costEur: 0.0012 }]);
  assert.equal(c.learning.consumption.byPersona[0].persona, "laia");
});

test("empresa compilada en el tiempo: fotos diarias sin texto y diferencias entre ellas", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const A = EMPRESAS.a, owner = `${A}:${A}`;
  await h.db.put(owner, "company-notebook-pages", { id: "identidad-01", tenantId: A, version: 1, blocks: [{ id: "b", kind: "text", text: "texto secreto" }] });
  await takeCompanySnapshot(h.db, A, 10, new Date("2026-12-14T10:00:00Z"));
  await h.db.put(owner, "company-notebook-pages", { id: "identidad-01", tenantId: A, version: 2, blocks: [{ id: "b", kind: "text", text: "otro texto" }] });
  await h.db.put(owner, "company-notebook-pages", { id: "procesos-01", tenantId: A, version: 1, blocks: [{ id: "b", kind: "text", text: "nuevo" }] });
  await h.db.put(owner, "company-method-heads", { id: "h", methodId: "ventas", state: "confirmed", revision: 1 });
  await takeCompanySnapshot(h.db, A, 12, new Date("2026-12-15T10:00:00Z"));
  const c = await h.json<Record<string, any>>("a", "/api/observation/census");
  assert.equal(c.evolution.snapshots, 2);
  const step = c.evolution.steps[0];
  assert.deepEqual([step.from, step.to], ["2026-12-14", "2026-12-15"]);
  assert.deepEqual(step.exercises, { added: ["procesos-01"], removed: [], changed: ["identidad-01"] });
  assert.deepEqual(step.methods.added, ["ventas"]);
  assert.deepEqual(step.capabilities, { before: 10, after: 12 });
  const s = await h.json<{ snapshots: any[] }>("a", "/api/observation/snapshots");
  assert.doesNotMatch(JSON.stringify(s), /texto secreto|otro texto/);
  assert.equal((await h.pedir("a", "/api/observation/snapshots", { method: "POST" })).status, 201);
  assert.match(await (await h.pedir("a", "/api/observation/census?format=md")).text(), /2026-12-14 → 2026-12-15: ejercicios \+procesos-01 ~identidad-01/);
});
