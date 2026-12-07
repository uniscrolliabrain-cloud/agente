// Campaign core-20 aspect 02, PS-03 (T04): un enlace firmado lleva la empresa
// que lo emitió, se sirve desde esa empresa y deja de valer si se revoca el
// acceso a ella o si se manipula.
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
let userId: string;
let tokenB: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-links-"));
  db = await createStore({ dataDir: join(directory, "db") });
  server = await createApp(db, testConfig({ dataDir: directory }));
  tenants = new TenantService(db, server.agent.config as never);
  for (const tenantId of ["link-a", "link-b"]) {
    await db.put("system", "tenant-membership", { id: tenantId, tenantId, displayName: tenantId, createdAt: new Date().toISOString() });
  }
  const user = await new UserService(db).create({ email: "links@ab.local", password: "contrasena-larga-9", name: "Links", role: "user" });
  userId = user.id;
  await tenants.setMembership(userId, "link-a");
  await tenants.addMembership(userId, "link-a", "member");
  await tenants.addMembership(userId, "link-b", "member");
  const login = await server.app.request("/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "links@ab.local", password: "contrasena-larga-9" }),
  });
  const { token } = (await login.json()) as { token: string };
  const sw = await server.app.request("/api/auth/switch-tenant", {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ tenantId: "link-b" }),
  });
  assert.equal(sw.status, 200);
  tokenB = ((await sw.json()) as { token: string }).token;
});

after(async () => {
  await server.agent.stop();
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

async function uploadInB(marker: string) {
  const form = new FormData();
  form.append("file", new File([marker], "b.txt", { type: "text/plain" }));
  const res = await server.app.request("/api/files", { method: "POST", headers: { Authorization: `Bearer ${tokenB}` }, body: form });
  assert.equal(res.status, 201);
  const file = (await res.json()) as { id: string; url: string };
  assert.ok(await db.get(`link-b:${userId}`, "files", file.id), "file stored in company B");
  const url = new URL(file.url);
  return url.pathname + url.search;
}

test("T04: a link issued in a secondary company downloads from that company", async () => {
  const link = await uploadInB("contenido-de-b");
  assert.match(link, /[?&]tenant=link-b(&|$)/);
  const res = await server.app.request(link);
  assert.equal(res.status, 200, await res.clone().text());
  assert.equal(await res.text(), "contenido-de-b");
});

test("T04: the company in a link cannot be swapped", async () => {
  const link = await uploadInB("contenido-de-b-2");
  const res = await server.app.request(link.replace("tenant=link-b", "tenant=link-a"));
  assert.equal(res.status, 403);
});

test("T04: a link stops working when access to its company is revoked", async () => {
  const link = await uploadInB("contenido-de-b-3");
  await tenants.removeMembership(userId, "link-b");
  const res = await server.app.request(link);
  assert.equal(res.status, 403);
  assert.notEqual(await res.text(), "contenido-de-b-3");
});
