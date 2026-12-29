// CONEXION_READ_SPACES_V1 - certificacion de las lecturas de los espacios
// conectados (cartera, documentos, tareas, catalogo de SOPs): el fundador las
// lee con la politica real, cada empresa ve solo lo suyo y sin sesion no hay
// datos.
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

const FOUNDER = { email: "founder@read-spaces.local", password: "contrasena-larga-9", name: "Founder" };
let db: Store;
let server: Awaited<ReturnType<typeof createApp>>;
let directory: string;
let tokenA: string;
let tokenB: string;

async function call(token: string, path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return server.app.request(path, { ...init, headers });
}

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-read-spaces-"));
  db = await createStore({ dataDir: join(directory, "db") });
  server = await createApp(db, testConfig({ dataDir: directory }));
  const founder = await new UserService(db).create({ ...FOUNDER, role: "user" });
  const tenants = new TenantService(db, server.agent.config as never);
  for (const [tenantId, displayName] of [["empresa-a", "Academia Norte"], ["empresa-b", "Bazar Sur"]])
    await db.put("system", "tenant-membership", { id: tenantId, tenantId, displayName, createdAt: new Date().toISOString() });
  await tenants.setMembership(founder.id, "empresa-a");
  await tenants.addMembership(founder.id, "empresa-a", "owner");
  await tenants.addMembership(founder.id, "empresa-b", "owner");
  const login = await server.app.request("/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: FOUNDER.email, password: FOUNDER.password }),
  });
  assert.equal(login.status, 200);
  tokenA = ((await login.json()) as { token: string }).token;
  const sw = await call(tokenA, "/api/auth/switch-tenant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tenantId: "empresa-b" }) });
  assert.equal(sw.status, 200);
  tokenB = ((await sw.json()) as { token: string }).token;
});

after(async () => {
  await server.agent.stop();
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

type Page = { tenantId: string; items: { id: string; name?: string; title?: string }[] };
async function page(token: string, path: string): Promise<Page> {
  const response = await call(token, path);
  assert.equal(response.status, 200, `${path} -> ${response.status} ${await response.clone().text()}`);
  assert.equal(response.headers.get("cache-control"), "no-store");
  return (await response.json()) as Page;
}

test("projects belong to the company: created in A, listed in A (legacy and Cartera), never in B", async () => {
  const created = await call(tokenA, "/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Proyecto de A" }) });
  assert.equal(created.status, 201);
  const { id } = (await created.json()) as { id: string };
  const legacyA = (await (await call(tokenA, "/api/projects")).json()) as { id: string }[];
  const legacyB = (await (await call(tokenB, "/api/projects")).json()) as { id: string }[];
  assert.ok(legacyA.some((p) => p.id === id));
  assert.ok(!legacyB.some((p) => p.id === id), "PROJECTS_TENANT_STORE_V1: a project must not leak to another company");
  const portfolioA = await page(tokenA, "/api/portfolio/projects");
  const portfolioB = await page(tokenB, "/api/portfolio/projects");
  assert.equal(portfolioA.tenantId, "empresa-a");
  assert.equal(portfolioB.tenantId, "empresa-b");
  assert.ok(portfolioA.items.some((p) => p.id === id && p.name === "Proyecto de A"));
  assert.ok(!portfolioB.items.some((p) => p.id === id));
});

test("the owner reads documents, tasks and SOP catalog of the active company only", async () => {
  for (const path of ["/api/documents", "/api/agent/tasks", "/api/chat-sop-catalog"]) {
    const a = await page(tokenA, path);
    const b = await page(tokenB, path);
    assert.equal(a.tenantId, "empresa-a", path);
    assert.equal(b.tenantId, "empresa-b", path);
    const idsA = new Set(a.items.map((item) => item.id));
    assert.ok(!b.items.some((item) => idsA.has(item.id)), `${path}: B sees an item of A`);
  }
});

// REPASO_V1 - Conocimiento: lo que sube una empresa no se ve en otra. Los recuerdos se comprueban en tests/core-09/failure-lesson.test.ts.
test("las fotos y archivos de Conocimiento son solo de su empresa", async () => {
  const form = new FormData(); form.append("file", new File(["tarifas"], "tarifas.txt", { type: "text/plain" }));
  const up = await call(tokenA, "/api/mediateca", { method: "POST", body: form }); assert.ok(up.status < 300, String(up.status));
  const list = async (token: string) => ((await (await call(token, "/api/mediateca")).json()) as { items: { name: string }[] }).items.map((i) => i.name);
  assert.deepEqual(await list(tokenA), ["tarifas.txt"]); assert.deepEqual(await list(tokenB), []);
});

test("without a session the read spaces answer 401 and return no data", async () => {
  for (const path of ["/api/portfolio/projects", "/api/documents", "/api/agent/tasks", "/api/chat-sop-catalog", "/api/mediateca", "/api/cognition-v2/memories?kind=semantic&limit=50"]) {
    const response = await server.app.request(path);
    assert.equal(response.status, 401, path);
  }
});
