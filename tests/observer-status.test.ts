import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApp } from "../apps/server/src/app.ts";
import { createAuth } from "../apps/server/src/auth.ts";
import { bindCanonicalOwner, CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";

test("solo el fundador activo consulta el estado de Observer y sus límites efectivos", async (t) => {
  const env = {
    COGNITION_V2_TENANTS: CANONICAL_TENANT_ID,
    COGNITION_V2_PERSONA_TENANTS: "",
    COGNITION_V2_EMBEDDED_WORKER: "true",
    MULTI_TENANT_SHARED: "false",
    CAPABILITY_RUNNER_PROFILE: "legacy_v1",
    TENANT_CAPABILITY_BUNDLES: "legacy",
    VIVA_DOMAIN_PUBLICATION_REQUIRED: "false",
    OBSERVER_LLM_ENABLED: "true",
    OBSERVER_LLM_CAPACITY: "2",
    OBSERVER_LLM_DAILY_LIMIT: "12",
    OBSERVER_LLM_MODEL: "gemini-fixture-only",
    OBSERVER_LLM_API_KEY: "observer-secret-test-marker",
    OBSERVER_SEMANTIC_ENABLED: "false",
    CODE_BRIDGE_TOKEN: "code-secret-test-marker",
    CODE_PROXY_ENABLED: "1",
    CODE_RUN_ENABLED: "0",
    CODE_EXECUTION_CERTIFIED: "0",
  };
  const previous = Object.entries(env).map(([name]) => [name, process.env[name]] as const);
  t.after(() => {
    for (const [name, value] of previous) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
  Object.assign(process.env, env);
  const dataDir = await mkdtemp(join(tmpdir(), "agente-observer-status-"));
  const db = await createStore();
  const config = testConfig({ dataDir, mode: "live", accessKey: "test-access-key" });
  const tenants = new TenantService(db, config);
  const users = new UserService(db);
  const owner = await users.create({ email: CANONICAL_OWNER_EMAIL, name: "Fundador", password: "test-password", role: "admin" });
  const admin = await users.create({ email: "admin@example.test", name: "Admin", password: "test-password", role: "admin" });
  await bindCanonicalOwner(db, tenants, owner);
  await tenants.setMembership(admin.id, CANONICAL_TENANT_ID);
  await tenants.addMembership(admin.id, CANONICAL_TENANT_ID, "admin");
  const auth = await createAuth(db, config);
  const founderSession = await auth.session(config.accessKey, owner.id);
  const adminSession = await auth.session(config.accessKey, admin.id);
  const server = await createApp(db, config);
  t.after(async () => { await server.agent.stop(); await db.close(); await rm(dataDir, { recursive: true, force: true }); });
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("el diagnóstico no hace red"); });

  const path = "/api/observer/status";
  const request = (token: string) => server.app.request(path, { headers: { authorization: `Bearer ${token}` } });
  assert.equal((await server.app.request(path)).status, 401);
  assert.equal((await request(adminSession.token)).status, 403);
  const result = await request(founderSession.token);
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("cache-control"), "no-store");
  const body = await result.text();
  assert.doesNotMatch(body, /observer-secret-test-marker|code-secret-test-marker|gemini-fixture-only/);
  const status = JSON.parse(body);
  assert.deepEqual(status.observer, { mounted: true, mode: "metadata", capacity: 2, dailyLimit: 12 });
  assert.deepEqual(status.cognition, { mode: "full", embeddedWorkerConfigured: true });
  assert.deepEqual(status.code, { proxyConfigured: true, runBridgeMounted: false, executionCertified: false });
  assert.equal(fetch.mock.callCount(), 0);

  await tenants.removeMembership(owner.id, CANONICAL_TENANT_ID);
  assert.equal((await request(founderSession.token)).status, 403);
});
