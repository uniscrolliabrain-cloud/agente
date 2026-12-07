// KERNEL_SNAPSHOT_ROUNDTRIP_TEST_V2 - export -> import en un store vacio ->
// export identico; idempotencia, conflictos y alcance de tenant.
// Campaign core-20, aspecto 01, PS-04.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { createStore, type Store } from "../../apps/server/src/db.ts";
import {
  DefaultTenantResolver,
  EnvTenantConfigResolver,
  Kernel,
  kernelContextSchema,
  StoreAuditStore,
  StoreTurnStore,
  UserAuthor,
} from "../../apps/server/src/kernel/index.ts";
import {
  exportKernelSnapshot,
  importKernelSnapshot,
  SnapshotImportError,
} from "../../apps/server/src/kernel/snapshot.ts";

const cleanup: (() => Promise<void>)[] = [];
after(async () => {
  for (const fn of cleanup) await fn();
});

async function kernelOnFreshStore() {
  const directory = await mkdtemp(join(tmpdir(), "agente-snapshot-"));
  const db: Store = await createStore({ dataDir: join(directory, "db") });
  cleanup.push(async () => {
    await db.close();
    await rm(directory, { recursive: true, force: true });
  });
  const storePort = {
    lockKey: async (tenantId: string, key: string) => {
      await db.insertIfAbsent(tenantId, "kernel-operation-lock", { id: key });
      await db.rawQuery("SELECT id FROM records WHERE owner=$1 AND kind='kernel-operation-lock' AND id=$2 FOR UPDATE", [
        tenantId,
        key,
      ]);
    },
    put: async (tenantId: string, kind: string, _id: string, data: unknown) => {
      await db.put(tenantId, kind, data as { id: string });
    },
    get: async (tenantId: string, kind: string, id: string) => db.get(tenantId, kind, id),
    list: async (tenantId: string, kind: string, limit: number) => {
      const rows = await db.listPaged<unknown>(tenantId, kind, { limit });
      return rows.map((row) => ({ id: (row.data as { id: string }).id, data: row.data }));
    },
    transaction: async <T>(fn: (tx: never) => Promise<T>): Promise<T> => db.transaction(() => fn(storePort as never)),
  };
  return new Kernel({
    store: new StoreTurnStore(storePort),
    tenants: new DefaultTenantResolver(),
    audit: new StoreAuditStore(db),
    config: new EnvTenantConfigResolver(),
    transaction: (fn) => db.transaction(() => fn()),
  });
}

const ctx = (owner: string) =>
  kernelContextSchema.parse({ tenantId: "default", owner, actorId: owner, role: "user", requestId: `req-${owner}` });

async function seed(kernel: Kernel) {
  for (const owner of ["ana", "luis"]) {
    const closed = await kernel.openTurn(ctx(owner), "chat.message:closed");
    await new UserAuthor({ kernel }).write(ctx(owner), {
      turnId: closed.id,
      message: `hola ${owner}`,
      messageId: `${owner}-1`,
    });
    await kernel.closeTurn(ctx(owner), closed.id, "response", "user");
    const open = await kernel.openTurn(ctx(owner), "chat.message:open");
    await new UserAuthor({ kernel }).write(ctx(owner), {
      turnId: open.id,
      message: `sigue ${owner}`,
      messageId: `${owner}-2`,
    });
  }
}

test("export covers every owner of the tenant and is verifiable", async () => {
  const source = await kernelOnFreshStore();
  await seed(source);
  const snap = await exportKernelSnapshot(source, "default");
  assert.equal(snap.version, 2);
  assert.equal(snap.turns.length, 4);
  assert.equal(snap.thoughts.length, 4);
  assert.deepEqual(new Set(snap.turns.map((t) => t.owner)), new Set(["ana", "luis"]));
  assert.equal(snap.truncated, false);
  assert.match(snap.contentHash, /^[a-f0-9]{64}$/);
});

test("import restores open and closed turns and re-exports identically", async () => {
  const source = await kernelOnFreshStore();
  await seed(source);
  const snap = await exportKernelSnapshot(source, "default");
  const target = await kernelOnFreshStore();
  const result = await importKernelSnapshot(target, snap, "default");
  assert.deepEqual(result, { tenantId: "default", turnsWritten: 4, thoughtsWritten: 4, unchanged: 0 });
  const again = await exportKernelSnapshot(target, "default");
  assert.equal(again.contentHash, snap.contentHash);
  const repeat = await importKernelSnapshot(target, snap, "default");
  assert.deepEqual(repeat, { tenantId: "default", turnsWritten: 0, thoughtsWritten: 0, unchanged: 8 });
  // an imported open turn keeps accepting thoughts
  const openTurn = again.turns.find((t) => t.status === "open" && t.owner === "ana");
  assert.ok(openTurn);
  await new UserAuthor({ kernel: target }).write(ctx("ana"), {
    turnId: openTurn.id,
    message: "tras restaurar",
    messageId: "ana-3",
  });
  assert.equal((await target.thoughtsOf(ctx("ana"), openTurn.id)).length, 2);
});

test("import rejects tampering, foreign tenants, conflicts and legacy snapshots", async () => {
  const source = await kernelOnFreshStore();
  await seed(source);
  const snap = await exportKernelSnapshot(source, "default");
  const target = await kernelOnFreshStore();
  const code = async (input: unknown, tenant = "default") => {
    try {
      await importKernelSnapshot(target, input, tenant);
      return "ok";
    } catch (error) {
      return error instanceof SnapshotImportError ? error.code : String((error as Error).message);
    }
  };
  const tampered = structuredClone(snap);
  const [first] = tampered.thoughts;
  assert.ok(first);
  first.content = "alterado";
  assert.equal(await code(tampered), "SNAPSHOT_HASH_MISMATCH");
  assert.equal(await code(snap, "otra-empresa"), "SNAPSHOT_TENANT_MISMATCH");
  assert.equal(
    await code({ tenantId: "default", exportedAt: snap.exportedAt, turns: snap.turns, thoughts: snap.thoughts }),
    "SNAPSHOT_VERSION_UNSUPPORTED",
  );
  assert.equal(await code(snap), "ok");
  // same ids, different content: conflict, nothing overwritten
  const local = await exportKernelSnapshot(
    await kernelOnFreshStore().then(async (k) => {
      await seed(k);
      return k;
    }),
    "default",
  );
  const clash = structuredClone(snap);
  const [clashing] = clash.thoughts;
  const [localFirst] = local.thoughts;
  assert.ok(clashing && localFirst);
  clashing.content = `${localFirst.content} (otra version)`;
  clash.contentHash = (await import("../../apps/server/src/kernel/snapshot.ts")).snapshotContentHash(
    clash.tenantId,
    clash.turns,
    clash.thoughts,
  );
  assert.match(await code(clash), /Snapshot thought conflict/);
  assert.equal((await exportKernelSnapshot(target, "default")).contentHash, snap.contentHash);
});
