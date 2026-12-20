import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { testConfig } from "./config.ts";

export const tenantA = "termux-fixture-a";
export const tenantB = "termux-fixture-b";
export const message = { id: "termux-fixture-message", role: "user", content: "Synthetic recovery conversation" };
export const fileBytes = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aP1sAAAAASUVORK5CYII=", "base64");
export const fileHash = createHash("sha256").update(fileBytes).digest("hex");

export function fixtureUrl(raw = process.env.TERMUX_PERSISTENCE_FIXTURE_URL): string {
  assert.equal(raw, "postgresql://postgres:local-fixture-only@127.0.0.1:55432/agntia_termux_fixture",
    "Explicit dedicated synthetic PostgreSQL fixture URL required");
  return raw!;
}

export async function createTermuxFixture() {
  const databaseUrl = fixtureUrl();
  const dataDir = await mkdtemp(join(tmpdir(), "agntia-termux-fixture-"));
  let db: Awaited<ReturnType<typeof createStore>> | undefined;
  let server: Awaited<ReturnType<typeof createApp>> | undefined;
  async function stop() {
    try { await server?.agent.stop(); }
    finally { try { await db?.close(); } finally { server = undefined; db = undefined; } }
  }
  async function close() {
    try { await stop(); } finally { await rm(dataDir, { recursive: true, force: true }); }
  }
  try {
    db = await createStore({ databaseUrl, dataDir });
    assert.equal(db.backend, "postgres");
    const config = testConfig({ dataDir });
    const owner = await new UserService(db).create({
      email: "termux-fixture@example.test", password: "synthetic-password-002",
      name: "Synthetic owner", role: "admin",
    });
    const tenants = new TenantService(db, config);
    await db.put("system", "tenant-membership", { id: tenantA, tenantId: tenantA, displayName: "Synthetic A" });
    await db.put("system", "tenant-membership", { id: tenantB, tenantId: tenantB, displayName: "Synthetic B" });
    await tenants.setMembership(owner.id, tenantA);
    const membership = await tenants.addMembership(owner.id, tenantA, "owner");
    server = await createApp(db, config);
    const login = await server.app.request("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: owner.email, password: "synthetic-password-002" }),
    });
    assert.equal(login.status, 200, await login.clone().text());
    const session = await login.json() as { token: string };
    const headers = { Authorization: "Bearer " + session.token };
    const request = (path: string, init: RequestInit = {}) =>
      server!.app.request(path, { ...init, headers: { ...headers, ...init.headers } });
    const post = (path: string, body: unknown) => request(path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const created = await post("/api/threads", { title: "Synthetic recovery thread" });
    assert.equal(created.status, 201, await created.clone().text());
    const thread = await created.json() as { id: string };
    const appended = await post("/api/threads/" + thread.id + "/messages", { messages: [message] });
    assert.equal(appended.status, 200, await appended.clone().text());
    const form = new FormData();
    form.set("file", new File([new Uint8Array(fileBytes)], "synthetic.png", { type: "image/png" }));
    const uploaded = await request("/api/files", { method: "POST", body: form });
    assert.equal(uploaded.status, 201, await uploaded.clone().text());
    const file = await uploaded.json() as { id: string; size: number; name: string };
    return { db, dataDir, owner, membership, thread, file, request, post, stop, close };
  } catch (error) { await close(); throw error; }
}
