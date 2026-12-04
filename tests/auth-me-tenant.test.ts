import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
// E18 - /api/auth/me devuelve el tenant con el que el middleware atendio la
// peticion, para que la UI etiquete la sesion sin mirar el token demo.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../apps/server/src/app.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";

const SECRET = "test-supabase-jwt-secret-e18-at-least-32-chars";
const ADMIN = { email: "ana@ejemplo.local", password: "contrasena-larga-1", name: "Ana" };

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function signJwt(sub: string, tenant: string): string {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(
    JSON.stringify({
      iss: "https://project.supabase.co/auth/v1",
      aud: "authenticated",
      exp: Math.floor(Date.now() / 1000) + 600,
      iat: Math.floor(Date.now() / 1000),
      sub,
      app_metadata: { tenant_id: tenant },
    }),
  );
  return `${header}.${payload}.${b64url(createHmac("sha256", SECRET).update(`${header}.${payload}`).digest())}`;
}

let directory: string;
let db: Store;
let server: Awaited<ReturnType<typeof createApp>>;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), "agente-auth-tenant-"));
  db = await createStore({ dataDir: join(directory, "db") });
  server = await createApp(db, testConfig({ dataDir: directory }));
  await new UserService(db).create({ ...ADMIN, role: "admin" });
});

after(async () => {
  await server.agent.stop();
  await db.close();
  await rm(directory, { recursive: true, force: true });
});

test("en modo sesion /api/auth/me dice el tenant resuelto, no el owner", async () => {
  const login = await server.app.request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN.email, password: ADMIN.password }),
  });
  const { token, user } = (await login.json()) as { token: string; user: { id: string } };
  const me = await server.app.request("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
  assert.equal(me.status, 200);
  const body = (await me.json()) as { id: string; tenantId: string | null };
  assert.equal(body.tenantId, "default", "el tenant del fallback single-tenant");
  assert.equal(body.id, user.id);
  assert.notEqual(body.tenantId, body.id, "el tenant nunca es el uuid del usuario");
});

test("con JWT de supabase /api/auth/me devuelve el tenant de la membership", async () => {
  const dir = await mkdtemp(join(tmpdir(), "agente-auth-tenant-jwt-"));
  const store = await createStore({ dataDir: join(dir, "db") });
  const app = await createApp(
    store,
    testConfig({ dataDir: dir, authProvider: "supabase", supabaseJwtSecret: SECRET }),
  );
  try {
    const users = new UserService(store);
    const tenants = new TenantService(store, testConfig({ dataDir: dir }));
    const carlos = await users.create({
      email: "carlos@acme-obras.es",
      name: "Carlos",
      password: "contrasena-larga-2",
      role: "admin",
      authProviderId: "supa-e18-carlos",
    });
    await tenants.addMembership(carlos.id, "acme", "owner");

    const me = await app.app.request("/api/auth/me", {
      headers: { Authorization: `Bearer ${signJwt("supa-e18-carlos", "acme")}` },
    });
    assert.equal(me.status, 200);
    const body = (await me.json()) as { id: string; email: string; tenantId: string | null };
    assert.equal(body.email, "carlos@acme-obras.es");
    assert.equal(body.tenantId, "acme");
    assert.equal(me.headers.get("x-tenant-id"), "acme");
  } finally {
    await app.agent.stop();
    await store.close();
    await rm(dir, { recursive: true, force: true });
  }
});

test("la API gobierna una transición FRACTAL y otra instancia reproduce el evento", async (t) => {
  const replica = await createApp(db, testConfig({ dataDir: directory }));
  t.after(() => replica.agent.stop());
  const tenantId = "fractal-test";
  const owner = await new UserService(db).create({ ...ADMIN, email: "fractal@ejemplo.local", role: "admin" });
  const tenants = new TenantService(db, testConfig({ dataDir: directory }));
  await tenants.setMembership(owner.id, tenantId);
  await tenants.addMembership(owner.id, tenantId, "owner");
  const login = await server.app.request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: owner.email, password: ADMIN.password }),
  });
  assert.equal(login.status, 200);
  const session = await login.json() as { token: string; user: { id: string } };
  const user = session.user;
  const switched = await server.app.request("/api/auth/switch-tenant", {
    method: "POST",
    headers: { Authorization: `Bearer ${session.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ tenantId }),
  });
  assert.equal(switched.status, 200, await switched.clone().text());
  const { token } = await switched.json() as { token: string };
  const personaId = "fractal-test-laia";
  const identityId = "test-laia";
  const manifestDigest = "a".repeat(64);
  const publicationId = sha256(canonical([identityId, 1, manifestDigest, personaId]));
  const instanceId = `${tenantId}:${personaId}`;
  await db.put("system", "persona-instances", {
    id: instanceId, tenantId, personaId,
    persona: {
      id: personaId, displayName: "Laia", role: "Asistente",
      personality: { tone: "Claro" },
      capabilities: { domains: ["operaciones"], scope: "Consulta interna" },
      metadata: { identityId, revision: 1, digest: manifestDigest },
    },
    activation: { enabled: false, owners: [], sopIds: [] },
  });
  await db.put(tenantId, "actor-publications", {
    id: publicationId, tenantId, instanceId, manifestDigest,
    authority: "none", state: "disabled", approvalId: "fixture-publication", approvalDigest: "b".repeat(64),
  });
  await db.put(tenantId, "actor-professional-contexts", {
    id: personaId, tenantId, personaId, publicationId, identityId, revision: 1, manifestDigest, enabled: false,
  });

  const post = (route: string, body: unknown, authorization = `Bearer ${token}`) =>
    server.app.request(`/api/actor-activation/${route}`, {
      method: "POST",
      headers: { Authorization: authorization, "Content-Type": "application/json", "x-tenant-id": tenantId },
      body: JSON.stringify(body),
    });
  const input = { publicationId, approvalId: "actor-activation:test-laia", enabled: true, owners: [user.id], sopIds: [] };
  assert.equal((await post("requests", { ...input, reason: "Activar Laia" }, "")).status, 401);
  assert.equal((await post("requests", { ...input, reason: "Activar Laia", tenantId: "other" })).status, 422);
  const requested = await post("requests", { ...input, reason: "Activar Laia" });
  assert.equal(requested.status, 200, await requested.clone().text());
  const approval = await requested.json() as { status: string; payload: { digest: string } };
  assert.equal(approval.status, "pending");
  assert.equal((await post("apply", input)).status, 403);

  const decision = { owner: user.id, approvalId: input.approvalId, digest: approval.payload.digest, decision: "approve" };
  const approved = await post("decisions", decision);
  assert.equal(approved.status, 200, await approved.clone().text());
  assert.equal((await approved.json() as { status: string }).status, "approved");
  const activated = await post("apply", input);
  assert.equal(activated.status, 200, await activated.clone().text());
  const activation = await activated.json() as { revision: number; receiptId: string; eventId: string };
  assert.equal(activation.revision, 1);
  const registered = await replica.app.request(`/api/agent-personas/${personaId}`, {
    headers: { Authorization: `Bearer ${token}`, "x-tenant-id": tenantId },
  });
  assert.equal(registered.status, 200, await registered.clone().text());
  const replay = await post("apply", input);
  assert.equal(replay.status, 200, await replay.clone().text());
  assert.deepEqual(await replay.json(), activation);
  assert.equal((await db.list(tenantId, "actor-activation-receipts")).length, 1);

  const disable = { ...input, approvalId: "actor-activation:disable-laia", enabled: false, owners: [] };
  const disableRequest = await post("requests", { ...disable, reason: "Desactivar Laia" });
  assert.equal(disableRequest.status, 200, await disableRequest.clone().text());
  const disableApproval = await disableRequest.json() as typeof approval;
  const disableDecision = await post("decisions", {
    ...decision, approvalId: disable.approvalId, digest: disableApproval.payload.digest,
  });
  assert.equal(disableDecision.status, 200, await disableDecision.clone().text());
  const disabled = await post("apply", disable);
  assert.equal(disabled.status, 200, await disabled.clone().text());
  const deactivation = await disabled.json() as typeof activation;
  assert.equal(deactivation.revision, 2);
  assert.equal((await post("apply", input)).status, 409);
  assert.equal((await db.list(tenantId, "actor-activation-receipts")).length, 2);
  const events: { id: string; receiptId: unknown; revision: unknown; enabled: unknown }[] = [];
  await replica.bus.replayTenant(tenantId, { type: "actor.activation.changed" }, (event) => {
    assert.equal(event.actorId, user.id);
    assert.equal(event.source.id, personaId);
    events.push({ id: event.id, receiptId: event.payload.receiptId, revision: event.payload.revision, enabled: event.payload.enabled });
  });
  assert.deepEqual(events, [
    { id: activation.eventId, receiptId: activation.receiptId, revision: 1, enabled: true },
    { id: deactivation.eventId, receiptId: deactivation.receiptId, revision: 2, enabled: false },
  ]);
  for (const result of [activation, deactivation]) {
    const receipt = await db.get<{ eventId: string; revision: number }>(tenantId, "actor-activation-receipts", result.receiptId);
    assert.equal(receipt?.eventId, result.eventId);
    assert.equal(receipt?.revision, result.revision);
  }
});
