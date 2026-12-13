import assert from "node:assert/strict";
import { test } from "node:test";
import { Store } from "./db.ts";
import { TenantScopedStore } from "./db-tenant.ts";
import { runInTenantScope } from "./tenant-scope.ts";
import { PGlite } from "@electric-sql/pglite";

async function fixture(fn: (db: Store) => Promise<void>) {
  const pg = new PGlite();
  const db = new Store({
    query: async (sql, params) => {
      const result = await pg.query<{data: Record<string, unknown>}>(sql, params);
      return {rows: result.rows};
    },
    close: () => pg.close(),
  });
  try {
    await db.rawQuery("CREATE TABLE records(owner text NOT NULL,kind text NOT NULL,id text NOT NULL,data jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(owner,kind,id))");
    await fn(db);
  } finally { await db.close(); }
}

test("AG5 retention: scoped non-RLS purge cannot delete another partition or journal", async () => {
  await fixture(async db => {
    const scoped = new TenantScopedStore(db, async () => "a");
    await db.put("a:same","tasks",{id:"same",marker:"a"});
    await db.put("ab:same","tasks",{id:"same",marker:"b"});
    await db.put("a:same","system-events",{id:"event"});
    await db.rawQuery("UPDATE records SET updated_at='2000-01-01'::timestamptz");
    await runInTenantScope({tenantId:"a",actorId:"same"},async () => {
      assert.equal(await scoped.purgeOlderThan("tasks",1),1);
      assert.equal(await scoped.purgeOlderThan("system-events",1),0);
      await assert.rejects(db.purgeOlderThan("tasks",1,"ab:"),/TENANT_STORAGE_SCOPE_MISMATCH/);
    });
    assert.equal(await db.get("a:same","tasks","same"),null);
    assert.ok(await db.get("ab:same","tasks","same"));
    assert.ok(await db.get("a:same","system-events","event"));
  });
});

test("AG5 exact CAS: stale snapshot fails, physical identity is immutable", async () => {
  await fixture(async db => {
    const scoped = new TenantScopedStore(db,async () => "a");
    const initial = {id:"same",tenantId:"a",revision:1,items:[1,2]};
    await scoped.put("same","tasks",initial);
    await db.put("b:same","tasks",{...initial,tenantId:"b"});
    assert.equal(await scoped.compareAndSwapExact("same","tasks","same",{...initial,items:[2,1]},{revision:2}),null);
    const results = await Promise.all([
      scoped.compareAndSwapExact("same","tasks","same",initial,{revision:2}),
      scoped.compareAndSwapExact("same","tasks","same",initial,{revision:3}),
    ]);
    assert.equal(results.filter(Boolean).length,1);
    await assert.rejects(scoped.compareAndSwapExact("same","tasks","same",initial,{tenantId:"b"}),/CAS_TENANT_IMMUTABLE/);
    assert.equal((await db.get("b:same","tasks","same"))?.revision,1);
  });
});

test("AG5 total cursor: same timestamp and ID across owners, microseconds preserved", async () => {
  await fixture(async db => {
    const scoped = new TenantScopedStore(db,async () => "a");
    for (const owner of ["a:same","b:same","c:same"]) await db.put(owner,"tasks",{id:"same",status:"done"});
    await db.rawQuery("UPDATE records SET updated_at='2025-01-01T00:00:00.123456Z'::timestamptz");
    const owners: string[] = [];
    let cursor: {updatedAt:string;id:string;cursorOwner:string}|undefined;
    for (let i=0;i<4;i++) {
      const rows = await scoped.scanByStatusWithTenantCursor("tasks",["done"],1,cursor?.updatedAt,cursor?.id,cursor?.cursorOwner);
      if (!rows.length) break;
      cursor = rows[0]!;
      assert.match(cursor.updatedAt,/123456Z$/);
      owners.push(cursor.cursorOwner);
    }
    assert.deepEqual(owners,["a:same","b:same","c:same"]);
    await assert.rejects(scoped.scanByStatusWithTenantCursor("tasks",["done"],1,"2025-01-01","same"),/INCOMPLETE_PHYSICAL_CURSOR/);
  });
});
