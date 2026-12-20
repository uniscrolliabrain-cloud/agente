import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { databaseMode, runBackup } from "../apps/server/src/backup.ts";
import { runTenantBackup } from "../apps/server/src/backup-tenant.ts";
import { existsSync } from "node:fs";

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

const documentPending = process.env.TERMUX_REQUIRE_DOCUMENT_BACKUP === "1" ? false : "Step 009: global backup must preserve tenant document roots";
const documents = [
  ["tenants/empresa-a/files/a.bin", "synthetic A"],
  ["tenants/empresa-b/files/b.bin", "synthetic B distinct"],
  ["files/legacy.txt", "legacy"],
  ["unrelated/ignore.txt", "not backup content"],
] as const;

async function withDocuments(fn: (source: string, out: string) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), "termux-doc-backup-"));
  try {
    const source = join(root, "data");
    for (const [path, content] of documents) {
      await mkdir(join(source, path, ".."), { recursive: true });
      await writeFile(join(source, path), content);
    }
    await withDatabaseUrl(undefined, () => fn(source, join(root, "backup")));
  } finally { await rm(root, { recursive: true, force: true }); }
}

test("global backup preserves each tenant document at its original relative path", { todo: documentPending }, async () => {
  await withDocuments(async (source, out) => {
    await runBackup({ sourceDir: source, outDir: out });
    const missing = documents.slice(0, 2).filter(([path]) => !existsSync(join(out, path))).map(([path]) => path);
    assert.deepEqual(missing, [], "global backup omitted tenant document paths");
    for (const [path, content] of documents.slice(0, 2)) {
      assert.equal(await readFile(join(out, path), "utf8"), content);
    }
  });
});

test("global backup manifest counts both tenant files and legacy file", { todo: documentPending }, async () => {
  await withDocuments(async (source, out) => {
    await runBackup({ sourceDir: source, outDir: out });
    const manifest = JSON.parse(await readFile(join(out, "manifest.json"), "utf8"));
    const expected = documents.slice(0, 3).reduce((sum, [, content]) => sum + Buffer.byteLength(content), 0);
    assert.equal(manifest.bytes, expected, "global manifest byte count omits tenant documents");
  });
});

test("global backup retains legacy files and excludes unrelated root", async () => {
  await withDocuments(async (source, out) => {
    await runBackup({ sourceDir: source, outDir: out });
    assert.equal(await readFile(join(out, "files", "legacy.txt"), "utf8"), "legacy");
    assert.equal(existsSync(join(out, "unrelated")), false);
  });
});

test("tenant backup retains its own files and excludes other tenant and legacy roots", async () => {
  await withDocuments(async (source) => {
    for (const [tenantId, name, content, other] of [
      ["empresa-a", "a.bin", "synthetic A", "b.bin"],
      ["empresa-b", "b.bin", "synthetic B distinct", "a.bin"],
    ]) {
      const result = await runTenantBackup({ dataDir: source, tenantId });
      assert.equal(await readFile(join(result.outDir, "files", name), "utf8"), content);
      assert.equal(existsSync(join(result.outDir, "files", other)), false);
      assert.equal(existsSync(join(result.outDir, "files", "legacy.txt")), false);
      assert.equal(existsSync(join(result.outDir, "tenants")), false);
      const manifest = JSON.parse(await readFile(join(result.outDir, "manifest.json"), "utf8"));
      assert.equal(manifest.tenantId, tenantId);
      assert.deepEqual(manifest.inventory.map((entry: { path: string }) => entry.path), ["files/", "files/" + name]);
      assert.equal(result.bytes, Buffer.byteLength(content));
    }
  });
});
