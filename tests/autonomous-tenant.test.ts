// Comprueba que una instalación autónoma usa solo su empresa autorizada.
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../apps/server/src/app.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";
import { GuardrailService } from "../apps/server/src/engine/guardrails/service.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { provisionCompany } from "../scripts/lib/provision-company.ts";

const databaseUrl = process.env.AUTONOMOUS_TEST_POSTGRES_URL;
if (databaseUrl) {
  const target = new URL(databaseUrl);
  assert.equal(target.hostname, "127.0.0.1");
  assert.equal(target.pathname, "/agntia_autonomous_fixture");
}

test("la empresa fija se aplica aunque el usuario pertenezca a dos", async t => {
  const dataDir = await mkdtemp(join(tmpdir(), "agntia-autonoma-"));
  const db = await createStore({ databaseUrl, dataDir: join(dataDir, "db") });
  let server: Awaited<ReturnType<typeof createApp>> | undefined;
  t.after(async () => { await server?.agent.stop(); await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const users = new UserService(db);
  const credentials = { email: "owner@instalacion.test", password: "ensayo-autonomo-local-9" };
  const outsider = { email: "outside@instalacion.test", password: "ensayo-autonomo-local-9" };
  const owner = await users.create({ ...credentials, role: "admin", name: "Propietario de ensayo" });
  const guest = await users.create({ ...outsider, role: "user", name: "Otra empresa" });
  const shared = new TenantService(db, testConfig());
  for (const id of ["empresa-a", "empresa-b"]) {
    await db.put("system", "tenant-membership", { id, tenantId: id });
    await shared.addMembership(owner.id, id, "owner");
  }
  await shared.addMembership(guest.id, "empresa-b", "owner");
  await shared.setMembership(owner.id, "empresa-b");
  const config = { ...testConfig({ dataDir }), autonomousTenant: "empresa-a" };
  server = await createApp(db, config);
  const app = server.app;
  const post = (path: string, value: unknown, token?: string) => app.request(path, {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(value),
  });
  const login = await post("/api/auth/login", credentials);
  assert.equal(login.status, 200);
  const { token, user } = await login.json() as { token: string; user: { tenantId: string } };
  assert.equal(user.tenantId, "empresa-a");
  const auth = { authorization: `Bearer ${token}` };
  const me = await app.request("/api/auth/me", { headers: auth });
  assert.equal(me.status, 200);
  const current = await me.json() as { companies: { tenantId: string }[] };
  assert.deepEqual(current.companies.map(company => company.tenantId), ["empresa-a"]);
  assert.equal((await post("/api/auth/login", outsider)).status, 403);
  assert.equal((await post("/api/auth/switch-tenant", { tenantId: "empresa-b" }, token)).status, 403);
  assert.equal((await post("/api/admin/tenants", { tenantId: "empresa-c" }, token)).status, 403);
  assert.equal((await app.request("/api/agent/tasks", {
    headers: { ...auth, "x-tenant-id": "empresa-b" },
  })).status, 403);
  assert.equal((await app.request("/api/agent/tasks", { headers: auth })).status, 200);
  assert.equal((await app.request("/api/threads", {
    headers: { ...auth, "x-tenant-id": "empresa-b" },
  })).status, 403);
  assert.equal((await app.request("/api/threads", { headers: auth })).status, 200);
  assert.equal(await db.get("system", "tenant-membership", "empresa-c"), null);
  const loginEvents = await db.list<{ type?: string }>("system:system", "system-events");
  assert.ok(loginEvents.some(event => event.type === "auth.login"));
});

test("el alta y el presupuesto se pueden repetir sin duplicar la empresa", async t => {
  const db = await createStore();
  t.after(() => db.close());
  const ownerEmail = "provision@instalacion.test";
  const owner = await new UserService(db).create({
    email: ownerEmail, password: "ensayo-de-provision-123", name: "Ensayo", role: "admin",
  });
  const config = { ...testConfig(), autonomousTenant: "empresa-a" };
  const input = { tenantId: "empresa-a", ownerEmail, displayName: "Prueba", costEurPerDay: 2 };
  assert.deepEqual(await provisionCompany(db, config, input), { tenantId: "empresa-a", created: true });
  assert.deepEqual(await provisionCompany(db, config, input), { tenantId: "empresa-a", created: false });
  await assert.rejects(provisionCompany(db, config, { ...input, tenantId: "empresa-b" }), /empresa fija/);
  const memberships = await new TenantService(db, config).membershipsFor(owner.id);
  assert.deepEqual(memberships.map(record => [record.tenantId, record.role]), [["empresa-a", "owner"]]);
  const guardrails = new GuardrailService(new TenantScopedStore(db, async () => input.tenantId));
  await runInTenantScope({ tenantId: input.tenantId, actorId: owner.id }, async () => {
    assert.equal((await guardrails.quotaFor(input.tenantId)).costEurPerDay, 2);
    await assert.rejects(guardrails.checkCost(input.tenantId, 2), { status: 429 });
  });
  assert.equal((await new GuardrailService(db).quotaFor("agntia")).costEurPerDay, 50);
});
