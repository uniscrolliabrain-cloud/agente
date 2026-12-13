// Campaign core-20 aspect 02, PS-02 (T05, T06): cambiar de empresa usa la misma
// decisión que la petición siguiente, y un usuario desactivado pierde sus
// sesiones abiertas.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore, type Store } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { testConfig } from "../helpers/config.ts";

let db: Store;
let server: Awaited<ReturnType<typeof createApp>>;
let directory: string;
let tenants: TenantService;
let users: UserService;

const login = async (email: string, password: string) => {
  const response = await server.app.request("/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  assert.equal(response.status, 200);
  return ((await response.json()) as { token: string }).token;
};
const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const switchTo = (token: string, tenantId: string) => server.app.request("/api/auth/switch-tenant", {
  method: "POST", headers: { ...bearer(token), "Content-Type": "application/json" }, body: JSON.stringify({ tenantId }),
});
const tenantOf = async (token: string) => {
  const res = await server.app.request("/api/auth/me", { headers: bearer(token) });
  return { status: res.status, tenantId: res.status === 200 ? ((await res.json()) as { tenantId?: string }).tenantId : undefined };
};

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-switch-"));
  db = await createStore({ dataDir: join(directory, "db") });
  server = await createApp(db, testConfig({ dataDir: directory }));
  users = new UserService(db);
  tenants = new TenantService(db, server.agent.config as never);
  for (const tenantId of ["sw-a", "sw-b", "sw-c"]) {
    await db.put("system", "tenant-membership", { id: tenantId, tenantId, displayName: tenantId, createdAt: new Date().toISOString() });
  }
});

after(async () => {
  await server.agent.stop();
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

test("T05: a member of two companies without a legacy primary pointer can switch", async () => {
  const user = await users.create({ email: "two@switch.local", password: "contrasena-larga-5", name: "Two", role: "user" });
  await tenants.addMembership(user.id, "sw-a", "member");
  await tenants.addMembership(user.id, "sw-b", "member");
  const token = await login("two@switch.local", "contrasena-larga-5");
  const res = await switchTo(token, "sw-b");
  assert.equal(res.status, 200, await res.clone().text());
  const { token: next } = (await res.json()) as { token: string };
  assert.deepEqual(await tenantOf(next), { status: 200, tenantId: "sw-b" });
});

test("T05: a revoked primary company is not switchable and the answer matches the next request", async () => {
  const user = await users.create({ email: "rev@switch.local", password: "contrasena-larga-6", name: "Rev", role: "user" });
  await tenants.setMembership(user.id, "sw-a");
  await tenants.addMembership(user.id, "sw-a", "member");
  await tenants.addMembership(user.id, "sw-b", "member");
  const token = await login("rev@switch.local", "contrasena-larga-6");
  await tenants.removeMembership(user.id, "sw-a");
  assert.equal((await switchTo(token, "sw-a")).status, 403, "the primary pointer routes, it does not authorize");
  const ok = await switchTo(token, "sw-b");
  assert.equal(ok.status, 200);
  assert.equal((await tenantOf(((await ok.json()) as { token: string }).token)).tenantId, "sw-b");
});

test("T05: switching into a suspended company is refused instead of issuing a token that fails next", async () => {
  const user = await users.create({ email: "susp@switch.local", password: "contrasena-larga-7", name: "Susp", role: "user" });
  await tenants.addMembership(user.id, "sw-a", "member");
  await tenants.addMembership(user.id, "sw-c", "member");
  await db.put("system", "tenant-state", { id: "sw-c", suspended: true, suspendedReason: "test" });
  const token = await login("susp@switch.local", "contrasena-larga-7");
  const res = await switchTo(token, "sw-c");
  assert.equal(res.status, 403);
  assert.match(await res.text(), /suspendida/i);
});

test("T06: deactivating a user cuts the sessions already issued", async () => {
  const user = await users.create({ email: "off@switch.local", password: "contrasena-larga-8", name: "Off", role: "user" });
  await tenants.setMembership(user.id, "sw-a");
  await tenants.addMembership(user.id, "sw-a", "member");
  const token = await login("off@switch.local", "contrasena-larga-8");
  assert.equal((await tenantOf(token)).status, 200);
  await users.update(user.id, { active: false });
  const after = await server.app.request("/api/auth/me", { headers: bearer(token) });
  assert.equal(after.status, 403);
  assert.match(await after.text(), /USER_INACTIVE|inactive/i);
});
