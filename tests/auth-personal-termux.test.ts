import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { serve } from "@hono/node-server";
import { createApp } from "../apps/server/src/app.ts";
import { readConfig } from "../apps/server/src/config.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";

const origin = "http://127.0.0.1:5173";
const launchKey = "a".repeat(64);

test("personal mode is rejected outside development and on a public bind", () => {
  const values = {
    NODE_ENV: "production",
    WORKSPACE_MODE: "sample",
    HOST: "127.0.0.1",
    PORT: "8787",
    PUBLIC_API_URL: "http://127.0.0.1:8787",
    ALLOWED_ORIGINS: origin,
    AUTH_PROVIDER: "session",
    AGNTIA_PERSONAL_EMAIL: "local@example.test",
    AGNTIA_PERSONAL_LAUNCH_KEY: launchKey,
    AGNTIA_PERSONAL_TENANT: "agntia",
  };
  const previous = Object.keys(values).map(name => [name, process.env[name]] as const);
  try {
    Object.assign(process.env, values);
    assert.throws(readConfig, /loopback development/);
    process.env.NODE_ENV = "development";
    process.env.HOST = "0.0.0.0";
    assert.throws(readConfig, /loopback/);
    process.env.HOST = "127.0.0.1";
    assert.deepEqual(readConfig().personalSession, { email: values.AGNTIA_PERSONAL_EMAIL, launchKey, tenantId: "agntia" });
    process.env.AGNTIA_PERSONAL_TENANT = "system";
    assert.throws(readConfig, /Invalid personal tenant/);
  } finally {
    for (const [name, value] of previous) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test("loopback launch reuses the active account and issues a revocable scoped session", async () => {
  const dir = await mkdtemp(join(tmpdir(), "agente-personal-"));
  const db = await createStore({ dataDir: join(dir, "db") });
  const users = new UserService(db);
  let app: Awaited<ReturnType<typeof createApp>> | undefined;
  const server = serve({
    hostname: "127.0.0.1", port: 0,
    fetch: (req, env) => app!.app.fetch(req, env),
  });
  await once(server, "listening");
  const addr = server.address();
  assert.ok(addr && typeof addr !== "string");
  const base = `http://127.0.0.1:${addr.port}`;
  try {
    const owner = await users.create({ email: "local@example.test", password: "fixture-password", name: "Local", role: "admin" });
    const config = testConfig({
      dataDir: dir, port: addr.port, publicUrl: base, allowedOrigins: [origin],
      personalSession: { email: owner.email, launchKey, tenantId: "agntia" },
    });
    const tenants = new TenantService(db, config);
    await tenants.setMembership(owner.id, "termux-business");
    await tenants.addMembership(owner.id, "termux-business", "owner");
    app = await createApp(db, config);
    const launch = (headers: Record<string, string>) => fetch(base + "/api/auth/personal", { method: "POST", headers });
    assert.equal((await launch({ Origin: origin })).status, 401);
    assert.equal((await launch({ Origin: origin, Authorization: "Bearer " + "b".repeat(64) })).status, 401);
    assert.equal((await launch({ Authorization: "Bearer " + launchKey })).status, 403);
    assert.equal((await launch({ Origin: "https://example.test", Authorization: "Bearer " + launchKey })).status, 403);
    assert.equal((await launch({ Origin: origin, Authorization: "Bearer " + launchKey, "X-Forwarded-Host": "example.test" })).status, 403);
    const credentials = { Origin: origin, Authorization: "Bearer " + launchKey };
    assert.equal((await launch(credentials)).status, 403);
    await tenants.addMembership(owner.id, "agntia", "owner");
    const launched = await launch(credentials);
    assert.equal(launched.status, 200);
    const session = await launched.json() as { token: string; mode: string; user: { id: string; tenantId: string } };
    assert.equal(session.user.id, owner.id);
    assert.equal(session.mode, "sample");
    assert.equal(session.user.tenantId, "agntia");
    assert.equal((await users.list()).length, 1);
    const authorization = { Authorization: "Bearer " + session.token };
    const me = await fetch(base + "/api/auth/me", { headers: authorization });
    assert.equal(me.status, 200);
    const authenticated = await me.json() as { id: string; tenantId: string; companies: Array<{ tenantId: string }> };
    assert.deepEqual({ id: authenticated.id, tenantId: authenticated.tenantId }, { id: owner.id, tenantId: "agntia" });
    assert.deepEqual(authenticated.companies.map(company => company.tenantId), ["agntia"]);
    const foreign = await fetch(base + "/api/auth/me", { headers: { ...authorization, "X-Tenant-Id": "termux-business" } });
    assert.equal(foreign.status, 403);
    const switchCompany = await fetch(base + "/api/auth/switch-tenant", {
      method: "POST",
      headers: { ...authorization, "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId: "termux-business" }),
    });
    assert.equal(switchCompany.status, 403);
    assert.equal((await fetch(base + "/api/admin/tenants", { headers: authorization })).status, 403);
    assert.equal((await fetch(base + "/api/admin/tenants/termux-business/workspace", { headers: authorization })).status, 403);
    const initialize = await fetch(base + "/api/company/notebook/initialize-agntia", { method: "POST", headers: authorization });
    assert.equal(initialize.status, 200);
    assert.deepEqual(await initialize.json(), { tenantId: "agntia", created: 64, existing: 0 });
    await tenants.removeMembership(owner.id, "agntia");
    assert.equal((await fetch(base + "/api/auth/me", { headers: authorization })).status, 403);
    await users.update(owner.id, { active: false });
    assert.equal((await launch({ Origin: origin, Authorization: "Bearer " + launchKey })).status, 403);
    assert.equal((await fetch(base + "/api/auth/me", { headers: authorization })).status, 403);
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
    await app?.agent.stop();
    await db.close();
    await rm(dir, { recursive: true, force: true });
  }
});
