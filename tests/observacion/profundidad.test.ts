// OBSERVATION_NOTEBOOK_V1 / OBSERVATION_CAPABILITIES_V1 / turno profundo: el director ve el avance
// del cuaderno y sus metodos, las capacidades reales del proceso y, por turno, lo que vio el modelo
// (segmentos, contexto transversal: ubicacion, metodo, fuentes citadas, omisiones) sin su texto.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";

test("cuaderno: avance por area, versiones y metodos confirmados o retirados, sin texto", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const A = EMPRESAS.a, owner = `${A}:${A}`, now = new Date().toISOString();
  const page = (id: string, text: string, version = 1) => h.db.put(owner, "company-notebook-pages",
    { id, tenantId: A, version, blocks: [{ id: "b1", kind: "text", text }], updatedAt: now, updatedBy: h.ownerId });
  await page("identidad-01", "Somos un venture studio", 3);
  await page("identidad-02", "Misión secreta");
  await page("procesos-04", "", 1);
  await h.db.put(owner, "company-method-heads", { id: "m1", state: "confirmed", revision: 2, methodId: "metodo-ventas", purpose: "chat" });
  await h.db.put(owner, "company-method-heads", { id: "m2", state: "withdrawn", revision: 1, methodId: "metodo-x", purpose: "chat" });
  await h.db.put(owner, "company-method-revisions", { id: "r1", state: "confirmed" });
  await h.db.put(`${EMPRESAS.b}:${EMPRESAS.b}`, "company-notebook-pages", { id: "identidad-01", tenantId: EMPRESAS.b, version: 9, blocks: [{ id: "b", kind: "text", text: "ajeno" }], updatedAt: now });
  const c = await h.json<Record<string, any>>("a", "/api/observation/census");
  assert.equal(c.notebook.exercises.filled, 2);
  assert.equal(c.notebook.exercises.edited, 3);
  assert.deepEqual(c.notebook.areas.find((a: any) => a.area === "identidad"), { area: "identidad", filled: 2, of: 8, versions: 4, chars: 37 });
  assert.equal(c.notebook.methods.confirmed, 1);
  assert.equal(c.notebook.methods.withdrawn, 1);
  assert.doesNotMatch(JSON.stringify(c.notebook), /venture studio|Misión secreta|ajeno/, "nunca el texto del cuaderno");
  const md = await (await h.pedir("a", "/api/observation/census?format=md")).text();
  assert.match(md, /Ejercicios con contenido: 2 de 64/);
  assert.match(md, /identidad 2\/8/);
});

test("capacidades: contratos reales del registro con riesgo, efectos y ejecutores", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const c = await h.json<Record<string, any>>("a", "/api/observation/census");
  assert.ok(c.capabilities, "la app registra la fuente de capacidades");
  assert.ok(c.capabilities.total > 0);
  assert.ok(c.capabilities.executors > 0);
  assert.equal(typeof c.capabilities.byRisk, "object");
});

test("turno profundo: prompt, segmentos y contexto transversal del run, sin texto", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const A = EMPRESAS.a, at = new Date(Date.now() - 30_000).toISOString();
  await h.db.rawQuery(`INSERT INTO cognition_v2_events(tenant,sequence,event_id,event) VALUES($1,1,'turnP',$2::jsonb),($1,2,'pr1',$3::jsonb)`, [A,
    JSON.stringify({ id: "turnP", tenantId: A, owner: "u", type: "cognition.v2.turn.admitted", schemaVersion: "1.0", emittedAt: at, source: { kind: "system", id: "t" }, payload: {}, correlationId: "turnP" }),
    JSON.stringify({ id: "pr1", tenantId: A, owner: "u", type: "cognition.v2.prompt.rendered", schemaVersion: "1.0", emittedAt: at, source: { kind: "system", id: "prompt-v2" }, payload: { promptId: "p1" }, correlationId: "runP" })]);
  await h.db.rawQuery(`INSERT INTO cognition_v2_chat_runs(tenant,id,actor,state,input_event_id,persona_id,response) VALUES($1,'runP','u','completed','turnP','laia','respuesta privada')`, [A]);
  const envelope = { runKey: "runP", text: "PROMPT SECRETO", messages: [{ role: "user", content: "hola" }], tokens: 900, messageTokens: 40,
    segments: [{ id: "card-1", revision: 3, sourceEventId: "e", tokens: 120 }],
    turnContext: { location: { surfaceId: "company", workspaceId: "company-v2", exerciseId: "procesos-04" },
      method: { methodId: "metodo-ventas", purpose: "chat", revision: 2, documentId: "procesos-04", sourceRevision: 5, fragmentId: "b1", sourceDigest: "a".repeat(64) },
      sources: [{ kind: "company-notebook", documentId: "identidad-01", revision: "3", fragmentId: "b1", digest: "b".repeat(64) }], omitted: ["source_budget"] } };
  await h.db.rawQuery(`INSERT INTO cognition_v2_prompts(tenant,id,actor,lane,snapshot_id,digest,data,created_at,expires_at) VALUES($1,'p1','u','fast','snap','d',$2::jsonb,now(),now()+interval '1 day')`,
    [A, JSON.stringify({ ...envelope, snapshotId: "snap", digest: "c".repeat(64) })]);
  const tr = await h.json<Record<string, any>>("a", "/api/observation/turns/turnP");
  assert.equal(tr.fast.responseChars, 17);
  assert.equal(tr.prompts.length, 1);
  const p = tr.prompts[0];
  assert.deepEqual([p.lane, p.tokens, p.messageTokens, p.messages], ["fast", 900, 40, 1]);
  assert.deepEqual(p.segments, [{ id: "card-1", revision: 3, tokens: 120 }]);
  assert.equal(p.turnContext.location.exerciseId, "procesos-04");
  assert.equal(p.turnContext.method.revision, 2);
  assert.deepEqual(p.turnContext.sources, [{ kind: "company-notebook", documentId: "identidad-01", revision: "3", fragmentId: "b1" }]);
  assert.deepEqual(p.turnContext.omitted, ["source_budget"]);
  assert.ok(tr.timeline.some((e: any) => e.type === "cognition.v2.prompt.rendered"), "el evento del prompt (correlacionado por run) entra en la traza");
  assert.doesNotMatch(JSON.stringify(tr), /PROMPT SECRETO|respuesta privada|"hola"/);
});
