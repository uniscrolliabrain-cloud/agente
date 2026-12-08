// KERNEL_ATOMIC_EVIDENCE_TEST_V1 - una mutacion del kernel y su entrada de
// auditoria se confirman o se revierten juntas. Campaign core-20, 01 PS-03.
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
  UserAuthor,
} from "../../apps/server/src/kernel/index.ts";

let db: Store;
let directory: string;
let failAudit = false;
let opened = 0;

function kernelWith(transaction: boolean) {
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
  const audit = new StoreAuditStore(db);
  const flakyAudit = Object.assign(Object.create(Object.getPrototypeOf(audit)), audit, {
    append: async (input: Parameters<StoreAuditStore["append"]>[0]) => {
      if (failAudit) throw new Error("AUDIT_SINK_DOWN");
      return audit.append(input);
    },
  });
  return new Kernel({
    store: new StoreTurnStore(storePort),
    tenants: new DefaultTenantResolver(),
    audit: flakyAudit,
    config: new EnvTenantConfigResolver(),
    onTurnOpened: () => {
      opened += 1;
    },
    ...(transaction
      ? {
          transaction: <T>(fn: () => Promise<T>) => db.transaction(() => fn()),
          lock: (tenantId: string, key: string) => storePort.lockKey(tenantId, key),
        }
      : {}),
  });
}

const ctx = (owner: string) =>
  kernelContextSchema.parse({
    tenantId: "default",
    owner,
    actorId: owner,
    role: "user",
    requestId: `req-${owner}`,
  });

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-kernel-atomic-"));
  db = await createStore({ dataDir: join(directory, "db") });
});
after(async () => {
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

test("a failed audit append rolls back the turn it was recording", async () => {
  const kernel = kernelWith(true);
  failAudit = true;
  opened = 0;
  await assert.rejects(kernel.openTurn(ctx("atomic-a"), "chat.message"), /AUDIT_SINK_DOWN/);
  failAudit = false;
  assert.deepEqual(await kernel.listTurns(ctx("atomic-a")), []);
  assert.equal(opened, 0, "a rolled back turn must not be announced");
});

test("a failed audit append rolls back the thought and keeps the turn unchanged", async () => {
  const kernel = kernelWith(true);
  failAudit = false;
  const turn = await kernel.openTurn(ctx("atomic-b"), "chat.message");
  failAudit = true;
  await assert.rejects(
    new UserAuthor({ kernel }).write(ctx("atomic-b"), { turnId: turn.id, message: "hola", messageId: "m1" }),
    /AUDIT_SINK_DOWN/,
  );
  failAudit = false;
  assert.deepEqual(await kernel.thoughtsOf(ctx("atomic-b"), turn.id), []);
});

test("each committed mutation leaves exactly one audit entry and a valid chain", async () => {
  const kernel = kernelWith(true);
  failAudit = false;
  const turn = await kernel.openTurn(ctx("atomic-c"), "chat.message");
  await new UserAuthor({ kernel }).write(ctx("atomic-c"), { turnId: turn.id, message: "uno", messageId: "m2" });
  await kernel.closeTurn(ctx("atomic-c"), turn.id, "response", "user");
  const entries = await kernel.deps.audit.list("default", 100);
  const mine = entries.filter((e) => e.owner === "atomic-c").map((e) => e.action);
  assert.deepEqual(mine.sort(), ["thought.appended", "turn.closed", "turn.opened"]);
  assert.equal(await kernel.deps.audit.verify("default"), true);
});

test("without an injected transaction the previous sequential behaviour is kept", async () => {
  const kernel = kernelWith(false);
  failAudit = true;
  await assert.rejects(kernel.openTurn(ctx("atomic-d"), "chat.message"), /AUDIT_SINK_DOWN/);
  failAudit = false;
  assert.equal((await kernel.listTurns(ctx("atomic-d"))).length, 1);
});

test("two concurrent messages on the same trigger share one turn", async () => {
  const kernel = kernelWith(true);
  failAudit = false;
  const [a, b] = await Promise.all([
    kernel.openTurnIdempotent(ctx("atomic-e"), "chat.message:thread-1"),
    kernel.openTurnIdempotent(ctx("atomic-e"), "chat.message:thread-1"),
  ]);
  assert.equal(a.id, b.id);
  assert.equal((await kernel.listTurns(ctx("atomic-e"))).length, 1);
  const other = await kernel.openTurnIdempotent(ctx("atomic-e"), "chat.message:thread-2");
  assert.notEqual(other.id, a.id);
});
