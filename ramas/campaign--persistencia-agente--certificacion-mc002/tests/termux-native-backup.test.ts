import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile, symlink, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { databaseMode, runBackup, persistenceRoots, assertDisjointBackupPaths } from "../apps/server/src/backup.ts";
import { runTenantBackup } from "../apps/server/src/backup-tenant.ts";
import { existsSync } from "node:fs";
import { registerLocalWriter } from "../apps/server/src/backup-maintenance.ts";
import { verifyBackupInventory } from "../apps/server/src/backup-integrity.ts";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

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
  test("native PostgreSQL is not PGlite: " + label, async () => {
    await withDatabaseUrl(url, () => {
      // index.ts forwards config.databaseUrl to createStore; db.ts selects
      // native pg.Pool whenever this option is present, irrespective of hostname.
      const info = databaseMode();
      assert.equal(info.mode, "external");
      assert.equal(info.engine, "postgres");
      assert.equal(info.transport, label === "Unix socket" ? "unix_socket" : "tcp");
      if (label === "Unix socket") assert.equal(info.host, null);
    });
  });
}

test("no DATABASE_URL means embedded PGlite", async () => {
  await withDatabaseUrl(undefined, () => assert.equal(databaseMode().mode, "embedded"));
});

test("invalid nonempty DSN must not silently become embedded", async () => {
  await withDatabaseUrl("not-a-valid-postgres-dsn", () => {
    assert.throws(databaseMode, /BACKUP_INVALID_DATABASE_URL/);
  });
});

test("socket backup manifest must not claim PGlite recovery", async () => {
  await withDatabaseUrl(cases[0][1], async () => {
    const root = await mkdtemp(join(tmpdir(), "termux-native-backup-"));
    try {
      const source = join(root, "data");
      const out = join(root, "backup");
      await mkdir(join(source, "postgres"), { recursive: true });
      await writeFile(join(source, "postgres", "stale-pglite"), "synthetic stale bytes");
      await writeFile(join(source, "session-signing-key"), "synthetic key");
      const result = await runBackup({ sourceDir: source, outDir: out });
      const manifest = JSON.parse(await readFile(join(out, "manifest.json"), "utf8"));
      assert.equal(manifest.database.mode, "external");
      assert.equal(manifest.database.engine, "postgres");
      assert.equal(manifest.database.transport, "unix_socket");
      assert.equal(manifest.database.coverage, "none");
      assert.equal(manifest.database.dumpIncluded, false);
      assert.equal(result.databaseCoverage, "none");
      assert.equal(existsSync(join(out, "postgres")), false);
      assert.equal(await readFile(join(out, "session-signing-key"), "utf8"), "synthetic key");
      assert.ok(!JSON.stringify(manifest.database).includes("/path/to/socket"));
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});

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

test("global backup preserves each tenant document at its original relative path", async () => {
  await withDocuments(async (source, out) => {
    await runBackup({ sourceDir: source, outDir: out });
    const missing = documents.slice(0, 2).filter(([path]) => !existsSync(join(out, path))).map(([path]) => path);
    assert.deepEqual(missing, [], "global backup omitted tenant document paths");
    for (const [path, content] of documents.slice(0, 2)) {
      assert.equal(await readFile(join(out, path), "utf8"), content);
    }
  });
});

test("global backup manifest counts both tenant files and legacy file", async () => {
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

test("invalid PostgreSQL URL fails before publishing backup", async () => {
  await withDatabaseUrl("https://example.test/db", async () => {
    const root = await mkdtemp(join(tmpdir(), "termux-invalid-backup-"));
    try {
      const out = join(root, "backup");
      await assert.rejects(runBackup({ sourceDir: root, outDir: out }), /BACKUP_INVALID_DATABASE_URL/);
      assert.equal(existsSync(out), false);
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});

test("PGlite filesystem backup declares copied data but not a certified dump", async () => {
  await withDatabaseUrl(undefined, async () => {
    const root = await mkdtemp(join(tmpdir(), "termux-pglite-backup-"));
    try {
      const source = join(root, "data");
      const out = join(root, "backup");
      await mkdir(join(source, "postgres"), { recursive: true });
      await writeFile(join(source, "postgres", "fixture"), "synthetic");
      const result = await runBackup({ sourceDir: source, outDir: out });
      const manifest = JSON.parse(await readFile(join(out, "manifest.json"), "utf8"));
      assert.equal(manifest.database.engine, "pglite");
      assert.equal(manifest.database.coverage, "filesystem_copy");
      assert.equal(manifest.database.dumpIncluded, false);
      assert.equal(result.databaseCoverage, "filesystem_copy");
      assert.equal(await readFile(join(out, "postgres", "fixture"), "utf8"), "synthetic");
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});

test("backup rejects source, ancestor, copied subtree and symlink aliases before writing", async () => {
  await withDatabaseUrl(undefined, async () => {
    const root = await mkdtemp(join(tmpdir(), "termux-overlap-"));
    try {
      const source = join(root, "data");
      await mkdir(join(source, "files"), { recursive: true });
      await writeFile(join(source, "files", "fixture"), "unchanged");
      const alias = join(root, "alias");
      await symlink(join(source, "files"), alias, "dir");
      for (const out of [source, root, join(source, "files", "recursive"), join(alias, "recursive"), join(source, "tenants", "bad")]) {
        await assert.rejects(runBackup({ sourceDir: source, outDir: out }), /BACKUP_PATH_OVERLAP/);
      }
      assert.equal(existsSync(join(source, "manifest.json")), false);
      assert.equal(existsSync(join(source, "files", "recursive")), false);
      assert.equal(await readFile(join(source, "files", "fixture"), "utf8"), "unchanged");
      await assert.rejects(assertDisjointBackupPaths(join(source, "backups", "x"), source), /BACKUP_PATH_OVERLAP/);
      const safe = await runBackup({ dataDir: source });
      assert.equal(await readFile(join(safe.outDir, "files", "fixture"), "utf8"), "unchanged");
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});

test("CLI uses custom DATA_DIR from another cwd, native socket is not a data root", async () => {
  const root = await mkdtemp(join(tmpdir(), "termux-paths-"));
  try {
    const data = join(root, "custom");
    const cwd = join(root, "other");
    const out = join(root, "copy");
    await mkdir(join(data, "files"), { recursive: true });
    await mkdir(cwd);
    await writeFile(join(data, "files", "fixture"), "synthetic");
    const env = { ...process.env, DATA_DIR: data, DATABASE_URL: "", WORKSPACE_MODE: "sample", AGENT_BACKEND: "sample" };
    const tsx = import.meta.resolve("tsx");
    const run = (script: string, args: string[], overrides = {}) => spawnSync(process.execPath,
      ["--import", tsx, fileURLToPath(new URL("../scripts/" + script, import.meta.url)), ...args],
      { cwd, env: { ...env, ...overrides }, encoding: "utf8", timeout: 30000 });
    const copied = run("backup.ts", ["--out", out]);
    assert.equal(copied.status, 0, "backup CLI failed");
    assert.equal(await readFile(join(out, "files", "fixture"), "utf8"), "synthetic");
    const manifest = JSON.parse(await readFile(join(out, "manifest.json"), "utf8"));
    assert.equal(manifest.source, await (await import("node:fs/promises")).realpath(data));
    const nativeRoots = persistenceRoots(data, cases[0][1]);
    assert.equal(nativeRoots.pglite, null);
    assert.equal(nativeRoots.tenants, join(data, "tenants"));
    const status = run("termux-db-status.ts", []);
    assert.equal(status.status, 1);
    const report = JSON.parse(status.stdout);
    assert.equal(report.roots.pglite, "DATA_DIR/postgres");
    assert.equal(report.roots.documents, "DATA_DIR/tenants");
    assert.ok(!status.stdout.includes(data));
    const rejected = run("restore.ts", ["--from", data]);
    assert.notEqual(rejected.status, 0);
    assert.ok(rejected.stderr.includes("BACKUP_PATH_OVERLAP"));
    assert.equal(await readFile(join(data, "files", "fixture"), "utf8"), "synthetic");
    const blockedNative = run("restore.ts", ["--from", out], { DATABASE_URL: cases[0][1] });
    assert.notEqual(blockedNative.status, 0);
    assert.ok(blockedNative.stderr.includes("NATIVE_RESTORE_PENDING_011"));
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("global V2 manifest detects missing and changed documents, preserves tenant separation", async () => {
  await withDocuments(async (source, out) => {
    await mkdir(join(source, "tenants", "empresa-a", "backups"), { recursive: true });
    await writeFile(join(source, "tenants", "empresa-a", "backups", "old"), "never recursive");
    await runBackup({ sourceDir: source, outDir: out });
    const manifest = JSON.parse(await readFile(join(out, "manifest.json"), "utf8"));
    assert.equal(manifest.schema, "GLOBAL_BACKUP_V2");
    assert.equal(manifest.consistency, "not_certified");
    assert.equal(existsSync(join(out, "tenants", "empresa-a", "backups")), false);
    await verifyBackupInventory(out);
    const file = join(out, "tenants", "empresa-a", "files", "a.bin");
    await writeFile(file, "Synthetic A");
    await assert.rejects(verifyBackupInventory(out), /BACKUP_INTEGRITY_MISMATCH/);
    await writeFile(file, "synthetic A");
    await verifyBackupInventory(out);
    await rm(file);
    await assert.rejects(verifyBackupInventory(out), /BACKUP_INTEGRITY_MISMATCH/);
  });
});

test("global backup refuses external symlinks and does not publish manifest", async () => {
  await withDocuments(async (source, out) => {
    await symlink(join(source, "unrelated", "ignore.txt"), join(source, "tenants", "empresa-a", "files", "link"));
    await assert.rejects(runBackup({ sourceDir: source, outDir: out }), /BACKUP_SYMLINK_REJECTED/);
    assert.equal(existsSync(join(out, "manifest.json")), false);
  });
});

test("legacy manifest has no newly certified inventory", async () => {
  const root = await mkdtemp(join(tmpdir(), "termux-legacy-manifest-"));
  try {
    await writeFile(join(root, "manifest.json"), JSON.stringify({ database: { mode: "external" } }));
    await assert.rejects(verifyBackupInventory(root), /BACKUP_UNVERIFIED_MANIFEST/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("backup lock excludes concurrent executions and protects published copy", async () => {
  await withDocuments(async (source, out) => {
    await mkdir(join(source, ".backup-lock"));
    await assert.rejects(runBackup({ sourceDir: source, outDir: out }), /BACKUP_ALREADY_RUNNING/);
    const guard = process.env.TERMUX_BACKUP_GUARD;
    process.env.TERMUX_BACKUP_GUARD = "1";
    try {
      await assert.rejects(registerLocalWriter(source), /BACKUP_MAINTENANCE_ACTIVE/);
      assert.deepEqual(await readdir(join(source, ".backup-writers")), []);
    } finally {
      if (guard === undefined) delete process.env.TERMUX_BACKUP_GUARD;
      else process.env.TERMUX_BACKUP_GUARD = guard;
    }
    await rm(join(source, ".backup-lock"), { recursive: true });
    await runBackup({ sourceDir: source, outDir: out });
    await assert.rejects(runBackup({ sourceDir: source, outDir: out }), /BACKUP_DESTINATION_EXISTS/);
    await verifyBackupInventory(out);
    assert.equal(existsSync(join(source, ".backup-lock")), false);
  });
});

test("automatic retention preserves manual and logical copies", async () => {
  await withDocuments(async (source, out) => {
    await runBackup({ sourceDir: source, outDir: out });
    const auto = await runBackup({ sourceDir: source, automatic: true });
    const manifestFile = join(auto.outDir, "manifest.json");
    const previous = JSON.parse(await readFile(manifestFile, "utf8"));
    const root = join(source, "backups", "automatic");
    const logical = join(root, "2024-01-01T00-00-00-000Z-00000000-0000-0000-0000-000000000001");
    await mkdir(logical);
    const createdAt = "2024-01-01T00:00:00.000Z";
    await writeFile(manifestFile, JSON.stringify({ ...previous, createdAt }));
    await writeFile(join(logical, "manifest.json"), JSON.stringify({
      ...previous, createdAt, database: { ...previous.database, dumpIncluded: true, coverage: "logical_dump" },
    }));
    const replacement = await runBackup({ sourceDir: source, automatic: true, retentionDays: 1 });
    assert.equal(replacement.pruned, 1);
    assert.equal(existsSync(auto.outDir), false);
    assert.equal(existsSync(logical), true);
    await verifyBackupInventory(out);
    await verifyBackupInventory(replacement.outDir);
  });
});

test("interrupting a PostgreSQL dump cleans its staging and preserves the prior backup", { skip: process.platform === "win32" }, async () => {
  await withDocuments(async (source, out) => {
    await runBackup({ sourceDir: source, outDir: out });
    const ready = join(source, "dump-started");
    const tool = join(source, "pg_dump");
    await writeFile(tool, `#!${process.execPath}
const fs = require("node:fs");
if (process.env.BACKUP_UNRELATED_SECRET) process.exit(93);
if (process.argv.includes("--version")) { console.log("pg_dump (PostgreSQL) 18.1"); process.exit(); }
fs.writeFileSync(${JSON.stringify(ready)}, "started");
setInterval(() => {}, 1000);
`, { mode: 0o700 });
    await writeFile(join(source, "pg_restore"), "#!/bin/sh\nprintf '%s\n' 'pg_restore (PostgreSQL) 18.1'\n", { mode: 0o700 });
    const next = join(out, "..", "next");
    const child = spawn(process.execPath, ["--import", import.meta.resolve("tsx"),
      fileURLToPath(new URL("../scripts/backup.ts", import.meta.url)), "--out", next], {
      env: { ...process.env, PATH: source, DATA_DIR: source, DATABASE_URL: cases[0][1],
        BACKUP_UNRELATED_SECRET: "synthetic-not-for-pg-dump", WORKSPACE_MODE: "sample", AGENT_BACKEND: "sample" },
      stdio: "ignore",
    });
    const closed = once(child, "close");
    try {
      for (let i = 0; i < 250 && !existsSync(ready) && child.exitCode === null; i++) await delay(20);
      assert.ok(existsSync(ready), "dump did not enter its cancellable phase");
      assert.ok(child.kill("SIGTERM"));
      assert.deepEqual(await Promise.race([closed, delay(5000, "timeout", { ref: false })]), [1, null]);
      assert.equal(existsSync(next), false);
      assert.equal(existsSync(join(source, ".backup-lock")), false);
      assert.ok(!(await readdir(join(out, ".."))).some(name => name.startsWith(".backup-stage-")));
      await verifyBackupInventory(out);
    } finally {
      if (child.exitCode === null) child.kill("SIGKILL");
      await closed;
    }
  });
});
