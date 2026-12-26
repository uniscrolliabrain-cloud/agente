import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { applyRecordMigration, planRecordMigration } from "../apps/server/src/engine/tenant-records.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { randomUUID } from "node:crypto";

// MC003_CERT_DATABASE_URL must point to a disposable database, never production.
// No implicit fallback to DATABASE_URL. PGlite is always tested.
for (const backend of ["pglite", "postgres"] as const) {
  const url = process.env.MC003_CERT_DATABASE_URL;
  test("MC003 focal " + backend, { skip: backend === "postgres" && !url }, async () => {
    const db = await createStore(backend === "postgres" ? { databaseUrl: url } : {});
    const tenant = "cert-" + randomUUID();
    const owner = tenant + ":t";
    const other = tenant + "-b:t";
    const kind = "sops";
    const id = "same";
    const journal = "record-migration-journal";
    try {
      await db.put(owner, kind, { id, n: 0 });
      await db.put(other, kind, { id, n: 99 });
      const plan = planRecordMigration([{ owner, kind, id, value: { id, n: 0 } }]);
      // Fault after actual SQL update, before durable receipt insert.
      const original = db.insertIfAbsent.bind(db);
      db.insertIfAbsent = async <T extends { id: string }>(owner: string, kind: string, value: T): Promise<T | null> => {
        if (kind === journal) throw Error("INJECT_BEFORE_RECEIPT");
        return original(owner, kind, value);
      };
      try {
        await assert.rejects(applyRecordMigration(db, plan), /INJECT_BEFORE_RECEIPT/);
      } finally { db.insertIfAbsent = original; }
      assert.deepEqual(await db.get(owner, kind, id), { id, n: 0 });
      assert.equal(await db.count(owner, journal), 0);
      // Fault after commit: durable receipt and mutation must survive.
      await assert.rejects(applyRecordMigration(db, plan, { journal: async () => { throw Error("INJECT_EXPORT"); } }), /INJECT_EXPORT/);
      assert.equal((await db.get(owner, kind, id))?.tenantId, tenant);
      assert.equal(await db.count(owner, journal), 1);
      const replay = await applyRecordMigration(db, plan);
      assert.equal(replay.updated, 0);
      assert.equal(replay.unchanged, 1);
      assert.equal(await db.count(owner, journal), 2);
      assert.deepEqual(await db.get(other, kind, id), { id, n: 99 });
      const expected = { id, n: 0, tenantId: tenant };
      const cas = await Promise.all([db.compareAndSwapExact(owner, kind, id, expected, { n: 1 }), db.compareAndSwapExact(owner, kind, id, expected, { n: 2 })]);
      assert.equal(cas.filter(Boolean).length, 1);
      await assert.rejects(db.compareAndSwap(owner, kind, id, {}, { id: "wrong" }), /CAS_RECORD_ID_MISMATCH/);
      const sequences = await Promise.all(Array.from({ length: 8 }, () => db.nextSequence(tenant, "cert")));
      assert.deepEqual(sequences.sort((a,b)=>a-b), [1,2,3,4,5,6,7,8]);
      await assert.rejects(db.transaction(async () => { await db.nextSequence(tenant, "cert"); throw Error("INJECT_SEQ"); }), /INJECT_SEQ/);
      assert.equal(await db.nextSequence(tenant, "cert"), 9);
      const scoped = new TenantScopedStore(db, async () => tenant);
      await assert.rejects(runInTenantScope({ tenantId: tenant + "-b", actorId: "cert" }, () => scoped.get("t", kind, id)), /TENANT_STORAGE_SCOPE_MISMATCH/);
      await db.put(owner, "actions", { id, status: "awaiting_review", expiresAt: "2099-01-01T00:00:00Z", hash: "h" });
      const now = new Date().toISOString();
      assert.equal(await db.claim(owner, id, "executing", now, "wrong"), null);
      const claims = await Promise.all([db.claim(owner, id, "executing", now, "h"), db.claim(owner, id, "executing", now, "h")]);
      assert.equal(claims.filter(Boolean).length, 1);
      const takes = await Promise.all([db.take(owner, kind, id), db.take(owner, kind, id)]);
      assert.equal(takes.filter(Boolean).length, 1);
      assert.equal((await db.get(other, kind, id))?.n, 99);
    } finally { await db.close(); }
  });
}
