// HABLAR_Y_HACER_V1 - se lo pides a un agente, lo pone en marcha a su nombre, lo termina el runtime y otro día lo recuerda.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { cargarRecetas } from "../../scripts/cargar-recetas.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { arrancar, EMPRESAS } from "./harness.ts";

type Tool = { name: string; description: string; execute: (args: unknown) => Promise<Record<string, unknown>> };
test("Antonio hace el presupuesto que le pides, a su nombre y una sola vez; Carla dice quién lo lleva", { timeout: 120_000 }, async (t) => {
  const keep = { ...process.env }; t.after(() => { process.env = keep; });
  Object.assign(process.env, { COGNITION_V2_PERSONA_TENANTS: EMPRESAS.a, COGNITION_V2_TENANTS: "", TASK_WORKER_ENABLED: "false", OBSERVER_LLM_ENABLED: "false" });
  let again0 = ["?"];
  let act: ((tools: Map<string, Tool>, prompt: string) => Promise<void>) | undefined;
  const h = await arrancar({ preparar: (db: never, email: string) => publicar(EMPRESAS.a, email, db).then(() => cargarRecetas(db, EMPRESAS.a, email, { confirmo: true }, () => {})).then(async () => { again0 = await cargarRecetas(db, EMPRESAS.a, email, {}, () => {}); }), app: { cognitionProvider: {
    async stream(_input: unknown, prompt: string, _lane: string, _signal: unknown, emit: (e: object) => void, ...rest: unknown[]) {
      const tools = rest.flatMap((x) => (x as { tools?: Tool[] } | undefined)?.tools ?? (Array.isArray(x) ? x as Tool[] : []));
      await act?.(new Map(tools.map((x) => [x.name, x])), prompt);
      const messageId = randomUUID(); emit({ type: "TEXT_MESSAGE_START", messageId, role: "assistant" }); emit({ type: "TEXT_MESSAGE_CONTENT", messageId, delta: "ok" }); emit({ type: "TEXT_MESSAGE_END", messageId }); return "ok";
    } } } } as never);
  t.after(() => h.cerrar());
  const say = async (text: string, personaId: string) => { const r = await h.pedir("a", "/api/copilotkit/run", { method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS.a }, body: { threadId: randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: text }], tools: [], context: [], state: { personaId } } }); const body = await r.text(); if (process.env.VER) console.error(r.status, body.slice(0, 600)); };
  assert.deepEqual(again0, [], "cargarlas otra vez no cambia nada");
  const maker = Object.values(h.server.agent).find((x) => typeof (x as { generateWithModel?: unknown } | null)?.generateWithModel === "function") as { generateWithModel: unknown };
  maker.generateWithModel = async () => "Texto de prueba";
  const work = setInterval(() => void h.server.agent.worker.tick().catch(() => {}), 100); t.after(() => clearInterval(work));
  const datos = { lead: "Hotel Sol", lineas: [{ concepto: "Piloto", amount: 36000, currency: "EUR" }], descuento_pct: 0, moneda: "EUR" };
  let first: Record<string, unknown> = {}, again: Record<string, unknown> = {}, empty: Record<string, unknown> = {}, seen = "";
  act = async (tools) => {
    const own = tools.get("encargar_procedimiento"); if (!own) { seen = "SIN: " + [...tools.keys()].join(); return; } seen = own.description;
    empty = await own.execute({ procedimiento: "calcular-presupuesto", titulo: "Presupuesto", datos: {} });
    const ask = { procedimiento: "calcular-presupuesto", titulo: "Presupuesto Hotel Sol", datos };
    first = await own.execute(ask); again = await own.execute(ask);
  };
  await say("Antonio, haz el presupuesto del Hotel Sol", "agntia-antonio");
  assert.match(seen, /calcular-presupuesto/); assert.ok(Array.isArray(empty.falta), JSON.stringify(empty));
  assert.equal(first.estado, "hecho", JSON.stringify(first)); assert.match(String(first.que_salio), /360,00 €/); assert.deepEqual(again, first);
  const tasks = await runInTenantScope({ tenantId: EMPRESAS.a, actorId: h.ownerId }, () => h.server.agent.db.list<AgentTask>(h.ownerId, "tasks"));
  assert.equal(tasks.length, 1); assert.equal(tasks[0]!.assignedTo, "agntia-antonio");
  let hers: Record<string, unknown> = {};
  act = async (tools) => { hers = await tools.get("encargar_procedimiento")!.execute({ procedimiento: "calcular-presupuesto", titulo: "x", datos }); };
  await say("Carla, haz el presupuesto", "agntia-carla"); assert.match(String(hers.error), /Lo lleva Antonio/);
});
