import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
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
  } finally { await f.close(); }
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
