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

test("CODE requires the active canonical owner and isolates the bridge credential", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "agente-code-proxy-"));
  const config = testConfig({ dataDir, mode: "live", accessKey: "test-access-key" });
  const db = await createStore({ dataDir });
  let app: Awaited<ReturnType<typeof createApp>> | undefined;
  t.after(async () => {
    await app?.agent.stop();
    await db.close();
    await rm(dataDir, { recursive: true, force: true });
  });

  const users = new UserService(db);
  const tenants = new TenantService(db, config);
  const owner = await users.create({ email: CANONICAL_OWNER_EMAIL, name: "Founder", password: "test-password", role: "admin" });
  const outsider = await users.create({ email: "other@example.test", name: "Other", password: "other-password", role: "admin" });
  await bindCanonicalOwner(db, tenants, owner);
  await tenants.addMembership(outsider.id, CANONICAL_TENANT_ID, "admin");
  await tenants.setMembership(outsider.id, CANONICAL_TENANT_ID);

  const auth = await createAuth(db, config);
  const ownerSession = await auth.session(config.accessKey, owner.id);
  const outsiderSession = await auth.session(config.accessKey, outsider.id);
  const server = await createApp(db, config);
  app = server;
  t.mock.method(globalThis, "fetch", async (url: string, init?: RequestInit) => {
    assert.equal(url, "http://8e422ec7167558.vm.agente-eb4t4a.internal:8789/health");
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer bridge-test-token");
    assert.equal(init?.redirect, "error");
    return Response.json({ ok: true });
  });
  const previous = {
    CODE_BRIDGE_TOKEN: process.env.CODE_BRIDGE_TOKEN,
    CODE_PROXY_ENABLED: process.env.CODE_PROXY_ENABLED,
    CODE_EXECUTION_CERTIFIED: process.env.CODE_EXECUTION_CERTIFIED,
  };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  process.env.CODE_BRIDGE_TOKEN = "bridge-test-token";
  process.env.CODE_PROXY_ENABLED = "1";
  delete process.env.CODE_EXECUTION_CERTIFIED;

  const path = "/api/code/health";
  const request = (url: string, token: string, init?: RequestInit) => server.app.request(url, {
    ...init,
    headers: { ...init?.headers, Authorization: "Bearer " + token },
  });
  assert.equal((await server.app.request(path)).status, 401);
  assert.equal((await request(path, "demo:agntia-demo")).status, 401);
  assert.equal((await request(path, outsiderSession.token)).status, 403);
  assert.equal((await request(path + "?tenantId=other", ownerSession.token)).status, 403);
  assert.equal((await request(path, ownerSession.token, { headers: { origin: "https://other.example" } })).status, 403);
  assert.equal((await request("/api/code/terminal/open", ownerSession.token, { method: "POST" })).status, 404);
  assert.equal((await request("/api/code/runs", ownerSession.token, { method: "POST", body: "{}" })).status, 503);
  assert.equal((await request("/api/code/controls", ownerSession.token, { method: "POST", body: "x".repeat(160001) })).status, 413);

  const response = await request(path, ownerSession.token);
  assert.equal(response.status, 200);
  response.headers.forEach((value) => assert.ok(!value.includes("bridge-test-token")));
  assert.deepEqual(await response.json(), { ok: true, attachmentsEnabled: false, multipleAttachmentsEnabled: false });
  // Revoke between the initial founder check and dispatch, while reading the body.
  const original = Request.prototype.text;
  let revoked = false;
  const upstream = t.mock.method(globalThis, "fetch", async () => Response.json({ok:true}));
  assert.equal((await request("/api/code/controls", ownerSession.token, {method:"POST",body:"{}"})).status,200);
  assert.equal(upstream.mock.callCount(),1);
  assert.equal((await request("/api/code/plan",outsiderSession.token,{method:"POST",body:"{}"})).status,403);
  assert.equal((await request("/api/code/plan",ownerSession.token,{method:"POST",body:"{}"})).status,200);
  assert.equal(upstream.mock.callCount(),2);
  upstream.mock.resetCalls();
  t.mock.method(Request.prototype, "text", async function(this:Request) {
    const body = await original.call(this);
    if (!revoked && this.url.endsWith("/api/code/controls")) {
      await tenants.removeMembership(owner.id, CANONICAL_TENANT_ID);
      revoked = true;
    }
    return body;
  });
  const denied = await request("/api/code/controls", ownerSession.token, {method:"POST",body:"{}"});
  assert.equal(revoked,true);
  assert.equal(denied.status,403);
  assert.equal(upstream.mock.callCount(),0);
  await bindCanonicalOwner(db, tenants, owner);
  upstream.mock.mockImplementation(async()=>{
    await tenants.removeMembership(owner.id,CANONICAL_TENANT_ID);
    return Response.json({privateHistory:true});
  });
  const late = await request("/api/code/chats",ownerSession.token);
  assert.equal(upstream.mock.callCount(),1);
  assert.equal(late.status,403);
  assert.deepEqual(await late.json(),{error:"code_forbidden"});
  assert.equal((await request(path, ownerSession.token)).status, 403);
});
