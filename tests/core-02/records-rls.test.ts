// B01 CORE02 P0 E: characterize actual records RLS using a disposable PG17.
// Never point this destructive fixture at a real database. CI creates a fresh service.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { enableRls, withTenantRls } from "../../apps/server/src/db-rls.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";

const url = process.env.B01_RLS_FIXTURE_URL;
test("B01 CORE02: real PostgreSQL records isolation, restricted role", { skip: !url }, async (t) => {
  const target = new URL(url!);
  assert.equal(target.protocol, "postgresql:");
  assert.equal(target.hostname, "127.0.0.1");
  assert.equal(target.port, "55432");
  assert.equal(target.pathname, "/agntia_b01_rls_test");
  assert.equal(target.username, "postgres");
  const previous = process.env.MULTI_TENANT_SHARED;
  process.env.MULTI_TENANT_SHARED = "true";
  const db = await createStore({ databaseUrl: url });
  const role = `b01_${randomUUID().replaceAll("-", "")}`;
  t.after(async () => {
    try {
      await db.rawQuery(`DROP OWNED BY ${role}`);
      await db.rawQuery(`DROP ROLE IF EXISTS ${role}`);
    } finally {
      if (previous === undefined) delete process.env.MULTI_TENANT_SHARED;
      else process.env.MULTI_TENANT_SHARED = previous;
      await db.close();
    }
  });
  const a = "b01-company-a", b = "b01-company-b", owner = "same-actor";
  const kind = "b01-rls-fixture";
  const tdb = new TenantScopedStore(db, async () => a);
  await db.put(`${a}:${owner}`, kind, { id: "shared-id", marker: "A" });
  await db.put(`${b}:${owner}`, kind, { id: "shared-id", marker: "B" });
  await db.put("system", kind, { id: "system-row", marker: "system" });
  assert.equal(await enableRls(db), true);
  await db.rawQuery(`CREATE ROLE ${role} NOLOGIN NOSUPERUSER NOBYPASSRLS`);
  await db.rawQuery(`GRANT SELECT, INSERT, UPDATE, DELETE ON records TO ${role}`);
  const restricted = async <T>(fn: () => Promise<T>) => db.transaction(async () => {
    await db.rawQuery(`SET LOCAL ROLE ${role}`);
    const [identity] = await db.rawQuery<{ name: string; bypass: boolean; superuser: boolean }>(
      "SELECT current_user AS name, rolbypassrls AS bypass, rolsuper AS superuser FROM pg_roles WHERE rolname=current_user",
    );
    assert.equal(identity.name, role);
    assert.equal(identity.bypass, false);
    assert.equal(identity.superuser, false);
    return fn();
  });
  await t.test("no tenant context cannot read fixture rows", async () => {
    await restricted(async () => {
      assert.equal((await db.rawQuery("SELECT * FROM records WHERE kind=$1", [kind])).length, 0);
    });
  });
  await t.test("backfill preserves real company provenance, not a common default", async () => {
    const rows = await db.rawQuery<{ owner: string; tenant_id: string }>(
      "SELECT owner,tenant_id FROM records WHERE kind=$1 AND id='shared-id' ORDER BY owner", [kind],
    );
    assert.deepEqual(rows, [
      { owner: `${a}:${owner}`, tenant_id: a },
      { owner: `${b}:${owner}`, tenant_id: b },
    ]);
  });
  await t.test("restricted scoped read sees own historical row, not another company's row or system", async () => {
    await restricted(() => withTenantRls(db, a, async () => {
      const rows = await db.rawQuery<{ owner: string }>("SELECT owner FROM records WHERE kind=$1", [kind]);
      assert.deepEqual(rows.map(row => row.owner), [`${a}:${owner}`]);
    }));
  });
  await t.test("scoped Store put persists a new row under its actual tenant", async () => {
    await restricted(() => withTenantRls(db, a, () => runInTenantScope({ tenantId: a, actorId: owner }, async () => {
      await tdb.put(owner, kind, { id: "new", marker: "A new" });
      assert.equal((await tdb.get<{ marker: string }>(owner, kind, "new"))?.marker, "A new");
    })));
  });
  await t.test("normal scoped Store calls establish RLS on their own connection", async () => {
    await restricted(() => runInTenantScope({ tenantId: a, actorId: owner }, async () => {
      assert.equal((await tdb.get<{ marker: string }>(owner, kind, "shared-id"))?.marker, "A");
    }));
  });
  await t.test("RLS blocks forged ownership even with a matching tenant column", async () => {
    await assert.rejects(restricted(() => withTenantRls(db, a, async () => {
      await db.rawQuery("INSERT INTO records(owner,kind,id,data,tenant_id) VALUES($1,$2,'forged','{}',$3)", [`${b}:${owner}`, kind, a]);
    })), /row.level security|check constraint/i);
  });
  await t.test("transaction-local context does not leak to subsequent restricted reads", async () => {
    await restricted(async () => {
      assert.equal((await db.rawQuery("SELECT * FROM records WHERE kind=$1", [kind])).length, 0);
    });
  });
});
