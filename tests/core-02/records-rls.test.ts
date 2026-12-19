// B01 CORE02 P0 E: characterize actual records RLS using a disposable PG17.
// Never point this destructive fixture at a real database. CI creates a fresh service.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { createProvisioningStore, createStore } from "../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { enableRls, withTenantRls } from "../../apps/server/src/db-rls.ts";
import { currentTenantScope, runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { AgentService } from "../../apps/server/src/engine/service.ts";
import { TaskWorker } from "../../apps/server/src/engine/worker.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { testConfig } from "../helpers/config.ts";
import { addPersistenceThreads, seedPersistenceDirectory, seedPersistenceTenant } from "../helpers/persistence-profiles.ts";

import { installQueryBudget } from "../helpers/query-budget.ts";
import { Hono } from "hono";
import { companyRoutes } from "../../apps/server/src/company-routes.ts";
import { threadRoutes } from "../../apps/server/src/threads-routes.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { AutomationThreads } from "../../apps/server/src/engine/automation-thread.ts";
import { RateLimiter } from "../../apps/server/src/rate-limit.ts";
import type { Store } from "../../apps/server/src/db.ts";

function measureDirectory(db: Store, tenantId: string, actorId: string) {
  const app = new Hono<{ Variables: { owner: string; ctx: {
    tenantId: string; owner: string; actor: { kind: string; id: string; userId: string };
  } } }>();
  app.use("*", async (c, next) => {
    c.set("owner", actorId);
    c.set("ctx", { tenantId, owner: actorId, actor: { kind: "human", id: actorId, userId: actorId } });
    await next();
  });
  const tenants = new TenantService(db, testConfig());
  app.route("/", companyRoutes({ tenantService: tenants } as unknown as AgentService,
    new UserService(db), db, testConfig()));
  return app;
}

function measureThread(db: Store, tenantId: string, actorId: string) {
  const scoped = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? tenantId);
  const child = threadRoutes(scoped, new RateLimiter(1000, 60_000), new AutomationThreads(db));
  const app = new Hono<{ Variables: { owner: string; threadTenantId: string; threadActorId: string } }>();
  app.use("*", async (c, next) => { c.set("owner", actorId); await next(); });
  app.route("/", child);
  return app;
}

async function measureHttp(
  request: (path: string) => Response | Promise<Response>,
  path: string, tenantId: string, actorId: string,
): Promise<{ sql: { queries: number; rows: number }; httpBytes: number; body: Record<string, unknown> }> {
  const budget = installQueryBudget();
  try {
    budget.reset();
    const response = await runInTenantScope({ tenantId, actorId }, () => request(path));
    const text = await response.text();
    const sql = budget.snapshot();
    assert.equal(response.status, 200, text);
    return { sql, httpBytes: Buffer.byteLength(text, "utf8"), body: JSON.parse(text) };
  } finally { budget.restore(); }
}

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
  const db = await createProvisioningStore(url!);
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
  await db.put(owner, kind, { id: "unattributed", tenantId: a });
  await db.put(`${a}:${owner}`, kind, { id: "contradictory", tenantId: b });
  await db.rawQuery("ALTER TABLE records ADD COLUMN tenant_id text NOT NULL DEFAULT 'default'");
  await db.rawQuery("ALTER TABLE records ENABLE ROW LEVEL SECURITY");
  await db.rawQuery("ALTER TABLE records FORCE ROW LEVEL SECURITY");
  await db.rawQuery("CREATE POLICY tenant_isolation ON records USING (tenant_id = current_setting('app.tenant_id', true))");
  await db.rawQuery("INSERT INTO records(owner,kind,id,data,tenant_id) VALUES($1,$2,'prior-conflict','{}',$3)", [`${a}:${owner}`, kind, b]);
  await db.put(`default:${owner}`, kind, { id: "fallback-prefix" });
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

  await t.test("unattributed and contradictory legacy rows remain residual", async () => {
    // Reapplying the migration must preserve evidence from the original tenant column.
    assert.equal(await enableRls(db), true);
    const rows = await db.rawQuery<{ id: string; tenant_id: string | null }>(
      "SELECT id, tenant_id FROM records WHERE kind=$1 AND id IN ('unattributed','contradictory','prior-conflict','fallback-prefix')", [kind],
    );
    assert.deepEqual(new Map(rows.map(row => [row.id, row.tenant_id])),
      new Map([["unattributed", null], ["contradictory", null], ["prior-conflict", b], ["fallback-prefix", null]]));
    for (const tenantId of [a, b]) await restricted(() => withTenantRls(db, tenantId, async () => {
      assert.equal(await db.get(`${a}:${owner}`, kind, "prior-conflict"), null);
    }));
    await assert.rejects(restricted(() => withTenantRls(db, a, async () => {
      await assert.rejects(db.compareAndSwap(`${a}:${owner}`, kind, "shared-id", {}, { tenantId: b }), /row.level security/i);
      // The error aborts the transaction, so deliberately roll it back.
      throw Error("rollback after denied update");
    })), /rollback after denied update/);
  });

  // The original cases use SET LOCAL ROLE on one fixture transaction. The
  // following cases use the restricted LOGIN across real pool connections.
  await db.rawQuery(`ALTER ROLE ${role} LOGIN PASSWORD 'local-fixture-only'`);
  const runtimeUrl = new URL(url!);
  runtimeUrl.username = role;
  await assert.rejects(createStore({ databaseUrl: url }), /RECORDS_RLS_RUNTIME_NOT_READY/);
  const app = await createStore({ databaseUrl: runtimeUrl.toString(), instrumentPool: true });
  try {
    const scopes = new TenantScopedStore(app, async () => a);
    const scope = <T>(tenantId: string, fn: () => Promise<T>) =>
      runInTenantScope({ tenantId, actorId: owner }, fn);
    await t.test("pool transactions bind one connection, reject switches and forget scope on reuse", async () => {
      const observed = new Set<number>();
      await Promise.all([a, b].map(tenantId => scope(tenantId, () => app.transaction(async () => {
        const [one, two] = await Promise.all([1, 2].map(() => app.rawQuery<{ pid: number; tenant: string }>(
          "SELECT pg_backend_pid() AS pid, current_setting('app.tenant_id',true) AS tenant",
        )));
        assert.deepEqual(one, two);
        assert.equal(one[0]?.tenant, tenantId);
        observed.add(one[0]!.pid);
        await assert.rejects(withTenantRls(app, tenantId === a ? b : a, async () => {}), /SCOPE_MISMATCH/);
      }))));
      assert.equal(observed.size, 2);
      await assert.rejects(withTenantRls(app, b, async () => {
        await app.put(`${b}:${owner}`, kind, { id: "rolled-back" });
        throw Error("forced rollback");
      }), /forced rollback/);
      const [{ pid }] = await app.rawQuery<{ pid: number }>("SELECT pg_backend_pid() AS pid");
      assert.ok(observed.has(pid));
      assert.equal((await app.rawQuery("SELECT * FROM records WHERE kind=$1", [kind])).length, 0);
      assert.equal(await withTenantRls(app, b, () => app.get(`${b}:${owner}`, kind, "rolled-back")), null);
    });

    await t.test("durable maintenance scans registered companies with exact cursor and recovery", async () => {
      await withTenantRls(app, "system", async () => {
        for (const tenantId of [a, b]) await app.put("system", "tenant-membership", { id: tenantId, tenantId });
      });
      const scanKind = "b01-durable-fixture";
      await db.transaction(async () => {
        for (const tenantId of [a, b]) {
          await db.put(`${tenantId}:${owner}`, scanKind, { id: "same-cursor-id", status: "queued" });
        }
      });
      const fresh = new TenantScopedStore(app, async () => { throw Error("must discover durable tenant"); });
      assert.deepEqual(fresh.allTenantPrefixes(), []);
      assert.deepEqual((await fresh.scanByStatusWithTenant(scanKind, ["queued"])).map(row => row.tenantId), [a, b]);
      assert.deepEqual((await fresh.scanWithTenant(scanKind)).map(row => row.tenantId), [a, b]);
      const [first] = await fresh.scanWithTenantCursor(scanKind, 1);
      assert.equal(first?.tenantId, a);
      assert.equal((await fresh.scanWithTenantCursor(scanKind, 1, first!.updatedAt, first!.id, first!.cursorOwner))[0]?.tenantId, b);
      await fresh.put("system", "maintain-cursor", { id: "sops-eval", last: first!.cursorOwner });
      assert.equal((await fresh.get<{ last: string }>("system", "maintain-cursor", "sops-eval"))?.last, first!.cursorOwner);
      await scope(a, async () => {
        await assert.rejects(fresh.scanWithTenantCursor(scanKind, 1), /SYSTEM_ONLY/);
        await assert.rejects(fresh.get("system", "maintain-cursor", "sops-eval"), /SCOPE_MISMATCH|SYSTEM_ONLY/);
      });
      await Promise.all([a, b].map(tenantId => withTenantRls(app, tenantId, async () => {
        await app.put(`${tenantId}:${owner}`, "actions", { id: scanKind, status: "executing" });
      })));
      await withTenantRls(app, b, () => app.put(`${b}:${owner}`, "action-dispatch", {
        id: scanKind, status: "pending", leaseExpiresAt: "2099-12-31T23:59:59Z",
      }));
      await app.recoverInterruptedActions();
      const actions = (await fresh.scanWithTenant<{ status: string }>("actions")).filter(row => row.owner === owner);
      assert.deepEqual(new Map(actions.map(row => [row.tenantId, row.value.status])),
        new Map([[a, "outcome_unknown"], [b, "executing"]]));
    });

    await t.test("CAS, claims and counters remain atomic across two companies", async () => {
      const id = "b01-concurrent-claim";
      for (const tenantId of [a, b]) await withTenantRls(app, tenantId, () => app.put(`${tenantId}:${owner}`, "actions", {
        id, status: "awaiting_review", expiresAt: "2099-12-31T23:59:59Z", hash: "expected",
      }));
      await scope(a, async () => {
        assert.equal(await scopes.claim(owner, id, "executing", new Date().toISOString(), "outdated"), null);
        const claims = await Promise.all([1, 2].map(() => scopes.claim(owner, id, "executing", new Date().toISOString(), "expected")));
        assert.equal(claims.filter(Boolean).length, 1);
        const results = await Promise.all([1, 2].map(lease => scopes.compareAndSwap(owner, "actions", id, { status: "executing" }, { status: "leased", lease })));
        assert.equal(results.filter(Boolean).length, 1);
        assert.equal(await scopes.nextSequence(a, "system-events"), 1);
      });
      await withTenantRls(app, b, async () => {
        const action = await app.get<{ status: string }>(`${b}:${owner}`, "actions", id);
        assert.equal(action?.status, "awaiting_review");
        assert.equal(await app.nextSequence(b, "system-events"), 1);
      });
    });

    await t.test("worker heartbeat, maintenance rotation and tenant suspension preserve scope", async () => {
      const fresh = new TenantScopedStore(app, async () => { throw Error("must use durable control records"); });
      const maintenance = Object.assign(Object.create(AgentService.prototype), { db: fresh }) as {
        collectActiveTenants(): Promise<string[]>;
      };
      assert.deepEqual(await maintenance.collectActiveTenants(), [a, b]);
      await fresh.put("system", "maintenance", { id: "maintain-tenant-cursor", index: 1 });
      assert.equal((await fresh.get<{ index: number }>("system", "maintenance", "maintain-tenant-cursor"))?.index, 1);
      await assert.rejects(scope(a, () => fresh.put("system", "maintenance", {
        id: "maintain-tenant-cursor", index: 0,
      })), /SCOPE_MISMATCH|SYSTEM_ONLY/);

      const worker = new TaskWorker(fresh, async () => { throw Error("fixture has no runnable tasks"); }, { pollMs: 60_000 });
      worker.start();
      try { await worker.tick(); } finally { await worker.stop(); }
      assert.ok(await scope(a, () => fresh.get("system", "worker-status", "tasks")));
      assert.equal((await app.rawQuery("SELECT 1 FROM records WHERE kind='worker-status'")).length, 0);

      await withTenantRls(app, "system", () => app.put("system", "tenant-state", { id: b, suspended: true }));
      const tenants = new TenantService(app, testConfig());
      assert.equal((await tenants.tenantState(a)).suspended, false);
      assert.equal((await tenants.tenantState(b)).suspended, true);
      await scope(a, async () => {
        assert.equal(await app.get("system", "tenant-state", b), null);
        await assert.rejects(tenants.tenantState(b), /SCOPE_MISMATCH/);
      });
      await scope(b, async () => {
        assert.equal(await app.compareAndSwap("system", "tenant-state", b, { suspended: true }, { suspended: false }), null);
        assert.equal((await tenants.tenantState(b)).suspended, true);
      });
    });

    await t.test("persistence profiles change only foreign thread volume on PostgreSQL 17", async () => {
      const own = "pf001-company-a";
      const foreign = "pf001-company-b";
      const [version] = await app.rawQuery<{ version: string }>(
        "SELECT current_setting('server_version_num') AS version",
      );
      assert.ok(Number(version?.version) >= 170000 && Number(version?.version) < 180000);
      for (const tenantId of [own, foreign]) await seedPersistenceTenant(app, tenantId, owner);
      await seedPersistenceDirectory(db, [own, foreign], owner);

      type ProfileRow = { tenant_id: string; kind: string; id: string; data: unknown };
      const readProfile = (tenantId: string) => withTenantRls(app, tenantId, () =>
        app.rawQuery<ProfileRow>(
          "SELECT tenant_id, kind, id, data FROM records WHERE id LIKE 'pf001-%' ORDER BY kind, id",
        ),
      );
      const count = (rows: ProfileRow[]) => Object.fromEntries(
        ["threads", "user-tenants", "tasks", "system-events"].map(kind =>
          [kind, rows.filter(row => row.kind === kind).length],
        ),
      );
      // Measure only settled, serial operations; exclude seeding and assertions.
      const measure = async () => {
        const budget = installQueryBudget();
        try {
          const result = await withTenantRls(app, own, async () => {
            const key = `${own}:${owner}`;
            const thread = await app.get(key, "threads", "pf001-thread-1");
            const threads = await app.list(key, "threads");
            const count = await app.count(key, "threads");
            const raw = await app.rawQuery("SELECT id FROM records WHERE kind=$1 AND owner=$2", ["threads", key]);
            assert.ok(thread);
            assert.equal(threads.length, 2);
            assert.equal(count, 2);
            assert.equal(raw.length, 2);
            return budget.snapshot();
          });
          // One transaction: BEGIN, set_config, four data queries, COMMIT.
          const measured = budget.snapshot();
          assert.deepEqual(result, { queries: 6, rows: 7 });
          assert.deepEqual(measured, { queries: 7, rows: 7 });
          budget.assertWithin({ queries: 7, rows: 7 });
          await app.rawQuery("SELECT 1");
          assert.throws(() => budget.assertWithin({ queries: 7, rows: 7 }), /SQL budget exceeded/);
          budget.reset();
          assert.deepEqual(budget.snapshot(), { queries: 0, rows: 0 });
          return measured;
        } finally { budget.restore(); }
      };
      const baselineBudget = await measure();
      const directory = measureDirectory(db, own, owner);
      const thread = measureThread(db, own, owner);
      const directoryBaseline = await measureHttp((path) => directory.request(path), "/", own, owner);
      const threadBaseline = await measureHttp((path) => thread.request(path), "/pf001-thread-1", own, owner);
      assert.deepEqual(directoryBaseline.body.members, [{
        userId: owner, name: "Persistence Owner", email: `${owner}@fixture.test`, role: "owner", active: true,
      }]);
      assert.deepEqual((directoryBaseline.body.tenant as { name: string }).name, `Fixture ${own}`);
      assert.equal((threadBaseline.body.messages as unknown[]).length, 1);
      const ownBaseline = await readProfile(own);
      const foreignBaseline = await readProfile(foreign);
      const expectedBaseline = { threads: 2, "user-tenants": 1, tasks: 1, "system-events": 2 };
      assert.deepEqual(count(ownBaseline), expectedBaseline);
      assert.deepEqual(count(foreignBaseline), expectedBaseline);
      assert.deepEqual([...new Set(ownBaseline.map(row => row.tenant_id))], [own]);
      assert.deepEqual([...new Set(foreignBaseline.map(row => row.tenant_id))], [foreign]);

      await addPersistenceThreads(app, foreign, owner, 3, 32);
      const directoryExpanded = await measureHttp((path) => directory.request(path), "/", own, owner);
      const threadExpanded = await measureHttp((path) => thread.request(path), "/pf001-thread-1", own, owner);
      assert.deepEqual(directoryExpanded, directoryBaseline);
      assert.deepEqual(threadExpanded, threadBaseline);
      console.log("PF-003 response budget " + JSON.stringify({
        dataset: {
          name: "pf001", ownThreads: 2, foreignThreads: { baseline: 2, expanded: 32 },
          companies: [own, foreign], membershipsPerCompany: 1, tasksPerCompany: 1, eventsPerCompany: 2,
        },
        node: process.version,
        profiles: {
          baseline: { directory: directoryBaseline, thread: threadBaseline },
          foreignExpanded: { directory: directoryExpanded, thread: threadExpanded },
        },
      }));

      assert.deepEqual(await measure(), baselineBudget);
      assert.deepEqual(await readProfile(own), ownBaseline);
      const foreignExpanded = await readProfile(foreign);
      assert.deepEqual(count(foreignExpanded), { ...expectedBaseline, threads: 32 });
      assert.deepEqual([...new Set(foreignExpanded.map(row => row.tenant_id))], [foreign]);
      const baselineKeys = new Set(foreignBaseline.map(row => `${row.kind}:${row.id}`));
      assert.deepEqual(
        foreignExpanded.filter(row => baselineKeys.has(`${row.kind}:${row.id}`)),
        foreignBaseline,
      );
    });

    await t.test("pool saturation bounds waits, connections and context after cancellation", async () => {
      const concurrency = 8;
      const started = Date.now();
      await Promise.all(Array.from({ length: concurrency }, (_, index) => {
        const tenantId = index % 2 === 0 ? a : b;
        return scope(tenantId, () => app.transaction(async () => {
          const [before] = await app.rawQuery<{ tenant: string }>(
            "SELECT current_setting('app.tenant_id', true) AS tenant",
          );
          assert.equal(before?.tenant, tenantId);
          await app.rawQuery("SELECT pg_sleep(0.06)");
          const [after] = await app.rawQuery<{ tenant: string }>(
            "SELECT current_setting('app.tenant_id', true) AS tenant",
          );
          assert.equal(after?.tenant, tenantId);
          await new Promise((resolve) => setTimeout(resolve, 40));
        }));
      }));
      const saturation = app.poolSnapshot();
      assert.ok(saturation, "instrumented pool exposes metrics");
      assert.ok(saturation.maxActive <= 5 && saturation.maxActive >= 2, `maxActive=${saturation.maxActive}`);
      assert.ok(saturation.maxWaiting >= 1, `maxWaiting=${saturation.maxWaiting}`);
      assert.ok(saturation.maxWaitMs > 0, `maxWaitMs=${saturation.maxWaitMs}`);
      assert.ok(saturation.connects >= concurrency, `connects=${saturation.connects}`);

      const sequence: string[] = [];
      for (const tenantId of [a, b, a]) {
        await scope(tenantId, () => app.transaction(async () => {
          const [row] = await app.rawQuery<{ tenant: string }>(
            "SELECT current_setting('app.tenant_id', true) AS tenant",
          );
          assert.equal(row?.tenant, tenantId);
          sequence.push(row!.tenant);
        }));
      }
      assert.deepEqual(sequence, [a, b, a]);

      const cancelled = scope(a, () => app.transaction(async () => {
        await app.rawQuery("SET LOCAL statement_timeout = '50ms'");
        await app.rawQuery("SELECT pg_sleep(1)");
      }));
      await assert.rejects(cancelled, /statement timeout/i);

      const afterCancel: string[] = [];
      for (const tenantId of [a, b, a]) {
        await scope(tenantId, () => app.transaction(async () => {
          const [row] = await app.rawQuery<{ tenant: string }>(
            "SELECT current_setting('app.tenant_id', true) AS tenant",
          );
          assert.equal(row?.tenant, tenantId);
          afterCancel.push(row!.tenant);
        }));
      }
      assert.deepEqual(afterCancel, [a, b, a]);
      await new Promise((resolve) => setTimeout(resolve, 25));
      const settled = app.poolSnapshot()!;
      assert.equal(settled.active, 0);
      assert.equal(settled.waitingCount, 0);
      assert.ok(settled.idleCount <= 5, `idle=${settled.idleCount}`);
      console.log("PF-007 pool saturation " + JSON.stringify({
        node: process.version,
        dataset: { poolMax: 5, concurrency, sleepMs: 60, holdMs: 40 },
        saturation,
        cancellation: { reason: "statement_timeout", sequence: afterCancel, settled },
        elapsedMs: Date.now() - started,
      }));
    });
  } finally {
    await app.close();
  }
});
