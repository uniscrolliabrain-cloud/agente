import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { createTermuxFixture, fixtureUrl, tenantA, tenantB, message, fileHash, fileBytes } from "./helpers/termux-persistence.ts";

test("Termux fixture refuses missing and non-fixture PostgreSQL destinations", () => {
  for (const raw of ["", "postgresql://postgres:local-fixture-only@127.0.0.1:55432/other",
    "postgresql://postgres:local-fixture-only@remote.example:55432/agntia_termux_fixture",
    "postgresql://postgres:local-fixture-only@127.0.0.1:55432/agntia_termux_fixture?host=/tmp"]) {
    assert.throws(() => fixtureUrl(raw), /dedicated synthetic/);
  }
});

const enabled = process.env.CI === "true" || process.env.TERMUX_PERSISTENCE_FIXTURE_URL !== undefined;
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
