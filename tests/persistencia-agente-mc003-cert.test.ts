import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { applyRecordMigration, planRecordMigration, type MigrationRow } from "../apps/server/src/engine/tenant-records.ts";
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
      const inventory = async (target: string) => planRecordMigration(await db.select<MigrationRow>(
        "SELECT owner,kind,id,data AS value,xmin::text || ':' || ctid::text || ':' || updated_at::text AS revision,md5(data::text) AS digest FROM records WHERE owner=$1 AND kind=$2 AND id=$3",
        [owner,kind,target]));
      const plan = await inventory(id);
      assert.equal(plan.toUpdate.length, 1);
      await assert.rejects(runInTenantScope({tenantId: tenant,actorId:"cert"}, () => applyRecordMigration(db,plan)), /RECORD_MIGRATION_SYSTEM_ONLY/);
      await db.put(owner,kind,{id:"aba",n:0});
      const stale = await inventory("aba");
      await db.remove(owner,kind,"aba");
      await db.put(owner,kind,{id:"aba",n:0});
      assert.equal((await applyRecordMigration(db,stale)).conflicts,1);
      assert.equal((await db.get(owner,kind,"aba"))?.tenantId,undefined);
      const initialReceipts = await db.count(owner,journal);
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
      assert.equal(await db.count(owner, journal), initialReceipts);
      // Fault after commit: durable receipt and mutation must survive.
      await assert.rejects(applyRecordMigration(db, plan, { journal: async () => { throw Error("INJECT_EXPORT"); } }), /INJECT_EXPORT/);
      assert.equal((await db.get(owner, kind, id))?.tenantId, tenant);
      assert.equal(await db.count(owner, journal), initialReceipts + 1);
      const exported: Record<string,unknown>[] = [];
      const replay = await applyRecordMigration(db, plan, {journal:async entry=>{exported.push(entry);}});
      assert.equal(exported.length,1);
      assert.equal(exported[0]?.event,"tenant-id");
      assert.equal(replay.updated, 0);
      assert.equal(replay.unchanged, 1);
      assert.equal(await db.count(owner, journal), initialReceipts + 1);
      const receiptId = String(exported[0]?.receiptId);
      assert.ok(await db.get(owner,journal,receiptId));
      await assert.rejects(db.rawQuery("UPDATE records SET data=data WHERE owner=$1 AND kind=$2 AND id=$3",[owner,journal,receiptId]), /RECORD_MIGRATION_JOURNAL_IMMUTABLE/);
      await assert.rejects(db.rawQuery("DELETE FROM records WHERE owner=$1 AND kind=$2 AND id=$3",[owner,journal,receiptId]), /RECORD_MIGRATION_JOURNAL_IMMUTABLE/);
      await assert.rejects(db.rawQuery("TRUNCATE records"), /RECORD_MIGRATION_JOURNAL_IMMUTABLE/);
      await db.put(owner,kind,{id:"race",n:0});
      const race = await inventory("race");
      const results = await Promise.all([applyRecordMigration(db,race),applyRecordMigration(db,race)]);
      assert.equal(results.reduce((sum,r)=>sum+r.updated,0),1);
      assert.equal(results.reduce((sum,r)=>sum+r.unchanged,0),1);
      assert.equal(await db.count(owner,journal),initialReceipts+2);
      assert.deepEqual(await db.get(other, kind, id), { id, n: 99 });
      const expected = { id, n: 0, tenantId: tenant };
      const cas = await Promise.all([db.compareAndSwapExact(owner, kind, id, expected, { n: 1 }), db.compareAndSwapExact(owner, kind, id, expected, { n: 2 })]);
      assert.equal(cas.filter(Boolean).length, 1);
      await assert.rejects(db.compareAndSwap(owner, kind, id, {}, { id: "wrong" }), /CAS_RECORD_ID_MISMATCH/);
      await assert.rejects(db.compareAndSwap(owner,kind,id,{}, {n:3}), /CAS_EMPTY_PREDICATE/);
      await assert.rejects(db.compareAndSwap(owner,kind,id,{id}, {tenantId:"other"}), /CAS_TENANT_IMMUTABLE/);
      const sequences = await Promise.all(Array.from({ length: 8 }, () => db.nextSequence(tenant, "cert")));
      assert.deepEqual(sequences.sort((a,b)=>a-b), [1,2,3,4,5,6,7,8]);
      await assert.rejects(db.transaction(async () => { await db.nextSequence(tenant, "cert"); throw Error("INJECT_SEQ"); }), /INJECT_SEQ/);
      assert.equal(await db.nextSequence(tenant, "cert"), 9);
      const scoped = new TenantScopedStore(db, async () => tenant);
      await assert.rejects(runInTenantScope({ tenantId: tenant + "-b", actorId: "cert" }, () => scoped.get("t", kind, id)), /TENANT_STORAGE_SCOPE_MISMATCH/);
      await db.put(owner, "actions", { id, status: "awaiting_review", expiresAt: "2099-01-01T00:00:00Z", hash: "h" });
      const now = new Date().toISOString();
      assert.equal(await db.claim(owner, id, "executing", now, "wrong"), null);
      await assert.rejects(db.claim(owner,id,"awaiting_review",now,"h"), /CLAIM_INVALID_STATUS/);
      await assert.rejects(db.claim(owner,id,"executing",now), /CLAIM_HASH_REQUIRED/);
      const claims = await Promise.all([db.claim(owner, id, "executing", now, "h"), db.claim(owner, id, "executing", now, "h")]);
      assert.equal(claims.filter(Boolean).length, 1);
      const takes = await Promise.all([db.take(owner, kind, id), db.take(owner, kind, id)]);
      assert.equal(takes.filter(Boolean).length, 1);
      assert.equal((await db.get(other, kind, id))?.n, 99);
    } finally { await db.close(); }
  });
}
