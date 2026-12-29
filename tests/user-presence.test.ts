// USER_PRESENCE_V1 - sin nadie delante no se gasta: tareas y notas esperan y siguen al volver.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { currentTenantScope } from "../apps/server/src/tenant-scope.ts";
import { TaskWorker } from "../apps/server/src/engine/worker.ts";
import { UserPresence, asksForWork, pauseAfterMs } from "../apps/server/src/engine/user-presence.ts";
import { runCognitionWorkers, cognitionWorkerReady } from "../apps/server/src/engine/cognition/v2/workers.ts";
import { installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import type { CognitionV2Runtime } from "../apps/server/src/engine/cognition/v2/runtime.ts";
import type { AgentTask } from "../packages/domain/src/agent.ts";

const MIN = 60_000;
const wait = async (check: () => boolean | Promise<boolean>) => {
  for (let i = 0; i < 160; i++) { if (await check()) return; await new Promise((r) => setTimeout(r, 50)); }
  assert.fail("no llegó a pasar");
};

test("cuenta pedir trabajo; abrir la app, leer o tener una pestaña no", () => {
  for (const [method, path] of [["POST", "/api/copilotkit/run"], ["POST", "/api/copilotkit/agent/default/run"], ["POST", "/api/agent/tasks"],
    ["POST", "/api/agent/tasks/t1/input"], ["POST", "/api/actions/a1/decide"], ["POST", "/api/files"], ["PATCH", "/api/agenda/x"]] as const)
    assert.equal(asksForWork(method, path), true, path);
  for (const [method, path] of [["GET", "/api/agent/tasks"], ["POST", "/api/copilotkit/agent/default/connect"], ["GET", "/api/copilotkit/info"], ["POST", "/api/projects/p/presence"],
    ["POST", "/api/agent/ideas/refresh"], ["POST", "/api/agent/notifications/n/read"], ["POST", "/api/transversal/messages/m/read"], ["POST", "/api/copilotkit/agent/default/stop/x"]] as const)
    assert.equal(asksForWork(method, path), false, path);
});

test("la ventana se abre al escribir, caduca y se comparte entre procesos y por empresa", async () => {
  const db = await createStore();
  try {
    let now = Date.parse("2026-12-23T10:00:00Z");
    const api = new UserPresence(db, 10 * MIN, () => now), worker = new UserPresence(db, 10 * MIN, () => now);
    assert.equal(await worker.active("a"), false, "nadie ha escrito nunca");
    now += 2000; await api.mark("a");
    assert.deepEqual([await worker.active("a"), await worker.active("b")], [true, false]);
    now += 10 * MIN - 1; assert.equal(await worker.active("a"), true);
    now += 1; assert.equal(await worker.active("a"), false);
    await api.mark("a"); now += 1000; assert.equal(await worker.active("a"), true, "sigue al volver");
    assert.equal(await new UserPresence(db, null).active("b"), true, "sin configurar no cambia nada");
    const broken = { get: async () => { throw Error("sin base"); }, put: async () => { throw Error("sin base"); } } as never;
    assert.equal(await new UserPresence(broken, MIN).active("a"), false, "si no se sabe, no se gasta");
    assert.deepEqual([pauseAfterMs(""), pauseAfterMs("10")], [null, 10 * MIN]);
    assert.throws(() => pauseAfterMs("diez"));
  } finally { await db.close(); }
});

test("una tarea a medias vuelve a la cola sin gastar intentos y termina cuando vuelve la persona", async () => {
  const db = await createStore();
  try {
    let now = Date.now();
    const presence = new UserPresence(db, 10 * MIN, () => now);
    const at = new Date().toISOString();
    await db.put("a:ana", "tasks", { id: "t", tenantId: "a", assignedBy: "ana", title: "larga", prompt: "x", kind: "agent", status: "queued", plan: [], evidence: [],
      input: {}, state: {}, createdAt: at, updatedAt: at, attempts: 0, leaseId: null, leaseUntil: null, artifactIds: [] } as unknown as AgentTask);
    const scoped = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "a");
    let steps = 0;
    const worker = new TaskWorker(scoped, async (_owner, _task, context) => {
      steps++; await context.guardEffect!();
      if (steps === 1) { now += 11 * MIN; await context.guardEffect!(); steps = 99; }
      return { status: "succeeded" };
    }, { tenantActive: (tenant) => presence.active(tenant) });
    const task = () => db.get<AgentTask>("a:ana", "tasks", "t");
    await worker.tick(); assert.deepEqual([steps, (await task())!.status], [0, "queued"], "sin nadie no empieza");
    now += 2000; await presence.mark("a");
    await worker.tick();
    const paused = (await task())!;
    assert.deepEqual([steps, paused.status, paused.state.workerRecoveryFailures ?? 0], [1, "queued", 0], "se corta antes del paso siguiente");
    await worker.tick(); assert.equal(steps, 1);
    await presence.mark("a"); now += 1000; await worker.tick();
    assert.deepEqual([steps, (await task())!.status], [2, "succeeded"]);
  } finally { await db.close(); }
});

test("sin nada pendiente Slow y los recados esperan; lo que solo calcula sigue y el worker se ve sano", async () => {
  const db = await createStore();
  const stop = new AbortController();
  let running: Promise<void> | undefined;
  try {
    await installCognitionV2(db);
    const calls = { slow: 0, errands: 0, projection: 0 };
    const presence = new UserPresence(db, 10 * MIN);
    const runtime = { db, tenants: new Set(["a"]), userPresence: presence, projector: { tick: async () => { calls.projection++; } }, receiptMemories: { tick: async () => 0 },
      observeCompletedTurn: async () => false, slow: { tick: async () => { calls.slow++; return false; } }, transversal: { tick: async () => { calls.errands++; return 0; } },
      deliveryRecovery: { tick: async () => 0 }, kernelReceipts: { tick: async () => 0 } } as unknown as CognitionV2Runtime;
    running = runCognitionWorkers(runtime, stop.signal);
    await wait(async () => calls.projection >= 3 && await cognitionWorkerReady(db, new Set(["a"])));
    assert.deepEqual([calls.slow, calls.errands], [0, 0]);
    await presence.mark("a");
    await wait(() => calls.slow > 0 && calls.errands > 0);
  } finally { stop.abort(); await running; await db.close(); }
});

test("sin nadie delante Slow acaba lo pendiente y los agentes siguen dormidos", async () => {
  const db = await createStore();
  const stop = new AbortController();
  let running: Promise<void> | undefined;
  try {
    await installCognitionV2(db);
    const calls = { observed: 0, slow: 0, errands: 0, summaries: 0 };
    let pending = true, capped = true, asked = 0;
    const runtime = { db, tenants: new Set(["a"]), userPresence: new UserPresence(db, 10 * MIN), projector: { tick: async () => 0 }, receiptMemories: { tick: async () => 0 },
      aloneBudget: async () => pending, overDailyCap: async () => { asked++; return capped; }, observeCompletedTurn: async () => { calls.observed++; return false; },
      slow: { tick: async () => { calls.slow++; pending = false; return false; } }, transversal: { tick: async () => { calls.errands++; return 0; } }, summaries: { tick: async () => { calls.summaries++; return false; } },
      deliveryRecovery: { tick: async () => 0 }, kernelReceipts: { tick: async () => 0 } } as unknown as CognitionV2Runtime;
    running = runCognitionWorkers(runtime, stop.signal);
    await wait(() => asked >= 2);
    assert.equal(calls.slow, 0, "el tope de gasto del día manda también sin nadie");
    capped = false;
    await wait(() => calls.slow > 0);
    await new Promise((r) => setTimeout(r, 1200));
    assert.deepEqual(calls, { observed: 1, slow: 1, errands: 0, summaries: 0 });
  } finally { stop.abort(); await running; await db.close(); }
});

test("por HTTP: de fábrica un encargo despierta a la empresa y una lectura no", { timeout: 60000 }, async (t) => {
  const old = process.env.AGENT_PAUSE_AFTER_MINUTES;
  delete process.env.AGENT_PAUSE_AFTER_MINUTES;
  const { arrancar, EMPRESAS } = await import("./capacidades/harness.ts");
  const h = await arrancar({});
  t.after(async () => { await h.cerrar(); if (old === undefined) delete process.env.AGENT_PAUSE_AFTER_MINUTES; else process.env.AGENT_PAUSE_AFTER_MINUTES = old; });
  const presence = new UserPresence(h.db as never, 10 * MIN);
  const headers = { "X-Tenant-Id": EMPRESAS.a };
  assert.equal((await h.pedir("a", "/api/agent/tasks", { headers } as never)).status, 200);
  assert.equal(await presence.active(EMPRESAS.a), false);
  await h.pedir("a", "/api/agent/tasks", { method: "POST", headers, body: { title: "x", prompt: "x" } } as never);
  await new Promise((r) => setTimeout(r, 1100));
  assert.deepEqual([await presence.active(EMPRESAS.a), await presence.active(EMPRESAS.b)], [true, false]);
});
