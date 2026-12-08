// USER_COMPANIES_V1 - el selector de empresa recibe solo las empresas a las
// que el usuario puede entrar ahora, y cambiar a una de ellas emite una
// sesion cuya empresa es la que responde la siguiente peticion.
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

const FOUNDER = { email: "founder@companies.local", password: "contrasena-larga-9", name: "Founder" };
let db: Store;
let server: Awaited<ReturnType<typeof createApp>>;
let directory: string;
let token: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-companies-"));
  db = await createStore({ dataDir: join(directory, "db") });
  server = await createApp(db, testConfig({ dataDir: directory }));
  const founder = await new UserService(db).create({ ...FOUNDER, role: "user" });
  const tenants = new TenantService(db, server.agent.config as never);
  const names: Record<string, string> = { "empresa-a": "Academia Norte", "empresa-b": "Bazar Sur", "empresa-c": "Cerrada SL", "empresa-d": "Dada de baja" };
  for (const [tenantId, displayName] of Object.entries(names))
    await db.put("system", "tenant-membership", { id: tenantId, tenantId, displayName, createdAt: new Date().toISOString() });
  await tenants.setMembership(founder.id, "empresa-a");
  for (const tenantId of Object.keys(names)) await tenants.addMembership(founder.id, tenantId, "owner");
  await db.put("system", "tenant-state", { id: "empresa-c", suspended: true });
  await db.put("system", "tenant-state", { id: "empresa-d", suspended: true, deleted: true });
  const login = await server.app.request("/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: FOUNDER.email, password: FOUNDER.password }),
  });
  assert.equal(login.status, 200);
  token = ((await login.json()) as { token: string }).token;
});

after(async () => {
  await server.agent.stop();
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

const me = async (bearer: string) => {
  const response = await server.app.request("/api/auth/me", { headers: { Authorization: `Bearer ${bearer}` } });
  assert.equal(response.status, 200);
  return (await response.json()) as { tenantId: string; companies: { tenantId: string; role: string; displayName: string }[] };
};

test("/me lists only the active companies of the user, by display name", async () => {
  const body = await me(token);
  assert.deepEqual(body.companies, [
    { tenantId: "empresa-a", role: "owner", displayName: "Academia Norte" },
    { tenantId: "empresa-b", role: "owner", displayName: "Bazar Sur" },
  ]);
});

test("switching to a listed company makes it the company of the next request", async () => {
  const response = await server.app.request("/api/auth/switch-tenant", {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ tenantId: "empresa-b" }),
  });
  assert.equal(response.status, 200);
  const switched = (await response.json()) as { tenantId: string; token: string };
  assert.equal(switched.tenantId, "empresa-b");
  assert.equal((await me(switched.token)).tenantId, "empresa-b");
});

test("a suspended or deleted company cannot be selected", async () => {
  for (const tenantId of ["empresa-c", "empresa-d"]) {
    const response = await server.app.request("/api/auth/switch-tenant", {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ tenantId }),
    });
    assert.equal(response.status, 403, tenantId);
  }
});
