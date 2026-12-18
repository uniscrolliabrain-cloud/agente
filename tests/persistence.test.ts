import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import pg from "pg";
import { createPool, createStore } from "../apps/server/src/db.ts";

test("fresh nested data directory starts and survives a database restart", async () => {
  const root = await mkdtemp(join(tmpdir(), "agente-db-"));
  try {
    const options = { dataDir: join(root, "new-install", "postgres") };
    const first = await createStore(options);
    await first.put("owner", "actions", { id: "action1", status: "executing" });
    await first.close();
    const second = await createStore(options);
    await second.recoverInterruptedActions();
    assert.equal((await second.get("owner", "actions", "action1"))?.status, "outcome_unknown");
    await second.close();
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("idle Postgres client errors are logged instead of crashing the process", async (t) => {
  const logged = t.mock.method(console, "error", () => {});
  const pool = createPool("postgres://127.0.0.1:1/agente");
  try {
    assert.doesNotThrow(() => pool.emit("error", new Error("terminating connection")));
    assert.equal(logged.mock.callCount(), 1);
  } finally {
    await pool.end();
  }
});


test("Postgres startup creates the records index without running ANALYZE", async (t) => {
  const queries: string[] = [];
  t.mock.method(pg.Pool.prototype, "query", async (sql: string) => {
    queries.push(sql);
    return { rows: [] };
  });
  const store = await createStore({ databaseUrl: "postgres://127.0.0.1:1/agente" });
  try {
    assert.ok(queries.some((sql) =>
      sql.startsWith("CREATE INDEX CONCURRENTLY IF NOT EXISTS records_kind_updated_idx ")
    ));
    assert.ok(queries.every((sql) => !/^\s*ANALYZE\b/i.test(sql)));
  } finally {
    await store.close();
  }
});
