// CAPTURA_CONOCIMIENTO_V1 - de la cámara a lo que el equipo puede leer, con la puerta y el runtime de verdad y Gemini simulado.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { createApp } from "../apps/server/src/app.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { recordingText } from "../apps/server/src/engine/knowledge-capture.ts";
import { testConfig } from "./helpers/config.ts";

const TENANT = "empresa-captura";
type Item = { id: string; title: string; processing?: { status: string } };

test("el propietario la enciende, la grabación se lee una vez y el equipo puede usarla", { timeout: 55_000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "captura-")), old = { ...process.env }, realFetch = globalThis.fetch;
  for (const key of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(key)) delete process.env[key];
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false",
    KNOWLEDGE_RECORDING_LLM_MODEL: "gemini-2.5-flash", KNOWLEDGE_RECORDING_LLM_API_KEY: "clave-de-prueba" });
  let sent = 0, broken = false;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    if (!url.includes("generativelanguage.googleapis.com")) return realFetch(input, init);
    if (!url.endsWith(":generateContent")) return new Response("{}", { status: 503 });
    sent += 1;
    if (broken) return new Response("no", { status: 500 });
    return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify({ speechStatus: "detected",
      transcript: [{ startMs: 3000, endMs: 9000, text: "Cada pedido de camisetas se revisa dos veces antes de enviarlo a Murcia.", uncertain: false }, { startMs: 65_000, endMs: 70_000, text: "Avisar a Rosario", uncertain: true }],
      observations: [] }) }] } }] });
  }) as typeof fetch;
  const db = await createStore({ dataDir: join(directory, "db") }), config = testConfig({ dataDir: directory });
  const users = new UserService(db), tenants = new TenantService(db, config), password = randomBytes(18).toString("base64url");
  const make = async (email: string, role: "owner" | "member") => {
    const user = await users.create({ email, password, name: role, role: role === "owner" ? "admin" : "user", authProviderId: "synthetic:" + email });
    await tenants.setMembership(user.id, TENANT); await tenants.addMembership(user.id, TENANT, role); return user;
  };
  const owner = await make("founder@example.test", "owner"); await make("persona@example.test", "member");
  const server = await createApp(db, config);
  t.after(async () => {
    globalThis.fetch = realFetch; await server.agent.stop(); await db.close(); await rm(directory, { recursive: true, force: true });
    for (const key of Object.keys(process.env)) delete process.env[key]; Object.assign(process.env, old);
  });
  const login = async (email: string) => ((await (await server.app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })).json()) as { token: string }).token;
  const founder = await login("founder@example.test"), other = await login("persona@example.test");
  const call = (token: string, path: string, init: { method?: string; body?: BodyInit; json?: unknown } = {}) => server.app.request("/api/mediateca" + path, {
    method: init.method ?? "GET", headers: { Authorization: "Bearer " + token, "X-Tenant-Id": TENANT, ...(init.json === undefined ? {} : { "Content-Type": "application/json" }) },
    ...(init.json === undefined ? init.body ? { body: init.body } : {} : { body: JSON.stringify(init.json) }) });
  const send = async (name: string, size = 64) => {
    const form = new FormData(), bytes = new Uint8Array(size); bytes.set([0x1a, 0x45, 0xdf, 0xa3]); bytes.set(randomBytes(16), 8);
    form.append("file", new File([bytes], name, { type: "video/webm" })); form.append("collection", "videos"); form.append("title", name.replace(".webm", "")); form.append("processKnowledge", "true");
    const response = await call(founder, "", { method: "POST", body: form }); assert.equal(response.status, 201, await response.clone().text());
    return await response.json() as Item;
  };
  const now = async (id: string) => (await (await call(founder, "/" + id)).json() as Item).processing?.status;

  assert.deepEqual(await (await call(founder, "/captura")).json(), { available: true, active: false, can: true });
  assert.equal((await send("antes.webm")).processing!.status, "not_configured", "sin encenderla no sale nada"); assert.equal(sent, 0);
  assert.equal((await call(other, "/captura", { method: "PUT", json: { active: true } })).status, 403, "un miembro no puede");
  assert.deepEqual(await (await call(founder, "/captura", { method: "PUT", json: { active: true } })).json(), { available: true, active: true, can: true });

  const item = await send("Cómo enviamos.webm");
  assert.equal(item.processing!.status, "accepted", JSON.stringify(item.processing)); assert.equal(sent, 0, "la petición no espera a Google");
  await server.agent.worker.tick();
  for (let i = 0; i < 100 && await now(item.id) === "accepted"; i += 1) await new Promise((r) => setTimeout(r, 50));
  assert.equal(await now(item.id), "ready"); assert.equal(sent, 1);
  const found = await server.app.request("/api/rag/search?q=" + encodeURIComponent("camisetas Murcia"), { headers: { Authorization: "Bearer " + founder, "X-Tenant-Id": TENANT } });
  if (found.status === 200) assert.match(await found.text(), /0:03/);
  await call(founder, `/${item.id}/process`, { method: "POST" }); await server.agent.worker.tick(); assert.equal(sent, 1, "no se envía dos veces");

  assert.equal((await send("larga.webm", 15 * 1024 * 1024 + 1)).processing!.status, "too_long");
  broken = true; const bad = await send("mala.webm"); await server.agent.worker.tick();
  for (let i = 0; i < 100 && await now(bad.id) === "accepted"; i += 1) await new Promise((r) => setTimeout(r, 50));
  assert.equal(await now(bad.id), "failed");
  await call(founder, "/captura", { method: "PUT", json: { active: false } });
  assert.equal((await send("apagada.webm")).processing!.status, "not_configured");
  assert.ok(owner.id);
});

test("el texto dice el minuto y no da por bueno lo que no se entiende", () => {
  const base = { source: { fileId: "f", sha256: "a".repeat(64), mimeType: "video/webm" as const }, model: "m", extractionVersion: 1 as const };
  const text = recordingText("Reparto", { ...base, extraction: { speechStatus: "detected", transcript: [{ startMs: 61_500, endMs: 63_000, text: "Sale a las  ocho", uncertain: true }], observations: [{ startMs: 0, endMs: 10, text: "Una furgoneta", uncertain: false }] } });
  assert.match(text, /^Grabación «Reparto»\./); assert.match(text, /\[1:01\] Sale a las ocho \(no se entiende bien\)/); assert.match(text, /Lo que se ve:\n\[0:00\] Una furgoneta/);
  assert.equal(recordingText("Vacía", { ...base, extraction: { speechStatus: "not_detected", transcript: [], observations: [] } }), "");
});
