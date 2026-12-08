// Campaign core-20 aspect 02, PS-01 (T03, T06, T18): la baja de una empresa es
// terminal, la revocación de un miembro usa el contrato canónico y el formato
// de ID es uno solo en todas las rutas de administración.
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

const BOB = { email: "bob@lifecycle-b.local", password: "contrasena-larga-3", name: "Bob" };
const ROOT = { email: "root@lifecycle-admin.local", password: "contrasena-larga-4", name: "Root" };

let db: Store;
let server: Awaited<ReturnType<typeof createApp>>;
let directory: string;
let tenants: TenantService;
let bobId: string;
let bobToken: string;
let rootToken: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-lifecycle-"));
  db = await createStore({ dataDir: join(directory, "db") });
  server = await createApp(db, testConfig({ dataDir: directory }));
  const users = new UserService(db);
  const bob = await users.create({ ...BOB, role: "user" });
  const root = await users.create({ ...ROOT, role: "admin" });
  bobId = bob.id;
  tenants = new TenantService(db, server.agent.config as never);
  for (const tenantId of ["tenant-b", "tenant-root"]) {
    await db.put("system", "tenant-membership", { id: tenantId, tenantId, displayName: tenantId, createdAt: new Date().toISOString() });
  }
  await tenants.setMembership(bobId, "tenant-b");
  await tenants.addMembership(bobId, "tenant-b", "owner");
  await tenants.setMembership(root.id, "tenant-root");
  await tenants.addMembership(root.id, "tenant-root", "owner");
  const login = async (email: string, password: string) => {
    const response = await server.app.request("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
    });
    assert.equal(response.status, 200);
    return ((await response.json()) as { token: string }).token;
  };
  bobToken = await login(BOB.email, BOB.password);
  rootToken = await login(ROOT.email, ROOT.password);
});

after(async () => {
  await server.agent.stop();
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const json = (token: string) => ({ ...bearer(token), "Content-Type": "application/json" });
const admin = (path: string, method = "POST", body: unknown = {}) =>
  server.app.request(`/api/admin/tenants${path}`, { method, headers: json(rootToken), ...(method === "GET" || method === "DELETE" ? {} : { body: JSON.stringify(body) }) });

test("T18: an id the other admin routes cannot address is rejected at creation", async () => {
  const tooLong = "t".repeat(65);
  assert.equal((await admin("", "POST", { tenantId: tooLong })).status, 422);
  assert.equal((await admin("", "POST", { tenantId: "t".repeat(64) })).status, 201);
});

test("T06: removing a member is the canonical revocation and marks the tenant durable", async () => {
  await db.put("system", "tenant-membership", { id: "tenant-m", tenantId: "tenant-m", displayName: "m", createdAt: new Date().toISOString() });
  assert.equal((await admin("/tenant-m/members", "POST", { userId: bobId, role: "member" })).status, 201);
  assert.equal((await admin(`/tenant-m/members/${bobId}`, "DELETE")).status, 200);
  assert.equal(await tenants.findMembership(bobId, "tenant-m"), null);
  const marker = await db.get<{ durable?: boolean }>("system", "tenant-membership-mode", "tenant-m");
  assert.equal(marker?.durable, true, "after a revocation 'no row' must mean 'no role', not legacy single-tenant access");
});

test("T03: a deleted company is terminal for its residual members", async () => {
  const before = await server.app.request("/api/agent", { headers: bearer(bobToken) });
  assert.equal(before.status, 200);

  assert.equal((await admin("/tenant-b", "DELETE")).status, 200);
  // The membership row still exists (data retention), but it no longer admits.
  assert.ok(await tenants.findMembership(bobId, "tenant-b"));
  const blocked = await server.app.request("/api/agent", { headers: bearer(bobToken) });
  assert.equal(blocked.status, 403);
  const state = await tenants.tenantState("tenant-b");
  assert.equal(state.suspended, true);
  assert.equal(state.deleted, true);

  // Neither resuming nor recreating the id revives the old memberships and data.
  assert.equal((await admin("/tenant-b/resume")).status, 409);
  assert.equal((await admin("", "POST", { tenantId: "tenant-b" })).status, 409);
  assert.equal((await server.app.request("/api/agent", { headers: bearer(bobToken) })).status, 403);
});
