// Campaign core-20 aspect 05, PS-06 (S33/S32): el disparador API valida su
// sobre (JSON invalido ya no arranca el SOP con entrada vacia) y el barrido de
// seguimiento corre una vez por owner y pasada, no una por SOP activo.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { sopRoutes } from "../../apps/server/src/skills/sop-routes.ts";
import { SOPTriggerEvaluator } from "../../apps/server/src/engine/sop-triggers.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { testConfig } from "../helpers/config.ts";

test("S33: /run rejects invalid JSON and malformed envelopes instead of running with {}", async () => {
  const created: unknown[] = [];
  const sop = { id: "api", name: "API", active: true, trigger: { type: "api", value: "" }, steps: [] };
  const store = { async get() { return sop; }, async list() { return []; }, async put() {}, async remove() {}, async insertIfAbsent() { return null; } };
  const agent = { createTask: async (_o: string, raw: unknown) => { created.push(raw); return { id: "t" }; } };
  const app = new Hono<{ Variables: { owner: string } }>();
  app.use("*", async (c, next) => { c.set("owner", "duena"); await next(); });
  app.onError((err, c) => c.json({ error: err.message }, ((err as { status?: number }).status ?? 500) as 400));
  app.route("/api/sops", sopRoutes(store as never, agent as never));
  const run = (body?: string) => app.request("/api/sops/api/run", { method: "POST", headers: { "content-type": "application/json" }, ...(body === undefined ? {} : { body }) });
  assert.equal((await run("{importe: 12")).status, 400);
  assert.equal((await run("[1,2]")).status, 422);
  assert.equal((await run(JSON.stringify({ input: "texto" }))).status, 422);
  assert.equal((await run(JSON.stringify({ idempotencyKey: 7 }))).status, 422);
  assert.equal(created.length, 0, "no task is created for a rejected envelope");
  assert.equal((await run()).status, 201, "empty body still runs with no input");
  assert.equal((await run(JSON.stringify({ input: { importe: 12 }, idempotencyKey: "k1" }))).status, 201);
  assert.deepEqual((created[1] as { input: { importe: number } }).input.importe, 12);
});

test("S32: the follow-up sweep runs once per owner per maintenance pass", async () => {
  const directory = await mkdtemp(join(tmpdir(), "agente-sweep-"));
  const db = await createStore({ dataDir: join(directory, "db") });
  const server = await createApp(db, testConfig({ dataDir: directory }));
  const original = SOPTriggerEvaluator.prototype.sweepFollowUps;
  let sweeps = 0;
  SOPTriggerEvaluator.prototype.sweepFollowUps = async function () { sweeps++; return 0; };
  try {
    const agent = server.agent as unknown as { db: { put(o: string, k: string, v: unknown): Promise<unknown> }; evaluateSopTriggers(): Promise<void> };
    await runInTenantScope({ tenantId: "empresa", actorId: "o" }, async () => {
      for (const id of ["a", "b", "c", "d"]) {
        const at = new Date().toISOString();
        await agent.db.put("o", "sops", { id, name: id, active: true, version: 1, trigger: { type: "manual", value: "" }, steps: [], allowedTools: [], createdAt: at, updatedAt: at });
      }
    });
    await agent.evaluateSopTriggers();
    assert.equal(sweeps, 1, `expected one sweep for one owner with 4 active SOPs, got ${sweeps}`);
  } finally {
    SOPTriggerEvaluator.prototype.sweepFollowUps = original;
    await server.agent.stop();
    await db.close();
    await rm(directory, { recursive: true, force: true });
  }
});
