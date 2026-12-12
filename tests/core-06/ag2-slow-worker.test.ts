import { test } from "node:test";
import assert from "node:assert/strict";
import { runCognitionWorkers } from "../../apps/server/src/engine/cognition/v2/workers.ts";
import type { CognitionV2Runtime } from "../../apps/server/src/engine/cognition/v2/runtime.ts";
import { currentTenantScope } from "../../apps/server/src/tenant-scope.ts";

async function cycle(mode: "error" | "abort" | "idle") {
  const stop = new AbortController();
  const drained: string[] = [];
  const healthy: string[] = [];
  const idle = { tick: async () => false };
  const runtime = {
    tenants: new Set(["A", "B"]),
    projector: idle, deliveryRecovery: idle, kernelReceipts: idle, receiptMemories: idle,
    db: { async rawQuery(sql: string, args: string[]) {
      if (sql.startsWith("INSERT") && args[1].includes(":slow:")) healthy.push(args[0]);
      return [];
    } },
    async observeCompletedTurn(tenant: string) {
      if (mode === "abort") stop.abort();
      if (mode === "error" && tenant === "A") throw Error("fixture: journal unavailable");
      return false;
    },
    slow: { async tick(tenant: string) {
      drained.push(tenant + "/" + currentTenantScope()?.tenantId);
      return true;
    } },
  };
  // End after the first round of microtasks, before polling resumes.
  const timer = setImmediate(() => stop.abort());
  try { await runCognitionWorkers(runtime as unknown as CognitionV2Runtime, stop.signal); }
  finally { clearImmediate(timer); }
  return { drained: drained.sort(), healthy: healthy.sort() };
}

test("observation error preserves existing work and withholds the failing tenant heartbeat", async () => {
  assert.deepEqual(await cycle("error"), { drained: ["A/A", "B/B"], healthy: ["B"] });
});

test("shutdown during observation does not take another lease", async () => {
  assert.deepEqual(await cycle("abort"), { drained: [], healthy: [] });
});

test("restart with no new observations drains pending work in each tenant scope", async () => {
  assert.deepEqual(await cycle("idle"), { drained: ["A/A", "B/B"], healthy: ["A", "B"] });
});
