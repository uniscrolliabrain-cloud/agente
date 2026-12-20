import assert from "node:assert/strict";
import { test } from "node:test";
import { createPool } from "../apps/server/src/db.ts";

test("PostgreSQL pool has bounded acquisition and accepts per-process limits", async () => {
  const keys = ["DATABASE_POOL_MAX", "DATABASE_POOL_CONNECTION_TIMEOUT_MS", "DATABASE_CA_FILE"] as const;
  const previous = new Map(keys.map(key => [key, process.env[key]]));
  const dsn = "postgresql://127.0.0.1/agente_pool_fixture";
  try {
    for (const key of keys) delete process.env[key];
    const defaults = createPool(dsn);
    assert.equal(defaults.options.max, 20);
    assert.equal(defaults.options.connectionTimeoutMillis, 2000);
    await defaults.end();

    process.env.DATABASE_POOL_MAX = "8";
    process.env.DATABASE_POOL_CONNECTION_TIMEOUT_MS = "1250";
    const configured = createPool(dsn);
    assert.equal(configured.options.max, 8);
    assert.equal(configured.options.connectionTimeoutMillis, 1250);
    await configured.end();

    process.env.DATABASE_POOL_MAX = "0";
    assert.throws(() => createPool(dsn), /DATABASE_POOL_MAX/);
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
