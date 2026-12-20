import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { databaseMode, runBackup } from "../apps/server/src/backup.ts";

const strict = process.env.TERMUX_REQUIRE_NATIVE_BACKUP === "1";
const pending = strict ? false : "Step 006: native PostgreSQL must not be reported as embedded PGlite";

async function withDatabaseUrl<T>(value: string | undefined, fn: () => T | Promise<T>): Promise<T> {
  const prior = process.env.DATABASE_URL;
  try {
    if (value === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = value;
    return await fn();
  } finally {
    if (prior === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = prior;
  }
}

const cases = [
  ["Unix socket", "postgresql://fixture:synthetic@localhost:55433/agntia_local?host=%2Fpath%2Fto%2Fsocket"],
  ["loopback TCP", "postgresql://fixture:synthetic@127.0.0.1:55433/agntia_local"],
  ["remote TCP", "postgresql://fixture:synthetic@db.example.test:5432/agntia_local"],
] as const;

for (const [label, url] of cases) {
  test("native PostgreSQL is not PGlite: " + label, { todo: label === "remote TCP" ? false : pending }, async () => {
    await withDatabaseUrl(url, () => {
      // index.ts forwards config.databaseUrl to createStore; db.ts selects
      // native pg.Pool whenever this option is present, irrespective of hostname.
      assert.notEqual(databaseMode().mode, "embedded", "native PostgreSQL misclassified as embedded PGlite");
    });
  });
}

test("no DATABASE_URL means embedded PGlite", async () => {
  await withDatabaseUrl(undefined, () => assert.equal(databaseMode().mode, "embedded"));
});

test("invalid nonempty DSN must not silently become embedded", { todo: pending }, async () => {
  await withDatabaseUrl("not-a-valid-postgres-dsn", () => {
    let mode: unknown;
    try { mode = databaseMode().mode; }
    catch { return; } // explicit rejection is acceptable
    assert.notEqual(mode, "embedded", "invalid DSN silently classified as PGlite");
  });
});

test("socket backup manifest must not claim PGlite recovery", { todo: pending }, async () => {
  await withDatabaseUrl(cases[0][1], async () => {
    const root = await mkdtemp(join(tmpdir(), "termux-native-backup-"));
    try {
      const source = join(root, "data");
      const out = join(root, "backup");
      await mkdir(join(source, "postgres"), { recursive: true });
      await writeFile(join(source, "postgres", "stale-pglite"), "synthetic stale bytes");
      await runBackup({ sourceDir: source, outDir: out });
      const manifest = JSON.parse(await readFile(join(out, "manifest.json"), "utf8"));
      assert.notEqual(manifest.database.mode, "embedded", "manifest falsely advertises embedded PGlite");
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
