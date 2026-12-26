// WORKER_REAL_V1 - el worker corre en otro proceso. Lo que ve LAIA sale de su latido.
import assert from "node:assert/strict";
import { test } from "node:test";
import { AgentService, isBulkMail } from "../apps/server/src/engine/service.ts";

const servicio = (latido: string | null) => Object.assign(Object.create(AgentService.prototype), { systemContextCache: new Map(), worker: { running: false, lastTickAt: null },
  workspace: { connected: async () => true }, db: { list: async () => [], get: async (_o: string, kind: string) => kind === "worker-status" && latido ? { lastTickAt: latido } : null } }) as AgentService;

test("con latido reciente está vivo aunque corra en otro proceso; sin él o con uno viejo, no", async () => {
  assert.equal((await servicio(new Date().toISOString()).systemContext("ana")).health.worker, true);
  assert.equal((await servicio(new Date(Date.now() - 60_000).toISOString()).systemContext("ana")).health.worker, false);
  assert.equal((await servicio(null).systemContext("ana")).health.worker, false);
});

test("un boletín no es una persona que quiera quedar", () => {
  assert.ok(isBulkMail("Diario de IA", "OpenAI reveals its model. We are available. Unsubscribe here"));
  assert.ok(isBulkMail("no-reply@tienda.test", "Tu pedido"));
  assert.ok(isBulkMail("Tienda", "Si no quieres más correos, puedes darte de baja"));
  assert.ok(!isBulkMail("Marta Ríos", "¿Quedamos el jueves para un café?"));
});
