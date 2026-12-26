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
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer bridge-test-token");
    assert.equal(init?.redirect, "error");
    if (url.endsWith("/terminals/t-00000001/stream")) return new Response("data: {\"t\":\"init\"}\n\n", { headers: { "content-type": "text/event-stream" } });
    if (url.endsWith("/stream")) return Response.json({ error: "terminal_closed" }, { status: 404 });
    if (init?.method === "PATCH") { assert.equal(url, "http://8e422ec7167558.vm.agente-eb4t4a.internal:8789/video/projects/" + "a".repeat(32)); return Response.json({ size: String(init.body).length }); }
    if (init?.method === "PUT") return Response.json({ received: (init.body as ArrayBuffer).byteLength });
    if (url.endsWith("/podcast.mp4")) {
      assert.equal(new Headers(init?.headers).get("range"), "bytes=0-3");
      return new Response("clip", { status: 206, headers: { "content-type": "video/mp4", "content-range": "bytes 0-3/9", "x-private": "no" } });
    }
    assert.equal(url, "http://8e422ec7167558.vm.agente-eb4t4a.internal:8789/health");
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
  // Terminales: solo el fundador, y solo estas rutas.
  assert.equal((await request("/api/code/terminals", outsiderSession.token)).status, 403);
  assert.equal((await request("/api/code/terminals/t-00000000/stream", outsiderSession.token)).status, 403);
  assert.equal((await request("/api/code/terminals/t-00000000/input", outsiderSession.token, { method: "POST", body: "{}" })).status, 403);
  assert.equal((await request("/api/code/terminals/t-00000000/read", ownerSession.token)).status, 404);
  assert.equal((await request("/api/code/terminals/founder/input", ownerSession.token, { method: "POST", body: "{}" })).status, 404);
  assert.equal((await request("/api/code/engine-tools/mcp", ownerSession.token, { method: "POST", body: "{}" })).status, 404);
  assert.equal((await request("/api/code/runs", ownerSession.token, { method: "POST", body: "{}" })).status, 503);
  assert.equal((await request("/api/code/controls", ownerSession.token, { method: "POST", body: "x".repeat(160001) })).status, 413);

  const response = await request(path, ownerSession.token);
  assert.equal(response.status, 200);
  response.headers.forEach((value) => assert.ok(!value.includes("bridge-test-token")));
  assert.deepEqual(await response.json(), { ok: true, attachmentsEnabled: false, multipleAttachmentsEnabled: false });
  const live = await request("/api/code/terminals/t-00000001/stream", ownerSession.token);
  assert.equal(live.headers.get("content-type"), "text/event-stream");
  assert.match(await live.text(), /"init"/);
  assert.equal((await request("/api/code/terminals/t-00000002/stream", ownerSession.token)).status, 404);
  // Video: solo el fundador, solo estas rutas, y los trozos grandes por su propia puerta.
  const video = "/api/code/video/projects/" + "a".repeat(32), upload = `${video}/uploads/${"b".repeat(32)}/0`;
  for (const [url, method] of [["/api/code/video", "GET"], [video, "GET"], [upload, "PUT"], [video + "/render", "POST"]] as const) {
    assert.equal((await request(url, outsiderSession.token, { method, ...(method === "GET" ? {} : { body: "{}" }) })).status, 403, url);
  }
  assert.equal((await server.app.request(upload, { method: "PUT", body: "x" })).status, 401);
  // Editar con el dedo: solo el fundador, y con sitio para muchos subtítulos.
  assert.equal((await request(video, outsiderSession.token, { method: "PATCH", body: "{}" })).status, 403);
  assert.deepEqual(await (await request(video, ownerSession.token, { method: "PATCH", body: "x".repeat(400_000) })).json(), { size: 400_000 });
  assert.equal((await request(video, ownerSession.token, { method: "PATCH", body: "x".repeat(2_000_001) })).status, 413);
  assert.equal((await request(video + "/plan", ownerSession.token, { method: "PATCH", body: "{}" })).status, 404);
  assert.equal((await request(video + "/chat", ownerSession.token, { method: "POST", body: "{}" })).status, 404);
  assert.equal((await request(`${video}/assets/${"b".repeat(32)}/media`, ownerSession.token)).status, 404);
  assert.equal((await request("/api/code/engine-tools/video-mcp", ownerSession.token, { method: "POST", body: "{}" })).status, 404);
  assert.equal((await request(upload.slice(0, -1) + "x", ownerSession.token, { method: "PUT", body: "x" })).status, 404);
  assert.deepEqual(await (await request(upload, ownerSession.token, { method: "PUT", body: new Uint8Array(300_000) })).json(), { received: 300_000 });
  assert.equal((await request(upload, ownerSession.token, { method: "PUT", body: new Uint8Array(8 * 1024 * 1024 + 1) })).status, 413);
  const clip = await request(`${video}/renders/${"c".repeat(32)}/podcast.mp4`, ownerSession.token, { headers: { range: "bytes=0-3" } });
  assert.deepEqual([clip.status, clip.headers.get("content-range"), clip.headers.get("x-private"), await clip.text()], [206, "bytes 0-3/9", null, "clip"]);
  await tenants.removeMembership(owner.id, CANONICAL_TENANT_ID);
  assert.equal((await request(path, ownerSession.token)).status, 403);
});
