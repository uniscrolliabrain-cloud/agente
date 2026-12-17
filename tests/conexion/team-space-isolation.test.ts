// MT42 - certificacion de las dos lecturas del espacio Equipo con la app y las
// politicas reales: dos empresas, dos personas, cambio de empresa, sin sesion y
// pertenencia retirada. Se usa el mismo lector que monta la interfaz.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore, type Store } from "../../apps/server/src/db.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { peopleFromCompany, readIdentities, type CompanyPeople } from "../../apps/web/src/product/company/directory.ts";
import { testConfig } from "../helpers/config.ts";

const PASSWORD = "contrasena-larga-9";
let db: Store;
let server: Awaited<ReturnType<typeof createApp>>;
let directory: string;
let tenants: TenantService;
let ownerA: string, ownerB: string, memberA: string, memberId: string;

const call = (token: string, path: string, init: RequestInit = {}) =>
  server.app.request(path, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } });
async function login(email: string): Promise<string> {
  const response = await server.app.request("/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: PASSWORD }),
  });
  assert.equal(response.status, 200);
  return ((await response.json()) as { token: string }).token;
}

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-team-space-"));
  db = await createStore({ dataDir: join(directory, "db") });
  server = await createApp(db, testConfig({ dataDir: directory }));
  const users = new UserService(db);
  const founder = await users.create({ email: "founder@team.local", password: PASSWORD, name: "Founder", role: "user" });
  const ana = await users.create({ email: "ana@team.local", password: PASSWORD, name: "Ana de Norte", role: "user" });
  const bea = await users.create({ email: "bea@team.local", password: PASSWORD, name: "Bea de Sur", role: "user" });
  memberId = ana.id;
  tenants = new TenantService(db, server.agent.config as never);
  for (const [tenantId, displayName] of [["empresa-a", "Academia Norte"], ["empresa-b", "Bazar Sur"]])
    await db.put("system", "tenant-membership", { id: tenantId, tenantId, displayName, createdAt: new Date().toISOString() });
  for (const [user, tenantId, role] of [[founder, "empresa-a", "owner"], [founder, "empresa-b", "owner"], [ana, "empresa-a", "member"], [bea, "empresa-b", "member"]] as const) {
    if (user !== founder || tenantId === "empresa-a") await tenants.setMembership(user.id, tenantId);
    await tenants.addMembership(user.id, tenantId, role);
  }
  ownerA = await login("founder@team.local");
  const sw = await call(ownerA, "/api/auth/switch-tenant", { method: "POST", body: JSON.stringify({ tenantId: "empresa-b" }) });
  assert.equal(sw.status, 200);
  ownerB = ((await sw.json()) as { token: string }).token;
  memberA = await login("ana@team.local");
});
after(async () => {
  await server.agent.stop();
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

async function people(token: string, tenant: string) {
  const response = await call(token, "/api/company");
  assert.equal(response.status, 200, await response.clone().text());
  return peopleFromCompany((await response.json()) as CompanyPeople, tenant).map((p) => p.name).sort();
}

test("people: each company lists only its own members, for owner and for member", async () => {
  assert.deepEqual(await people(ownerA, "empresa-a"), ["Ana de Norte", "Founder"]);
  assert.deepEqual(await people(ownerB, "empresa-b"), ["Bea de Sur", "Founder"]);
  assert.deepEqual(await people(memberA, "empresa-a"), ["Ana de Norte", "Founder"]);
  await assert.rejects(people(ownerB, "empresa-a"), /Company mismatch/);
});

test("identities: the answer belongs to the session company and another scope is rejected", async () => {
  for (const [token, tenant, other] of [[ownerA, "empresa-a", "empresa-b"], [ownerB, "empresa-b", "empresa-a"], [memberA, "empresa-a", "empresa-b"]] as const) {
    const response = await call(token, "/api/agent-personas");
    assert.equal(response.status, 200, await response.clone().text());
    const raw: unknown = await response.json();
    assert.ok(Array.isArray(readIdentities(raw, tenant)));
    assert.throws(() => readIdentities(raw, other), /Invalid scope/);
  }
});

test("a member cannot switch to a company they do not belong to", async () => {
  const response = await call(memberA, "/api/auth/switch-tenant", { method: "POST", body: JSON.stringify({ tenantId: "empresa-b" }) });
  assert.ok(response.status >= 400, String(response.status));
});

test("a revoked member stops reading the company at once", async () => {
  await tenants.removeMembership(memberId, "empresa-a");
  const response = await call(memberA, "/api/company");
  assert.ok([401, 403].includes(response.status), String(response.status));
  assert.deepEqual(await people(ownerA, "empresa-a"), ["Founder"]);
});

test("without a session there is no data", async () => {
  for (const path of ["/api/company", "/api/agent-personas"]) assert.equal((await server.app.request(path)).status, 401, path);
});
