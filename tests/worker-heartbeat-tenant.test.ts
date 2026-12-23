// WORKER_HEARTBEAT_SHARED_V1 - cada empresa ve el latido del worker, que corre en otro proceso y sin empresa.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TaskWorker } from "../apps/server/src/engine/worker.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";

test("el latido se lee desde cualquier empresa y lo demás sigue separado", { timeout: 60000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), "latido-")), store = await createStore({ dataDir: root });
  t.after(async () => { await store.close(); await rm(root, { recursive: true, force: true }); });
  const db = new TenantScopedStore(store, async () => currentTenantScope()?.tenantId ?? "default");
  const as = <T>(tenantId: string, fn: () => Promise<T>) => runInTenantScope({ tenantId, actorId: "u" }, fn);
  const beat = (id: string) => as(id, () => db.get<{ lastTickAt: string }>("system", "worker-status", "tasks"));
  assert.equal(await beat("uno"), null);
  const worker = new TaskWorker(db, async () => { throw Error("sin tareas"); }, { pollMs: 60_000 });
  worker.start();
  try { await worker.tick(); } finally { await worker.stop(); }
  for (const id of ["uno", "dos"]) assert.ok(Date.now() - Date.parse((await beat(id))!.lastTickAt) < 15_000);
  await as("uno", () => db.put("system", "maintenance", { id: "meta-loop-cursor", index: 3 }));
  assert.equal(await as("dos", () => db.get("system", "maintenance", "meta-loop-cursor")), null);
});
