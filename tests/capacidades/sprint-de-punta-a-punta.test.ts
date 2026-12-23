// SPRINT_RUNTIME_V1 - la app real, con la pausa puesta y sin nadie delante: a su hora el sprint se
// crea, lo hace el worker, queda en la ficha y no se repite. Solo el modelo es simulado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { arrancar, EMPRESAS } from "./harness.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { SPRINTS_KIND } from "../../apps/server/src/engine/agents/personas/professional-sprints.ts";
import { listSprintMemories } from "../../apps/server/src/engine/agents/personas/professional-memories.ts";
import { dayOf } from "../../apps/server/src/engine/agents/personas/sprint-runtime.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

test("un sprint se hace solo a su hora, sin nadie delante, una vez, y queda en la ficha", async (t) => {
  const old = { ...process.env }, realFetch = globalThis.fetch;
  Object.assign(process.env, { AGENT_PAUSE_AFTER_MINUTES: "10", SPRINTS_RUNTIME: "marcos", FAST_LLM_PROVIDER: "openrouter", FAST_LLM_API_KEY: "prueba", FAST_LLM_MODEL: "x/y" });
  const asked: string[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    if (!String(url).startsWith("https://openrouter.ai/")) return realFetch(url, init);
    asked.push(String(init?.body));
    const report = { resumen: "Sector elegido: clínicas dentales.", hallazgos: ["Hay una vía clara."], entregables: [{ nombre: "Mensaje", contenido: "Hola, te he enviado la propuesta." }], propuestas: ["Que Marcos contacte con tres clínicas."], falta: [] };
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(report) } }] }), { status: 200 });
  }) as typeof fetch;
  const h = await arrancar();
  t.after(async () => {
    globalThis.fetch = realFetch; await h.cerrar();
    for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old);
  });
  const agent = h.server.agent, now = new Date(); now.setHours(12, 0, 0, 0);
  const day = dayOf(now), scope = <T>(run: () => Promise<T>) => runInTenantScope({ tenantId: EMPRESAS.a, actorId: h.ownerId }, run);
  const sprint = (id: string, time: string) => ({ id, day: 1, time, minutes: 50, title: "Elegir sector", objective: "Elegir un sector.", sops: [], needs: [], produces: [], handoffs: [], missing: "" });
  await scope(() => agent.db.put(h.ownerId, SPRINTS_KIND, { id: "marcos", start: day, revision: "r", importedAt: now.toISOString(), sprints: [sprint("M-01-1", "08:00"), sprint("M-01-2", "18:00")] }));
  await scope(() => agent.db.put(h.ownerId, SPRINTS_KIND, { id: "pedro", start: day, revision: "r", importedAt: now.toISOString(), sprints: [sprint("P-01-1", "08:00")] }));

  assert.equal(await agent.evaluateSprints(now), 1);
  assert.equal(await agent.evaluateSprints(now), 0, "no se repite");
  let tasks: AgentTask[] = [];
  for (let i = 0; i < 40; i++) {
    await agent.worker.tick();
    tasks = await scope(() => agent.db.list<AgentTask>(h.ownerId, "tasks"));
    if (tasks.every((x) => ["succeeded", "failed"].includes(x.status))) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.deepEqual(tasks.map((x) => [x.status, x.error ?? null]), [["succeeded", null]]);
  assert.equal(asked.length, 2, "preparar y revisar");
  const [memory] = await scope(() => listSprintMemories(agent.db, h.ownerId, "marcos"));
  assert.deepEqual([memory?.sprintId, memory?.reviewed, memory?.origin], ["M-01-1", true, "sprint"]);
  const file = await h.json<{ reports: { today: boolean; items: { id: string; summary: string }[] } }>("a", "/api/profesionales/marcos");
  assert.match(file.reports.items[0]!.summary, /clínicas dentales/);
  const full = await h.json<{ entregables: { nombre: string }[] }>("a", `/api/profesionales/marcos/informes/${encodeURIComponent(file.reports.items[0]!.id)}`);
  assert.equal(full.entregables[0]!.nombre, "Mensaje");
  assert.equal((await h.pedir("b", `/api/profesionales/marcos/informes/${encodeURIComponent(file.reports.items[0]!.id)}`)).status, 404, "otra empresa no lo ve");
});
