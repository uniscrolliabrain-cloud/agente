// CAPACIDADES_SOPS_V1 (A01, C1): recorrido de admisión, ejecución y
// disparadores sobre app real + PGlite. No se toca ningún proveedor externo.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { arrancar, EMPRESAS, type Arnes } from "./harness.ts";
import { SOPTriggerEvaluator } from "../../apps/server/src/engine/sop-triggers.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

let h: Arnes;
let owner: string;
before(async () => {
  h = await arrancar();
  const company = await h.json<{ members: { userId: string; role: string }[] }>("a", "/api/company");
  const actor = company.members.find(x => x.role === "owner");
  assert.ok(actor);
  owner = actor.userId;
});
after(async () => { if (h) await h.cerrar(); });

const inA = <T>(fn: () => T) => runInTenantScope({ tenantId: EMPRESAS.a, actorId: owner }, fn);
const key = (empresa: "a" | "b") => `${EMPRESAS[empresa]}:${owner}`;
const create = (id: string, trigger: SOP["trigger"]) => h.json<SOP>("a", "/api/sops", {
  method: "POST",
  body: {
    id, name: id, active: true, trigger,
    allowedTools: ["save_artifact"],
    steps: [{ id: "guardar", title: "Guardar evidencia", tool: "save_artifact",
      params: { title: "Evidencia C1", summary: "Ejecución local", data: { marker: "c1-sop" } } }],
  },
});
const tasksFor = async (empresa: "a" | "b", sopId: string) =>
  (await h.db.list<AgentTask>(key(empresa), "tasks")).filter(x => x.input.sopId === sopId);

test("sop.ejecutar.api + runtime: admisión idempotente, worker, evidencia y artefacto persistido", async () => {
  const sop = await create("c1-api", { type: "api", value: "" });
  const body = { input: { marker: "uno" }, idempotencyKey: "c1-api-intent" };
  const path = `/api/sops/${sop.id}/run`;
  assert.equal((await h.pedir("b", path, { method: "POST", body })).status, 404);
  assert.equal((await h.pedir("a", path, { method: "POST", body: { input: "invalid" } })).status, 422);
  assert.equal((await tasksFor("a", sop.id)).length, 0);
  const task = await h.json<AgentTask>("a", path, { method: "POST", body });
  assert.equal(task.tenantId, EMPRESAS.a);
  const replay = await h.json<AgentTask>("a", path, { method: "POST", body });
  assert.equal(replay.id, task.id);
  assert.equal((await h.pedir("a", path, {
    method: "POST", body: { ...body, input: { marker: "distinto" } },
  })).status, 409);
  assert.equal((await tasksFor("a", sop.id)).length, 1);
  let current = await inA(() => h.server.agent.getTask(owner, task.id));
  for (let i = 0; i < 8 && !["succeeded", "failed", "cancelled"].includes(current.status); i++) {
    await h.server.agent.worker.tick();
    current = await inA(() => h.server.agent.getTask(owner, task.id));
  }
  assert.equal(current.status, "succeeded", current.error ?? "");
  assert.equal((current.state.sopOutcome as { kind?: string })?.kind, "completed");
  assert.ok(current.evidence.some(x => x.id === `sop:${sop.id}:${task.id}`));
  const detail = await h.json<{ task: AgentTask; artifacts: { taskId: string; title: string; data: { marker: string } }[] }>("a", `/api/agent/tasks/${task.id}`);
  assert.equal(detail.task.id, task.id);
  assert.equal(detail.artifacts.length, 1);
  assert.equal(detail.artifacts[0].taskId, task.id);
  assert.equal(detail.artifacts[0].title, "Evidencia C1");
  assert.equal(detail.artifacts[0].data.marker, "c1-sop");
  assert.equal((await h.pedir("b", `/api/agent/tasks/${task.id}`)).status, 404);
  await h.server.agent.worker.tick();
  assert.equal((await h.db.list<{ taskId: string }>(key("a"), "agent-artifacts")).filter(x => x.taskId === task.id).length, 1);
  assert.equal((await tasksFor("b", sop.id)).length, 0);
});

test("sop.disparar.cron: admisión real y deduplicación del mismo minuto", async (t) => {
  const sop = await create("c1-cron", { type: "cron", value: "every:1m" });
  // Congelar únicamente Date; no los timers del worker ni del store.
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() });
  const evaluator = new SOPTriggerEvaluator(h.server.agent);
  assert.equal(await inA(() => evaluator.evaluate(owner, sop, { sweep: false })), 1);
  assert.equal(await inA(() => evaluator.evaluate(owner, sop, { sweep: false })), 0);
  const tasks = await tasksFor("a", sop.id);
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].tenantId, EMPRESAS.a);
  assert.equal((tasks[0].input.trigger as { type: string }).type, "cron");
  const state = await h.db.get<{ lastFiredAt: string }>(key("a"), "sop-trigger-state", sop.id);
  assert.equal(state?.lastFiredAt, new Date().toISOString().slice(0, 16));
  assert.equal((await tasksFor("b", sop.id)).length, 0);
});

test("sop.disparar.email: correo local, procedencia de cuerpo y deduplicación persistida", async () => {
  const sop = await create("c1-email", { type: "email_body_match", value: "C1_MATCH_BODY_726" });
  // Conexión sample, nunca Google real. Filas locales en el store existente.
  await h.json("a", "/api/google/connect", { method: "POST", body: { capability: "read" } });
  const mail = { id: "c1-mail-match", threadId: "c1-mail-thread", sender: "Fixture", from: "fixture@example.com",
    to: ["alex@example.com"], subject: "Asunto neutral", body: "C1_MATCH_BODY_726", date: new Date().toISOString(),
    unread: true, label: "Inbox", attachments: [] };
  await h.db.put(key("a"), "mail", mail);
  await h.db.put(key("a"), "mail", { ...mail, id: "c1-mail-no-match", subject: "C1_MATCH_BODY_726", body: "No coincide el cuerpo" });
  const evaluator = new SOPTriggerEvaluator(h.server.agent);
  assert.equal(await inA(() => evaluator.evaluate(owner, sop, { sweep: false })), 1);
  assert.equal(await inA(() => evaluator.evaluate(owner, sop, { sweep: false })), 0);
  const tasks = await tasksFor("a", sop.id);
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].input.messageId, mail.id);
  assert.equal(tasks[0].input.threadId, mail.threadId);
  assert.equal((tasks[0].input.trigger as { type: string }).type, "email_body_match");
  const state = await h.db.get<{ seenMessageIds: string[] }>(key("a"), "sop-trigger-state", sop.id);
  assert.ok(state?.seenMessageIds.includes(mail.id));
  assert.ok(state?.seenMessageIds.includes("c1-mail-no-match"));
  assert.equal((await tasksFor("b", sop.id)).length, 0);
});
