// KERNEL_HEALTH_AUDIT_CHAIN_TEST_V2 - una cadena de auditoria rota degrada el
// kernel y lo deja sin writeReady. Campaign core-20, aspecto 01, PS-07.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createStore, type Store } from "../../apps/server/src/db.ts";
import {
  DefaultTenantResolver,
  EnvTenantConfigResolver,
  Kernel,
  kernelContextSchema,
  StoreAuditStore,
  StoreTurnStore,
} from "../../apps/server/src/kernel/index.ts";
import { checkKernelHealth } from "../../apps/server/src/kernel/lifecycle.ts";

let db: Store;
let directory: string;
let kernel: Kernel;
before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-kernel-health-"));
  db = await createStore({ dataDir: join(directory, "db") });
  const storePort = {
    put: async (tenantId: string, kind: string, _id: string, data: unknown) => {
      await db.put(tenantId, kind, data as { id: string });
    },
    get: async (tenantId: string, kind: string, id: string) => db.get(tenantId, kind, id),
    list: async (tenantId: string, kind: string, limit: number) =>
      (await db.listPaged<unknown>(tenantId, kind, { limit })).map((row) => ({
        id: (row.data as { id: string }).id,
        data: row.data,
      })),
    transaction: async <T>(fn: (tx: never) => Promise<T>): Promise<T> => db.transaction(() => fn(storePort as never)),
  };
  kernel = new Kernel({
    store: new StoreTurnStore(storePort),
    tenants: new DefaultTenantResolver(),
    audit: new StoreAuditStore(db),
    config: new EnvTenantConfigResolver(),
    transaction: (fn) => db.transaction(() => fn()),
  });
});
after(async () => {
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

const ctx = (tenantId: string) =>
  kernelContextSchema.parse({ tenantId, owner: "health-owner", actorId: "health-owner", role: "user", requestId: "r" });

test("healthy tenants keep the kernel healthy and write ready", async () => {
  await kernel.openTurn(ctx("empresa-a"), "chat.message");
  const report = await checkKernelHealth(kernel, { auditTenants: ["empresa-a", "empresa-vacia"] });
  assert.equal(report.health, "healthy");
  assert.equal(report.writeReady, true);
  assert.deepEqual(report.checks.auditChainTenants, ["empresa-a", "empresa-vacia"]);
});

test("a tampered audit entry degrades the kernel and names the tenant", async () => {
  await kernel.openTurn(ctx("empresa-b"), "chat.message");
  const [entry] = await kernel.deps.audit.list("empresa-b", 10);
  assert.ok(entry);
  await db.put("empresa-b", "audit-entries", { ...entry, payload: { tampered: true } } as never);
  const report = await checkKernelHealth(kernel, { auditTenants: ["empresa-a", "empresa-b"] });
  assert.equal(report.health, "degraded");
  assert.equal(report.writeReady, false);
  assert.deepEqual(report.checks.auditChainInvalidTenants, ["empresa-b"]);
});

test("without tenants to verify the report says so instead of claiming a checked chain", async () => {
  const report = await checkKernelHealth(kernel);
  assert.deepEqual(report.checks.auditChainTenants, []);
  assert.ok(report.notes.some((note) => note.includes("ningun tenant")));
});
