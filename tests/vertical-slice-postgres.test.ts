// VERTICAL_SLICE_POSTGRES_TEST_V1 - campaña 05.
// Ver: docs/vertical-slice-actual/05-perimetro/CAMPAIGN.md
//
// Aserción de cierre: A no lee filas, streams ni enlaces de B; SQL arbitrario
// bloqueado aunque lo pida una tool.
// Aquí se prueba lo que se puede sin staging: que `query_business` NO ejecuta
// SQL contra la base de la app cuando no hay DSN dedicado (cae al dataset del
// owner), y que el SSE filtra por principal y no por cabecera.

import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { Hono } from "hono";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { BusinessDataService } from "../apps/server/src/engine/business.ts";
import { notificationVisible } from "../apps/server/src/notifications-stream.ts";
import { companyRoutes } from "../apps/server/src/company-routes.ts";
import { threadRoutes } from "../apps/server/src/threads-routes.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { AutomationThreads } from "../apps/server/src/engine/automation-thread.ts";
import { RateLimiter } from "../apps/server/src/rate-limit.ts";
import type { AgentService } from "../apps/server/src/engine/service.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";
import {
  addPersistenceThreads, seedPersistenceDirectory, seedPersistenceTenant,
} from "./helpers/persistence-profiles.ts";

let db: Store;
let directory: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-slice5-"));
  db = await createStore({ dataDir: join(directory, "db") });
  await db.put("tenant-a:t", "business-records", { id: "lead-1", type: "lead", name: "Uno", cif: "B1" });
  await db.put("tenant-a:t", "business-records", { id: "lead-2", type: "lead", name: "Dos", cif: "B2" });
});

after(async () => {
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

test("sin BUSINESS_DATABASE_URL, query_business no toca la base de la app", async () => {
  // Constructor sin DSN: es exactamente lo que ocurre cuando la variable falta.
  const business = new BusinessDataService(db);
  const result = await business.query("tenant-a:t", {
    source: "postgres",
    query: "SELECT * FROM records WHERE cif = 'B1'",
  });
  // El SQL NO se ejecuta contra la base de la app: se emula sobre las filas
  // del owner de la petición.
  assert.match(result.summary, /Local business dataset/);
  assert.equal(result.rows.length, 1);
  assert.equal((result.rows[0] as { name?: string }).name, "Uno");
});

test("el dataset local no se sale del owner que consulta", async () => {
  await db.put("tenant-b:t", "business-records", { id: "lead-b", type: "lead", name: "Ajeno" });
  const business = new BusinessDataService(db);
  const result = await business.query("tenant-a:t", { source: "postgres", query: "SELECT * FROM records" });
  assert.ok(result.rows.every((row) => (row as { name?: string }).name !== "Ajeno"));
  assert.equal(result.rows.length, 2);
});

test("SQL de escritura sigue rechazado antes de tocar nada", async () => {
  const business = new BusinessDataService(db);
  await assert.rejects(
    () => business.query("tenant-a:t", { source: "postgres", query: "DELETE FROM records" }),
    (error: unknown) => {
      const err = error as { status?: number };
      assert.ok(err.status === 422 || err.status === 400);
      return true;
    },
  );
});

test("el SSE muestra lo propio y oculta lo de otro actor del mismo tenant", () => {
  const viewer = { userId: "user-a", tenantId: "tenant-a" };
  assert.equal(notificationVisible({ id: "n1" }, viewer), true);
  assert.equal(notificationVisible({ id: "n2", assignedTo: "user-a" }, viewer), true);
  assert.equal(notificationVisible({ id: "n3", assignedTo: "user-b" }, viewer), false);
  // Laia supervisa: ve lo asignado a otros dentro de su tenant.
  assert.equal(
    notificationVisible({ id: "n4", assignedTo: "user-b" }, { userId: "laia", tenantId: "tenant-a" }),
    true,
  );
});

test("el tenant manda: una notificación de B no se sirve a A", () => {
  const viewer = { userId: "user-a", tenantId: "tenant-a" };
  assert.equal(notificationVisible({ id: "n5", tenantId: "tenant-b" }, viewer), false);
  // Legacy sin tenantId: se asume el del principal, no el de la fila.
  assert.equal(notificationVisible({ id: "n6", tenantId: undefined }, viewer), true);
  // Ni siquiera la supervisora cruza de tenant.
  assert.equal(
    notificationVisible({ id: "n7", tenantId: "tenant-b" }, { userId: "laia", tenantId: "tenant-a" }),
    false,
  );
});


// PF-009: reproducible volume curves with own data growing and with foreign
// data growing, measured separately on the real directory and thread routes.
// Uses PGlite in the fixture; no production DSN or network provider is used.
function instrumentStoreCalls(store: Store) {
  let queries = 0, rows = 0;
  type AnyFn = (...args: unknown[]) => Promise<unknown>;
  const target = store as unknown as Record<string, AnyFn>;
  for (const name of ["list", "get", "rawQuery", "put", "count", "scanByOwnerPrefix", "scanByStatus"]) {
    const original = target[name];
    if (typeof original !== "function") continue;
    const bound = original.bind(store);
    target[name] = async (...args: unknown[]) => {
      queries++;
      const result = await bound(...args);
      if (Array.isArray(result)) rows += result.length;
      else if (result !== null && result !== undefined) rows += 1;
      return result;
    };
  }
  return {
    reset() { queries = 0; rows = 0; },
    snapshot() { return { queries, rows }; },
  };
}

test("PF-009 volume trend separates own growing data from foreign growing data", async () => {
  const store = await createStore();
  const owner = "pf009-owner";
  const meter = instrumentStoreCalls(store);
  try {
    const tenants = new TenantService(store, testConfig());
    const directoryApp = new Hono<{ Variables: { owner: string; ctx: {
      tenantId: string; owner: string; actor: { kind: string; id: string; userId: string };
    } } }>();
    directoryApp.use("*", async (c, next) => {
      c.set("owner", owner);
      c.set("ctx", { tenantId: c.req.header("x-test-tenant") ?? "", owner, actor: { kind: "human", id: owner, userId: owner } });
      await next();
    });
    directoryApp.route("/", companyRoutes({ tenantService: tenants } as unknown as AgentService,
      new UserService(store), store, testConfig()));
    const scoped = new TenantScopedStore(store, async () => currentTenantScope()?.tenantId ?? "none");
    const threadApp = new Hono<{ Variables: { owner: string } }>();
    threadApp.use("*", async (c, next) => { c.set("owner", owner); await next(); });
    threadApp.route("/", threadRoutes(scoped, new RateLimiter(1000, 60_000), new AutomationThreads(store)));

    const measure = async (app: Hono<any>, path: string, tenantId: string, withTenantHeader = false) => {
      meter.reset();
      const started = performance.now();
      const response = await runInTenantScope({ tenantId, actorId: owner }, () => app.request(path, {
        headers: withTenantHeader ? { "x-test-tenant": tenantId } : {},
      }));
      const text = await response.text();
      const ms = Math.round((performance.now() - started) * 1000) / 1000;
      assert.equal(response.status, 200, text);
      const body = JSON.parse(text) as unknown;
      return {
        db: meter.snapshot(),
        httpBytes: Buffer.byteLength(text, "utf8"),
        ms,
        items: Array.isArray(body) ? body.length : undefined,
      };
    };

    const measureProfile = async (tenantId: string) => ({
      directory: await measure(directoryApp, "/", tenantId, true),
      thread: await measure(threadApp, "/pf001-thread-1", tenantId),
      threadList: await measure(threadApp, "/", tenantId),
    });

    const own = "pf009-own";
    const ownForeign = "pf009-own-foreign";
    const foreignOwn = "pf009-foreign-own";
    const foreign = "pf009-foreign";
    for (const tenantId of [own, ownForeign, foreignOwn, foreign]) {
      await seedPersistenceTenant(store, tenantId, owner);
    }
    await seedPersistenceDirectory(store, [own, ownForeign, foreignOwn, foreign], owner);

    const ownGrowing: Array<Record<string, unknown>> = [];
    for (const size of [2, 8, 32]) {
      if (size > 2) await addPersistenceThreads(store, own, owner, size === 8 ? 3 : 9, size);
      const profile = await measureProfile(own);
      ownGrowing.push({ ownThreads: size, foreignThreads: 2, ...profile });
    }

    const foreignGrowing: Array<Record<string, unknown>> = [];
    for (const size of [2, 16, 64]) {
      if (size > 2) await addPersistenceThreads(store, foreign, owner, size === 16 ? 3 : 17, size);
      const profile = await measureProfile(foreignOwn);
      foreignGrowing.push({ ownThreads: 2, foreignThreads: size, ...profile });
    }

    const ownCounts = ownGrowing.map((row) => (row.threadList as { items: number }).items);
    assert.deepEqual(ownCounts, [2, 8, 32]);
    const ownQueries = ownGrowing.map((row) => (row.threadList as { db: { queries: number } }).db.queries);
    assert.deepEqual(ownQueries, [1, 1, 1]);
    const ownBytes = ownGrowing.map((row) => (row.threadList as { httpBytes: number }).httpBytes);
    assert.ok(ownBytes[0]! < ownBytes[1]! && ownBytes[1]! < ownBytes[2]!, "own response bytes grow with own threads");

    const foreignRows = foreignGrowing.map((row) => row.threadList as {
      db: { queries: number; rows: number }; httpBytes: number; items: number;
    });
    assert.deepEqual(foreignRows.map((row) => row.items), [2, 2, 2]);
    assert.deepEqual(foreignRows.map((row) => row.db), [
      { queries: 1, rows: 2 }, { queries: 1, rows: 2 }, { queries: 1, rows: 2 },
    ]);
    assert.deepEqual(foreignRows.map((row) => row.httpBytes), Array(3).fill(foreignRows[0]!.httpBytes));
    const stripMs = (profile: Record<string, unknown>) => Object.fromEntries(
      Object.entries(profile).filter(([key]) => key !== "ms"),
    );
    const foreignStable = foreignGrowing.map((row) => ({
      directory: stripMs(row.directory as Record<string, unknown>),
      thread: stripMs(row.thread as Record<string, unknown>),
      threadList: stripMs(row.threadList as Record<string, unknown>),
    }));
    assert.deepEqual(foreignStable, Array(3).fill(foreignStable[0]));

    // Any foreign-volume work increase must carry an ID, cause and owner.
    const rises: Array<{ id: string; cause: string; owner: string; metric: string; from: number; to: number }> = [];
    const base = foreignGrowing[0]!;
    for (const row of foreignGrowing.slice(1)) {
      for (const endpoint of ["directory", "thread", "threadList"] as const) {
        const before = base[endpoint] as { db: { queries: number; rows: number }; httpBytes: number; ms: number };
        const after = row[endpoint] as { db: { queries: number; rows: number }; httpBytes: number; ms: number };
        for (const metric of ["queries", "rows", "httpBytes"] as const) {
          const from = metric === "httpBytes" ? before.httpBytes : before.db[metric];
          const to = metric === "httpBytes" ? after.httpBytes : after.db[metric];
          if (to > from) {
            rises.push({
              id: `PF-009-FOREIGN-RISE-${endpoint}-${metric}`,
              cause: "foreign tenant volume increased work for the measured tenant",
              owner: "persistence campaign",
              metric, from, to,
            });
          }
        }
      }
    }
    assert.deepEqual(rises, []);

    console.log("PF-009 volume trend " + JSON.stringify({
      node: process.version,
      dataset: {
        engine: "pglite-fixture",
        tenants: 4, ownThreads: [2, 8, 32], foreignThreads: [2, 16, 64],
        endpoints: { directory: "GET /api/company", thread: "GET /threads/:id", threadList: "GET /threads" },
      },
      ownGrowing,
      foreignGrowing,
      foreignRises: rises,
    }));
  } finally {
    await store.close();
  }
});
