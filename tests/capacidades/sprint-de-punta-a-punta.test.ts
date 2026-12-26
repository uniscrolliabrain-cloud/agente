// Comprueba que los informes históricos siguen en la ficha y quedan aislados.
import assert from "node:assert/strict";
import { test } from "node:test";
import { arrancar, EMPRESAS } from "./harness.ts";
import { MEMORIES_KIND, type SprintMemory } from "../../apps/server/src/engine/agents/personas/professional-memories.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { SOPExecutor } from "../../apps/server/src/engine/sop-executor.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

test("un SOP antiguo de sprints se rechaza antes de preparar otros pasos", async () => {
  const reads: string[] = [];
  const sop = {
    id: "hacer-sprint", name: "Sprint antiguo", category: "ensayo",
    allowedTools: ["llm_generate", "sprint_model"],
    steps: [
      { id: "primero", title: "No debe ejecutarse", tool: "llm_generate" },
      { id: "sprint", title: "Modelo archivado", tool: "sprint_model" },
    ],
  };
  const executor = { service: { db: { get: async (_owner: string, kind: string) => {
    reads.push(kind);
    return sop;
  } } } } as unknown as SOPExecutor;
  const task = { state: {}, input: { sopId: sop.id } } as unknown as AgentTask;
  await assert.rejects(SOPExecutor.prototype.execute.call(executor, "owner", task, {} as never),
    { status: 410 });
  assert.deepEqual(reads, ["sops"]);
});


test("la ficha conserva los informes históricos y otra empresa no puede leerlos", async t => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const memory: SprintMemory = {
    id: "informe-historico", person: "marcos", sprintId: "M-01-1", origin: "sprint",
    day: "2026-12-23", at: "2026-12-23T12:00:00Z", title: "Ensayo",
    summary: "Sector de prueba elegido.", proposals: [], missing: [], artifactId: "artefacto",
    taskId: "tarea-anterior", reviewed: true, entregables: [{ nombre: "Nota", contenido: "Ejemplo sintético." }],
  };
  await runInTenantScope({ tenantId: EMPRESAS.a, actorId: h.ownerId },
    () => h.server.agent.db.put(h.ownerId, MEMORIES_KIND, memory));
  const path = "/api/profesionales/marcos";
  const file = await h.json<{ reports: { items: { id: string; summary: string }[] } }>("a", path);
  assert.equal(file.reports.items[0]?.summary, memory.summary);
  const reportPath = `${path}/informes/${encodeURIComponent(memory.id)}`;
  const report = await h.json<{ entregables: { nombre: string }[] }>("a", reportPath);
  assert.equal(report.entregables[0]?.nombre, "Nota");
  assert.equal((await h.pedir("b", reportPath)).status, 404);
});
