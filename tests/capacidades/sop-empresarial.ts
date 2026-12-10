import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import type { SystemEvent } from "../../apps/server/src/engine/events/types.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";
import { modelFixture } from "../helpers/model.ts";
import { arrancar, EMPRESAS, type Arnes } from "./harness.ts";

type CasoSop = {
  id: string;
  input: Record<string, unknown>;
  texto: string;
  artefacto: { title: string; data: Record<string, string> };
  contexto: string;
  contextoAjeno: string;
  prepararDatos: (h: Arnes) => Promise<void>;
};

// A01 MT05: la definición original entra por HTTP y el worker real la ejecuta.
// Únicamente la respuesta del proveedor de texto pertenece al fixture.
export async function verificarSopEmpresarial(t: TestContext, sops: SOP[], caso: CasoSop) {
  const sop = sops.find(({ id }) => id === caso.id);
  assert.ok(sop, `SOP exportado: ${caso.id}`);
  const modelo = await modelFixture(t, () => ({ chunks: [caso.texto] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  assert.equal(h.server.agent.capabilityMode, "legacy");
  await caso.prepararDatos(h);

  const saved = await h.json<SOP>("a", "/api/sops", { method: "POST", body: sop });
  assert.deepEqual(saved.steps, sop.steps);
  assert.deepEqual(saved.allowedTools, sop.allowedTools);
  assert.deepEqual(saved.trigger, sop.trigger);
  assert.equal(saved.assignedTo, sop.assignedTo);

  const endpoint = `/api/sops/${sop.id}/run`;
  const path = sop.trigger.type === "api" ? endpoint : `${endpoint}?force=1`;
  const body = { input: caso.input, idempotencyKey: `mt05:${sop.id}` };
  const run = { method: "POST", body };
  assert.equal((await h.pedir("b", path, run)).status, 404);
  assert.equal((await h.pedir("a", path, { method: "POST", body: { input: [] } })).status, 422);
  if (sop.trigger.type !== "api") {
    assert.equal((await h.pedir("a", endpoint, run)).status, 409);
  }
  const propietario = `${EMPRESAS.a}:${h.ownerId}`;
  assert.deepEqual(await h.db.list(propietario, "tasks"), []);

  const task = await h.json<AgentTask>("a", path, run);
  assert.equal(task.tenantId, EMPRESAS.a);
  assert.deepEqual(task.input.trigger, { type: sop.trigger.type, forced: sop.trigger.type !== "api" });
  assert.equal((await h.json<AgentTask>("a", path, run)).id, task.id);

  await h.server.agent.worker.tick();
  const detalle = `/api/agent/tasks/${task.id}`;
  const result = await h.json<{
    task: AgentTask;
    artifacts: { taskId: string; title: string; data: Record<string, unknown> }[];
  }>("a", detalle);
  assert.equal(result.task.status, "succeeded", result.task.error ?? undefined);
  assert.deepEqual(result.task.state.sopOutcome, {
    kind: "completed", executed: sop.steps.length, skipped: 0, skippedStepIds: [],
  });
  assert.ok(result.task.evidence.some(({ id }) => id === `sop:${sop.id}:${task.id}`));
  assert.deepEqual(result.artifacts.map(({ taskId, title, data }) => ({ taskId, title, data })), [
    { taskId: task.id, ...caso.artefacto },
  ]);
  assert.equal((await h.pedir("b", detalle)).status, 404);

  // El mismo intento después de completarse conserva la tarea y su único artefacto.
  assert.equal((await h.json<AgentTask>("a", path, run)).id, task.id);
  await h.server.agent.worker.tick();
  const tareas = await h.db.list<AgentTask>(propietario, "tasks");
  assert.deepEqual(tareas.map(({ id }) => id), [task.id]);
  const artefactos = await h.db.list<{ taskId: string }>(propietario, "agent-artifacts");
  assert.deepEqual(artefactos.map(({ taskId }) => taskId), [task.id]);
  const empresaAjena = `${EMPRESAS.b}:${h.ownerId}`;
  assert.deepEqual(await h.db.list(empresaAjena, "tasks"), []);
  assert.deepEqual(await h.db.list(empresaAjena, "agent-artifacts"), []);

  const eventos = await h.db.list<SystemEvent>(propietario, "system-events");
  const pasosCompletados = eventos.filter(({ type, source }) =>
    type === "sop.step_completed" && source.id === task.id);
  assert.deepEqual(
    pasosCompletados.sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0)).map(({ payload }) => payload.stepId),
    sop.steps.map(({ id }) => id),
  );
  assert.ok(pasosCompletados.every(({ tenantId }) => tenantId === EMPRESAS.a));
  const ajenos = await h.db.list<SystemEvent>(empresaAjena, "system-events");
  assert.ok(ajenos.every(({ source }) => source.id !== task.id));

  assert.equal(modelo.requests.length, 1);
  const llamada = modelo.requests[0];
  assert.equal(llamada.path, "/v1/responses");
  assert.ok(llamada.body.includes(caso.contexto), "el paso declarado recibe el contexto del SOP");
  assert.ok(!llamada.body.includes(caso.contextoAjeno), "el contexto de otra empresa queda aislado");
  const request = JSON.parse(llamada.body) as { tools?: { name: string }[] };
  const herramientasDeEstado = new Set(["AGUISendStateSnapshot", "AGUISendStateDelta"]);
  assert.ok((request.tools ?? []).every(({ name }) => herramientasDeEstado.has(name)));
}
