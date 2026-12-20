import assert from "node:assert/strict";
import { createApp } from "../apps/server/src/app.ts";
import { createStore } from "../apps/server/src/db.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { testConfig } from "./helpers/config.ts";
import { restoreIsolated } from "../apps/server/src/restore-isolated.ts";
import { verifyBackupInventory } from "../apps/server/src/backup-integrity.ts";
import { createHash } from "node:crypto";
import { readFile, mkdtemp, rm, mkdir, stat, readdir, writeFile, cp, rename, symlink, truncate } from "node:fs/promises";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { test, after } from "node:test";
import { inspectPostgres, termuxDbStatus } from "../scripts/termux-db-status.ts";
import { Client } from "pg";
import { createTermuxFixture, fixtureUrl, tenantA, tenantB, message, fileHash, fileBytes } from "./helpers/termux-persistence.ts";

test("Termux fixture refuses missing and non-fixture PostgreSQL destinations", () => {
  for (const raw of ["", "postgresql://postgres:local-fixture-only@127.0.0.1:55432/other",
    "postgresql://postgres:local-fixture-only@remote.example:55432/agntia_termux_fixture",
    "postgresql://postgres:local-fixture-only@127.0.0.1:55432/agntia_termux_fixture?host=/tmp"]) {
    assert.throws(() => fixtureUrl(raw), /dedicated synthetic/);
  }
});

// Only the dedicated workflow requires a database. The standard unit job also sets CI=true.
const enabled = process.env.TERMUX_PERSISTENCE_FIXTURE_REQUIRED === "1" ||
  process.env.TERMUX_PERSISTENCE_FIXTURE_URL !== undefined;
let retainedFixture: Awaited<ReturnType<typeof createTermuxFixture>> | undefined;
after(async () => { await retainedFixture?.close(); });
test("Termux PostgreSQL fixture: identity, conversation and file are readable", { skip: !enabled }, async () => {
  const f = await createTermuxFixture();
  try {
    const me = await f.request("/api/auth/me");
    assert.equal(me.status, 200);
    const identity = await me.json() as { id: string; tenantId: string; companies: { tenantId: string }[] };
    assert.equal(identity.id, f.owner.id);
    assert.equal(identity.tenantId, tenantA);
    assert.equal(f.membership.role, "owner");
    assert.deepEqual(identity.companies.map(c => c.tenantId), [tenantA]);
    const thread = await f.request("/api/threads/" + f.thread.id);
    assert.equal(thread.status, 200);
    assert.deepEqual((await thread.json() as { messages: unknown[] }).messages, [message]);
    const metadata = await f.db.get<{ id: string; size: number; name: string }>(tenantA + ":" + f.owner.id, "files", f.file.id);
    assert.equal(metadata?.id, f.file.id);
    assert.equal(metadata?.size, fileBytes.length);
    assert.equal(metadata?.name, "synthetic.png");
    const bytes = await readFile(join(f.dataDir, "tenants", tenantA, "files", f.file.id + ".bin"));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), fileHash);
    const downloaded = await f.request("/api/files/" + f.file.id + "/content");
    assert.equal(downloaded.status, 200);
    assert.equal(createHash("sha256").update(Buffer.from(await downloaded.arrayBuffer())).digest("hex"), fileHash);
    assert.ok(await f.db.get("system", "tenant-membership", tenantB));
    assert.equal((await f.post("/api/auth/switch-tenant", { tenantId: tenantB })).status, 403);
    for (const path of ["/api/auth/me", "/api/threads/" + f.thread.id, "/api/files/" + f.file.id + "/content"]) {
      assert.equal((await f.request(path, { headers: { "X-Tenant-Id": tenantB } })).status, 403);
    }
  } finally { await f.stop(); retainedFixture = f; }
});

test("Termux diagnostic reports missing and invalid DSNs without secrets", async () => {
  assert.deepEqual(await inspectPostgres(), { status: "unconfigured" });
  assert.deepEqual(await inspectPostgres("invalid-secret-dsn"), { status: "invalid_configuration" });
});

test("Termux diagnostic reads PostgreSQL using restricted role without changing schema", { skip: !enabled }, async () => {
  const url = fixtureUrl();
  const admin = new Client({ connectionString: url });
  await admin.connect();
  try {
    await admin.query("CREATE ROLE termux_status_reader LOGIN PASSWORD 'status-fixture-only'");
    await admin.query("GRANT CONNECT ON DATABASE agntia_termux_fixture TO termux_status_reader");
    const snapshot = async () => (await admin.query(`
      SELECT n.nspname, c.relname, c.relkind, a.attname, a.atttypid, a.attnotnull
      FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      LEFT JOIN pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped
      WHERE n.nspname='public' ORDER BY 1,2,3,4
    `)).rows;
    const before = await snapshot();
    const restricted = new URL(url);
    restricted.username = "termux_status_reader";
    restricted.password = "status-fixture-only";
    const previous = process.env.DATABASE_URL;
    let result: Awaited<ReturnType<typeof termuxDbStatus>>;
    try {
      process.env.DATABASE_URL = restricted.toString();
      result = await termuxDbStatus();
    } finally {
      if (previous === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = previous;
    }
    assert.equal(result.status, "ok");
    if (result.status !== "ok") assert.fail("Diagnostic unavailable");
    assert.equal(result.transport, "tcp");
    assert.equal(result.readOnly, true);
    assert.ok([17, 18].includes(Math.floor(result.versionNumber / 10000)));
    assert.ok(BigInt(result.databaseBytes) > 0n);
    assert.ok(result.extensions.includes("plpgsql"));
    assert.deepEqual(await snapshot(), before);
    const serialized = JSON.stringify(result);
    for (const secret of [restricted.toString(), restricted.username, restricted.password, "127.0.0.1", "agntia_termux_fixture"])
      assert.ok(!serialized.includes(secret));
  } finally { await admin.end(); }
});

test("explicit CLI produces readable full PostgreSQL custom dump", { skip: !enabled }, async () => {
  const url = fixtureUrl();
  const root = await mkdtemp(join(tmpdir(), "termux-dump-test-"));
  try {
    const data = join(root, "data");
    await mkdir(data);
    const out = join(root, "backup");
    const script = fileURLToPath(new URL("../scripts/backup.ts", import.meta.url));
    const env = { ...process.env, DATA_DIR: data, DATABASE_URL: url, WORKSPACE_MODE: "sample", AGENT_BACKEND: "sample" };
    const run = (destination: string, overrides: NodeJS.ProcessEnv = {}, extra: string[] = []) => spawnSync(process.execPath,
      ["--import", import.meta.resolve("tsx"), script, "--out", destination, ...extra],
      { env: { ...env, ...overrides }, encoding: "utf8", timeout: 60000 });
    const good = run(out);
    assert.equal(good.status, 0, "dump CLI failed");
    const manifest = JSON.parse(await readFile(join(out, "manifest.json"), "utf8"));
    assert.equal(manifest.database.coverage, "logical_dump");
    assert.equal(manifest.database.dumpIncluded, true);
    const file = join(out, "database.dump");
    assert.equal(manifest.database.dump.bytes, (await stat(file)).size);
    assert.equal(manifest.database.dump.sha256, createHash("sha256").update(await readFile(file)).digest("hex"));
    await verifyBackupInventory(out);
    const list = spawnSync("pg_restore", ["--list", file], { encoding: "utf8" });
    assert.equal(list.status, 0);
    assert.match(list.stdout, /TABLE DATA public records/);
    const content = spawnSync("pg_restore", ["--data-only", "--file=-", file], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    assert.equal(content.status, 0);
    assert.ok(content.stdout.includes("Synthetic recovery conversation"));
    const badUrl = new URL(url); badUrl.password = "synthetic-wrong-password";
    const bad = run(join(root, "bad"), { DATABASE_URL: badUrl.toString() });
    assert.notEqual(bad.status, 0);
    assert.match(bad.stderr, /BACKUP_TOOL_FAILED:pg_dump/);
    assert.ok(!bad.stderr.includes(badUrl.password) && !bad.stderr.includes(badUrl.toString()));
    await assert.rejects(stat(join(root, "bad", "manifest.json")), { code: "ENOENT" });
    const missing = run(join(root, "missing"), { PATH: join(root, "missing-bin") });
    assert.notEqual(missing.status, 0);
    assert.match(missing.stderr, /BACKUP_TOOL_UNAVAILABLE:pg_dump/);
    assert.equal((await stat(file)).size, manifest.database.dump.bytes);
    assert.ok(!(await readdir(root)).some(name => name.startsWith(".backup-stage-")));
    const guarded = { TERMUX_BACKUP_GUARD: "1" };
    await mkdir(join(data, ".backup-writers"));
    await mkdir(join(data, ".backup-writers", "synthetic-active"));
    const blocked = run(join(root, "blocked"), guarded, ["--maintenance"]);
    assert.notEqual(blocked.status, 0);
    assert.match(blocked.stderr, /BACKUP_WRITERS_ACTIVE/);
    await rm(join(data, ".backup-writers", "synthetic-active"), { recursive: true });
    const connection = new Client({ connectionString: url });
    await connection.connect();
    try {
      const active = run(join(root, "sql-active"), guarded, ["--maintenance"]);
      assert.notEqual(active.status, 0);
      assert.match(active.stderr, /BACKUP_SQL_WRITERS_UNVERIFIED/);
    } finally { await connection.end(); }
    const retry = join(root, "retry");
    const retried = run(retry, guarded, ["--maintenance"]);
    assert.equal(retried.status, 0, "maintenance retry failed");
    await verifyBackupInventory(retry);
    await verifyBackupInventory(out);
    const receipt = JSON.parse(await readFile(join(retry, "manifest.json"), "utf8"));
    assert.equal(receipt.maintenance, "local_guard_and_sql_census_passed");
    assert.equal(receipt.consistency, "not_certified");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("isolated native restore plans and restores without touching origin", { skip: !enabled }, async () => {
  const sourceUrl = fixtureUrl();
  const targetUrl = new URL(sourceUrl);
  targetUrl.pathname = "/agntia_restore_fixture";
  const root = await mkdtemp(join(tmpdir(), "termux-restore-"));
  const source = new Client({ connectionString: sourceUrl });
  const destination = new Client({ connectionString: targetUrl.toString() });
  const active = join(root, "active");
  const target = join(root, "restored");
  const backup = join(root, "backup");
  try {
    await mkdir(join(active, "files"), { recursive: true });
    await writeFile(join(active, "files", "sample"), "original bytes");
    await source.connect();
    const before = (await source.query("SELECT count(*)::integer AS n FROM public.records")).rows[0].n;
    // CI exposes 55432 while the service listens on 5432. The plan must
    // accept this authenticated forwarded connection without weakening database isolation.
    const internalPort = (await source.query("SHOW port")).rows[0].port;
    assert.ok(/^\d+$/.test(internalPort));
    assert.ok(before > 0);
    const script = fileURLToPath(new URL("../scripts/backup.ts", import.meta.url));
    const dumped = spawnSync(process.execPath, ["--import", import.meta.resolve("tsx"), script, "--out", backup], {
      env: { ...process.env, DATA_DIR: active, DATABASE_URL: sourceUrl, WORKSPACE_MODE: "sample", AGENT_BACKEND: "sample" }, encoding: "utf8", timeout: 60000
    });
    assert.equal(dumped.status, 0, "fixture dump failed");
    const options = { from: backup, activeDataDir: active, activeDatabaseUrl: sourceUrl,
      targetDataDir: target, targetDatabaseUrl: targetUrl.toString(), execute: false };
    const plan = await restoreIsolated(options);
    assert.equal(plan.available, false);
    await assert.rejects(stat(target), { code: "ENOENT" });
    await assert.rejects(restoreIsolated({ ...options, targetDatabaseUrl: sourceUrl }), /RESTORE_DISTINCT_DATABASE_REQUIRED/);
    await assert.rejects(restoreIsolated({ ...options, targetDataDir: active }), /BACKUP_PATH_OVERLAP/);
    await assert.rejects(restoreIsolated({ ...options, from: active }), { code: "ENOENT" });
    const result = await restoreIsolated({ ...options, execute: true });
    assert.equal(result.available, true);
    await destination.connect();
    assert.equal((await destination.query("SELECT count(*)::integer AS n FROM public.records")).rows[0].n, before);
    assert.equal((await source.query("SELECT count(*)::integer AS n FROM public.records")).rows[0].n, before);
    assert.equal(await readFile(join(target, "files", "sample"), "utf8"), "original bytes");
    assert.equal(await readFile(join(active, "files", "sample"), "utf8"), "original bytes");
    await verifyBackupInventory(backup);
    // Adversarial copies are independent of the original backup.
    const faultUrl = new URL(sourceUrl); faultUrl.pathname = "/agntia_restore_fault";
    const retryUrl = new URL(sourceUrl); retryUrl.pathname = "/agntia_restore_retry";
    const badOptions = { ...options, targetDatabaseUrl: faultUrl.toString(), targetDataDir: join(root, "bad-target"), execute: true };
    for (const kind of ["truncated", "modified", "traversal", "symlink"]) {
      const bad = join(root, kind);
      await cp(backup, bad, { recursive: true });
      if (kind === "truncated") await truncate(join(bad, "database.dump"), 16);
      if (kind === "modified") await writeFile(join(bad, "files", "sample"), "modified bytes");
      if (kind === "traversal") {
        const manifestFile = join(bad, "manifest.json");
        const manifest = JSON.parse(await readFile(manifestFile, "utf8"));
        manifest.inventory[0].path = "../outside";
        await writeFile(manifestFile, JSON.stringify(manifest));
      }
      if (kind === "symlink") {
        await rm(join(bad, "files", "sample"));
        await symlink(join(active, "files", "sample"), join(bad, "files", "sample"));
      }
      await assert.rejects(restoreIsolated({ ...badOptions, from: bad }), /BACKUP_(INTEGRITY_MISMATCH|INVALID_RELATIVE_PATH|SYMLINK_REJECTED)/);
      await assert.rejects(stat(badOptions.targetDataDir), { code: "ENOENT" });
    }
    const moved = join(root, "moved-target");
    await assert.rejects(restoreIsolated(badOptions, async phase => {
      if (phase === "before_sql") {
        await rename(badOptions.targetDataDir, moved);
        await mkdir(badOptions.targetDataDir);
        await writeFile(join(badOptions.targetDataDir, "sentinel"), "foreign");
      }
    }), /RESTORE_DESTINATION_CHANGED/);
    assert.deepEqual(await readdir(badOptions.targetDataDir), ["sentinel"]);
    assert.equal(await readFile(join(badOptions.targetDataDir, "sentinel"), "utf8"), "foreign");
    assert.ok((await readdir(moved)).includes(".restore-incomplete"));
    const failed = { ...badOptions, targetDataDir: join(root, "failed") };
    await assert.rejects(restoreIsolated(failed, async phase => {
      if (phase === "after_sql") throw Error("SYNTHETIC_AFTER_SQL_FAILURE");
    }), /SYNTHETIC_AFTER_SQL_FAILURE/);
    const failure = JSON.parse(await readFile(join(failed.targetDataDir, ".restore-failed"), "utf8"));
    assert.deepEqual(failure, { available: false, phase: "after_sql", sqlRestored: true, retry: "new_empty_database_and_new_directory" });
    await assert.rejects(stat(join(failed.targetDataDir, ".restore-ready")), { code: "ENOENT" });
    await assert.rejects(restoreIsolated({ ...failed, targetDataDir: join(root, "bad-retry") }), /RESTORE_DATABASE_NOT_EMPTY/);
    const retried = { ...failed, targetDatabaseUrl: retryUrl.toString(), targetDataDir: join(root, "clean-retry") };
    assert.equal((await restoreIsolated(retried)).available, true);
    assert.equal(await readFile(join(retried.targetDataDir, "files", "sample"), "utf8"), "original bytes");
    assert.ok(!(await readdir(root)).some(name => name.startsWith(".restore-stage-")));
    assert.equal((await source.query("SELECT count(*)::integer AS n FROM public.records")).rows[0].n, before);
    assert.equal((await destination.query("SELECT count(*)::integer AS n FROM public.records")).rows[0].n, before);
    assert.equal(await readFile(join(target, "files", "sample"), "utf8"), "original bytes");
    await verifyBackupInventory(backup);
    await assert.rejects(restoreIsolated({ ...options, targetDataDir: join(root, "another") }), /RESTORE_DATABASE_NOT_EMPTY/);
    await assert.rejects(restoreIsolated(options), /RESTORE_DESTINATION_EXISTS/);
  } finally { await destination.end(); await source.end(); await rm(root, { recursive: true, force: true }); }
});

test("restored fixture recovers original identity, membership, thread and document through API", { skip: !enabled }, async () => {
  const f = retainedFixture;
  assert.ok(f, "source fixture must have been seeded");
  const sourceUrl = fixtureUrl();
  const targetUrl = new URL(sourceUrl);
  targetUrl.pathname = "/agntia_restore_identity";
  const root = await mkdtemp(join(tmpdir(), "termux-identity-restore-"));
  const backup = join(root, "backup");
  const target = join(root, "target");
  const source = new Client({ connectionString: sourceUrl });
  let db: Awaited<ReturnType<typeof createStore>> | undefined;
  let app: Awaited<ReturnType<typeof createApp>> | undefined;
  const snapshot = async () => (await source.query("SELECT owner,kind,id,data FROM public.records ORDER BY owner,kind,id")).rows;
  try {
    await source.connect();
    const before = await snapshot();
    const script = fileURLToPath(new URL("../scripts/backup.ts", import.meta.url));
    const dumped = spawnSync(process.execPath, ["--import", import.meta.resolve("tsx"), script, "--out", backup], {
      env: { ...process.env, DATA_DIR: f.dataDir, DATABASE_URL: sourceUrl, WORKSPACE_MODE: "sample", AGENT_BACKEND: "sample" },
      encoding: "utf8", timeout: 60000
    });
    assert.equal(dumped.status, 0, "identity fixture dump failed");
    const result = await restoreIsolated({ from: backup, activeDataDir: f.dataDir, activeDatabaseUrl: sourceUrl,
      targetDataDir: target, targetDatabaseUrl: targetUrl.toString(), execute: true });
    assert.equal(result.available, true);
    // Inspect the restored rows before createStore can initialize anything.
    const raw = new Client({ connectionString: targetUrl.toString() });
    await raw.connect();
    try { assert.deepEqual((await raw.query("SELECT owner,kind,id,data FROM public.records ORDER BY owner,kind,id")).rows, before); }
    finally { await raw.end(); }
    db = await createStore({ databaseUrl: targetUrl.toString(), dataDir: target });
    const config = testConfig({ dataDir: target, databaseUrl: targetUrl.toString(), encryptionKey: "synthetic-fixture-key-only-013" });
    const users = new UserService(db);
    const tenants = new TenantService(db, config);
    assert.equal((await users.getById(f.owner.id))?.email, f.owner.email);
    assert.equal((await tenants.findMembership(f.owner.id, tenantA))?.role, "owner");
    assert.equal(await tenants.findMembership(f.owner.id, tenantB), null);
    assert.ok(await db.get("system", "tenant-membership", tenantB));
    app = await createApp(db, config);
    // Only the in-process app is mounted: no agent.start(), listeners or network.
    const login = await app.app.request("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: f.owner.email, password: "synthetic-password-002" })
    });
    assert.equal(login.status, 200);
    const session = await login.json() as { token: string; user: { id: string } };
    assert.equal(session.user.id, f.owner.id);
    const request = (path: string, extra: Record<string,string> = {}) => app!.app.request(path, {
      headers: { Authorization: "Bearer " + session.token, ...extra }
    });
    const identity = await request("/api/auth/me");
    assert.equal(identity.status, 200);
    const me = await identity.json() as { id: string; tenantId: string; companies: { tenantId: string }[] };
    assert.equal(me.id, f.owner.id);
    assert.equal(me.tenantId, tenantA);
    assert.deepEqual(me.companies.map(company => company.tenantId), [tenantA]);
    const thread = await request("/api/threads/" + f.thread.id);
    assert.equal(thread.status, 200);
    const threadBody = await thread.json() as { id: string; messages: unknown[] };
    assert.equal(threadBody.id, f.thread.id);
    assert.deepEqual(threadBody.messages, [message]);
    const metadata = await db.get<{ id: string; name: string; size: number }>(tenantA + ":" + f.owner.id, "files", f.file.id);
    assert.equal(metadata?.id, f.file.id);
    assert.equal(metadata?.name, f.file.name);
    assert.equal(metadata?.size, f.file.size);
    const documentPath = join(target, "tenants", tenantA, "files", f.file.id + ".bin");
    const assertDocument = async () => {
      const response = await request("/api/files/" + f.file.id + "/content");
      assert.equal(response.status, 200);
      assert.equal(createHash("sha256").update(Buffer.from(await response.arrayBuffer())).digest("hex"), fileHash);
    };
    await assertDocument();
    for (const path of ["/api/auth/me", "/api/threads/" + f.thread.id, "/api/files/" + f.file.id + "/content"]) {
      assert.equal((await request(path, { "X-Tenant-Id": tenantB })).status, 403);
    }
    const switched = await app.app.request("/api/auth/switch-tenant", { method: "POST",
      headers: { Authorization: "Bearer " + session.token, "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId: tenantB }) });
    assert.equal(switched.status, 403);
    // Negative controls only mutate the disposable restored target.
    await writeFile(documentPath, "wrong synthetic bytes");
    await assert.rejects(assertDocument, { name: "AssertionError" });
    await writeFile(documentPath, fileBytes);
    await assertDocument();
    const ownerScope = tenantA + ":" + f.owner.id;
    await db.remove(ownerScope, "files", f.file.id);
    assert.equal(await db.get(ownerScope, "files", f.file.id), null);
    await assert.rejects(assertDocument, { name: "AssertionError" });
    await db.put(ownerScope, "files", metadata!);
    await assertDocument();
    assert.deepEqual(await snapshot(), before);
    assert.equal(createHash("sha256").update(await readFile(join(f.dataDir, "tenants", tenantA, "files", f.file.id + ".bin"))).digest("hex"), fileHash);
    await verifyBackupInventory(backup);
  } finally {
    try { await app?.agent.stop(); }
    finally { try { await db?.close(); } finally { await source.end(); await rm(root, { recursive: true, force: true }); } }
  }
});
