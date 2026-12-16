// OBSERVATION_SOP_INSPECTOR_V1 / OBSERVATION_SESSIONS_V1: el director ve sus SOPs (con ensayo
// que no ejecuta nada) y cada turno del periodo con lo que provoco; solo de su empresa.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { installCognitionV2 } from "../../apps/server/src/engine/cognition/v2/storage.ts";

const sop = (id: string, extra: Record<string, unknown> = {}) => ({ id, name: `SOP ${id}`, category: "Ventas", description: "d",
  trigger: { type: "cron", value: "every:60m" }, allowedTools: ["read_workspace", "llm_generate", "prepare_email", "ask_user"],
  steps: [
    { id: "s1", title: "Leer leads", tool: "read_workspace", prompt: "", params: {} },
    { id: "s2", title: "Redactar", tool: "llm_generate", prompt: "redacta", params: {} },
    { id: "s3", title: "Confirmar", tool: "ask_user", prompt: "¿envío?", params: {} },
    { id: "s4", title: "Preparar correo", tool: "prepare_email", prompt: "", params: {}, when: "si el lead respondió" },
  ], active: true, version: 2, ...extra });

test("inspector de SOPs: pasos, efectos, ensayo, ejecuciones y decisiones del kernel", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const A = EMPRESAS.a, B = EMPRESAS.b, now = new Date().toISOString();
  await h.db.put(`${A}:${h.ownerId}`, "sops", sop("seguimiento"));
  await h.db.put(`${A}:${h.ownerId}`, "sops", sop("roto", { allowedTools: ["read_workspace"] }));
  await h.db.put(`${B}:x`, "sops", sop("ajeno"));
  await h.db.put(`${A}:${h.ownerId}`, "tasks", { id: "t1", tenantId: A, kind: "sop", status: "succeeded", input: { sopId: "seguimiento" }, updatedAt: now });
  await h.db.put(`${A}:kernel`, "operation-decisions", { id: "d1", tenantId: A, owner: h.ownerId, status: "denied", target: { kind: "sop", id: "seguimiento" } });

  const { sops } = await h.json<{ sops: any[] }>("a", "/api/observation/sops");
  assert.deepEqual(sops.map((s) => s.id).sort(), ["roto", "seguimiento"], "solo los SOPs de la empresa activa");
  const s = sops.find((x) => x.id === "seguimiento");
  assert.deepEqual(s.steps.map((x: any) => x.kind), ["lectura", "cognitivo", "humano", "efecto"]);
  assert.deepEqual(s.effects, ["4. prepara un correo (envío con aprobación)"]);
  assert.equal(s.humanSteps, 1);
  assert.deepEqual(s.executions, { succeeded: 1 });
  assert.deepEqual(s.kernel, { denied: 1 });
  assert.equal(s.valid, true);
  assert.match(s.rehearsal.join("\n"), /Paso 4 · Preparar correo: .*solo si «si el lead respondió».*EFECTO/);
  const roto = sops.find((x) => x.id === "roto");
  assert.equal(roto.valid, false);
  assert.deepEqual(roto.undeclaredTools, ["llm_generate", "ask_user", "prepare_email"]);

  const md = await (await h.pedir("a", "/api/observation/sops/seguimiento?format=md")).text();
  assert.match(md, /Ensayo \(lectura del SOP, no se ejecuta nada\)/);
  assert.equal((await h.pedir("a", "/api/observation/sops/ajeno")).status, 404);
  const tasks = await h.db.rawQuery(`SELECT count(*)::int AS n FROM records WHERE kind='tasks'`);
  assert.equal((tasks[0] as { n: number }).n, 1, "inspeccionar no crea tareas");
});

test("taller: sesiones del periodo con su traza en el censo y en el informe del director", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  await installCognitionV2(h.db);
  const A = EMPRESAS.a, at = new Date(Date.now() - 60_000).toISOString();
  const ev = (seq: number, id: string, type: string, payload: Record<string, unknown>) => h.db.rawQuery(
    `INSERT INTO cognition_v2_events(tenant,sequence,event_id,event) VALUES($1,$2,$3,$4::jsonb)`,
    [A, seq, id, JSON.stringify({ id, tenantId: A, owner: "u", type, schemaVersion: "1.0", emittedAt: at, source: { kind: "system", id: "t" }, payload, correlationId: "turnA" })]);
  await ev(1, "turnA", "cognition.v2.turn.admitted", {});
  await ev(2, "s1", "cognition.v2.slow.status", { jobId: "j1", state: "queued" });
  await h.db.rawQuery(`INSERT INTO cognition_v2_chat_runs(tenant,id,actor,state,observation_pending,persona_id,input_event_id) VALUES($1,'r','u','completed',true,'juan','turnA')`, [A]);
  const c = await h.json<Record<string, any>>("a", "/api/observation/census");
  assert.equal(c.sessions.length, 1);
  assert.equal(c.sessions[0].persona, "juan");
  assert.deepEqual(c.sessions[0].stages, { fast: 1, slow: 1 });
  assert.equal(c.sessions[0].pendingSlowObservation, true);
  const run = await (await h.pedir("a", "/api/observation/reports/taller/runs", { method: "POST" })).json() as { markdown: string };
  assert.match(run.markdown, /## Sesiones de trabajo/);
  assert.match(run.markdown, /juan · completed .*pendiente de Slow/);
  assert.match(run.markdown, /## SOPs de la empresa/);
});

test("sin Cognition V2 instalada la observacion sigue funcionando y lo dice", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const c = await h.json<Record<string, any>>("a", "/api/observation/census");
  assert.equal(c.cognitionInstalled, false);
  assert.equal(c.circuit.fast.total, 0);
  assert.deepEqual(c.sessions, []);
  assert.match(await (await h.pedir("a", "/api/observation/census?format=md")).text(), /Cognition V2 no está instalada/);
  assert.equal((await h.pedir("a", "/api/observation/alerts")).status, 200);
  assert.deepEqual((await h.json<{ turns: unknown[] }>("a", "/api/observation/turns")).turns, []);
  assert.equal((await h.pedir("a", "/api/observation/reports/taller/runs", { method: "POST" })).status, 201);
});
