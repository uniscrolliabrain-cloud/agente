// Campaign core-20 aspect 03, PS-01 (R02, R05, R10, R11): presupuesto de
// intentos por causa de abort, lease configurado, heartbeat que no resucita un
// lease vencido y transición validada antes de persistir el resultado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { TaskWorker } from "../../apps/server/src/engine/worker.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

function task(id: string): AgentTask {
  const now = new Date().toISOString();
  return { id, tenantId: "default", title: id, prompt: id, kind: "agent", status: "queued", plan: [], evidence: [], input: {}, state: {},
    createdAt: now, updatedAt: now, attempts: 0, leaseId: null, leaseUntil: null, artifactIds: [] };
}
const withEnv = async (env: Record<string, string>, fn: () => Promise<void>) => {
  const old = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  Object.assign(process.env, env);
  try { await fn(); } finally { for (const [k, v] of Object.entries(old)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } }
};
const waitAbort = (signal: AbortSignal) => new Promise<never>((_, reject) => {
  if (signal.aborted) reject(new Error("aborted"));
  signal.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
});

test("R05: WORKER_LEASE_MS sets the lease when no explicit option is given", async () => {
  await withEnv({ WORKER_LEASE_MS: "5000" }, async () => {
    const db = await createStore();
    try {
      await db.put("o", "tasks", task("lease"));
      let leaseUntil: string | null | undefined;
      const started = Date.now();
      await new TaskWorker(db, async () => {
        leaseUntil = (await db.get<AgentTask>("o", "tasks", "lease"))?.leaseUntil;
        return { status: "succeeded" };
      }).tick();
      const span = Date.parse(leaseUntil!) - started;
      assert.ok(span > 3000 && span < 7000, `lease span ${span} ms, expected ~5000`);
    } finally { await db.close(); }
  });
});

test("R02: an attempt that always times out stops at the attempt ceiling instead of requeueing forever", async () => {
  await withEnv({ TASK_TIMEOUT_MS: "40", TASK_MAX_ATTEMPTS: "2" }, async () => {
    const db = await createStore();
    try {
      await db.put("o", "tasks", task("slow"));
      const worker = new TaskWorker(db, async (_o, _t, ctx) => waitAbort(ctx.signal));
      for (let i = 0; i < 4; i++) await worker.tick();
      const final = await db.get<AgentTask>("o", "tasks", "slow");
      assert.equal(final?.status, "failed");
      assert.equal(final?.attempts, 2);
    } finally { await db.close(); }
  });
});

test("R02: an orderly shutdown requeues without consuming the budget", async () => {
  await withEnv({ TASK_MAX_ATTEMPTS: "1" }, async () => {
    const db = await createStore();
    try {
      await db.put("o", "tasks", task("drain"));
      let entered!: () => void;
      const inside = new Promise<void>((r) => { entered = r; });
      const worker = new TaskWorker(db, async (_o, _t, ctx) => { entered(); return waitAbort(ctx.signal); });
      const running = worker.tick();
      await inside;
      await worker.stop();
      await running;
      assert.equal((await db.get<AgentTask>("o", "tasks", "drain"))?.status, "queued");
    } finally { await db.close(); }
  });
});

test("R11: an illegal transition returned by a handler is rejected before it is persisted", async () => {
  const db = await createStore();
  try {
    await db.put("o", "tasks", task("illegal"));
    // Handlers never requeue themselves: running -> queued belongs to control operations.
    await new TaskWorker(db, async () => ({ status: "queued" as const, result: "should not persist" })).tick();
    const final = await db.get<AgentTask>("o", "tasks", "illegal");
    assert.notEqual(final?.status, "queued", "running -> queued is not an allowed handler result");
    assert.equal(final?.status, "failed");
    assert.match(String(final?.error), /transition/i);
  } finally { await db.close(); }
});

test("R10: the heartbeat does not renew a lease that has already expired", async () => {
  const db = await createStore();
  try {
    await db.put("o", "tasks", task("expired"));
    let clock = Date.now();
    let aborted = false;
    const worker = new TaskWorker(db, async (_o, _t, ctx) => {
      clock += 10_000; // the process stalls past its own lease
      await Promise.race([waitAbort(ctx.signal).catch(() => { aborted = true; }), new Promise((r) => setTimeout(r, 600))]);
      return { status: "succeeded" as const };
    }, { leaseMs: 300, now: () => clock });
    await worker.tick();
    assert.equal(aborted, true, "an expired lease must abort the attempt, not be renewed");
    assert.notEqual((await db.get<AgentTask>("o", "tasks", "expired"))?.status, "succeeded");
  } finally { await db.close(); }
});
