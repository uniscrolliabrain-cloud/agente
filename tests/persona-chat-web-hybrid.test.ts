// COGNITION_V2_PERSONA_TENANTS_V1 - el chat web normal habla con los
// profesionales del founder sin pasar el tenant entero a V2.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventType } from "@ag-ui/core";
import { createStore } from "../apps/server/src/db.ts";
import { createApp } from "../apps/server/src/app.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { testConfig } from "./helpers/config.ts";
import { publicar } from "../scripts/pmv-agentes.ts";

const FAST_REPLY = "Respuesta del perfil gobernado.";

test("web chat: governed founder personas via V2, everything else stays on V1", { timeout: 120000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "persona-chat-"));
  const old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); await rm(directory, { recursive: true, force: true }); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  const tenantId = "empresa-hibrida";
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    COGNITION_V2_PERSONA_TENANTS: tenantId, OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false",
    AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
  const db = await createStore({ dataDir: join(directory, "db") });
  const config = testConfig({ dataDir: directory });
  let server: Awaited<ReturnType<typeof createApp>> | undefined;
  try {
    const email = "founder@example.test", password = randomBytes(18).toString("base64url");
    const owner = await new UserService(db).create({ email, password, name: "Founder", role: "admin", authProviderId: "synthetic:founder" });
    const tenants = new TenantService(db, config);
    await tenants.setMembership(owner.id, tenantId);
    await tenants.addMembership(owner.id, tenantId, "owner");
    // Existing company, then the founder's explicit publication + activation.
    await publicar(tenantId, email, db);
    await publicar(tenantId, email, db); // idempotent
    const prompts: string[] = [];
    const projectedPersonas = new Set<string>();
    server = await createApp(db, config, { professionalProjectionSource: {
      async read(identity, subject) {
        assert.equal(identity.tenantId, tenantId);
        assert.equal(identity.actorId, owner.id);
        if (subject) {
          assert.match(subject.publicationId, /^[a-f0-9]{64}$/);
          assert.match(subject.activationReceiptId, /^[a-f0-9]{64}$/);
          projectedPersonas.add(subject.personaId);
        }
        return null;
      },
      async assertAuthorized() {},
      async canDisclose() { return false; },
    }, cognitionProvider: {
      async stream(_input, prompt, lane, signal, emit) {
        signal.throwIfAborted(); assert.equal(lane, "fast"); prompts.push(prompt);
        emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: FAST_REPLY });
        emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
        return FAST_REPLY;
      },
    } });
    const runtime = server.agent.cognitionV2;
    assert.ok(runtime, "persona tenants create the V2 runtime");
    assert.equal(runtime.fullTenants?.has(tenantId), false, "tenant is not switched to full V2");
    const app = server.app;
    const login = await app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    assert.equal(login.status, 200);
    const { token } = await login.json() as { token: string };
    const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "text/event-stream" };

    const list = await app.request("/api/agent-personas", { headers });
    assert.equal(list.status, 200);
    const personas = (await list.json() as { personas: { personaId: string; displayName: string; chatSelectable?: boolean }[] }).personas;
    const selectable = personas.filter(p => p.chatSelectable).map(p => p.personaId).sort();
    assert.deepEqual(selectable, ["agntia-ana-publicista", "agntia-antonio", "agntia-carla", "agntia-juan-gestoria", "agntia-laia", "agntia-lucas", "agntia-marcos", "agntia-pedro"]);

    // AGENDA_V1 - la agenda reconoce a las identidades publicadas, no a un alias.
    const agenda = await (await app.request("/api/agenda?desde=2026-12-21&hasta=2026-12-27", { headers })).json() as { available: Record<string, string> };
    assert.deepEqual(Object.values(agenda.available).sort(), selectable);

    const run = async (state: Record<string, unknown>, text: string) => {
      const res = await app.request("/api/copilotkit/run", { method: "POST", headers, body: JSON.stringify({
        threadId: "t-" + randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: text }],
        tools: [], context: [], state }) });
      assert.equal(res.status, 200, await res.clone().text());
      return res.text();
    };
    const before = prompts.length;
    const marcos = await run({ personaId: "agntia-marcos" }, "Tengo una peluquería, ¿qué le ofrecemos?");
    assert.ok(marcos.includes(FAST_REPLY), marcos.slice(0, 400));
    assert.equal(prompts.length, before + 1);
    assert.match(prompts.at(-1)!, /"displayName":"Marcos"/);
    assert.match(prompts.at(-1)!, /auditor e implementador independiente/);

    const ana = await run({ personaId: "agntia-ana-publicista" }, "¿Cómo planteamos el lanzamiento?");
    assert.ok(ana.includes(FAST_REPLY));
    assert.match(prompts.at(-1)!, /"displayName":"Ana/);
    assert.deepEqual([...projectedPersonas].sort(), ["agntia-ana-publicista", "agntia-marcos"]);

    const plain = await run({}, "Hola");
    assert.ok(!plain.includes(FAST_REPLY), "no persona: V1 conversation path");
    const legacy = await run({ personaId: "laia" }, "Hola");
    assert.ok(!legacy.includes(FAST_REPLY), "non-governed persona id stays on V1");
    assert.equal(prompts.length, before + 2, "V2 Fast only ran for the governed personas");

    // No worker runs in this test: a hybrid tenant reports it but must not fail health.
    const health = await app.request("/api/health-deep");
    const body = await health.json() as { ok: boolean; cognitionV2Worker?: boolean };
    assert.equal(body.cognitionV2Worker, false);
    assert.equal(health.status, 200, "V2 worker state of a persona-only tenant does not take the API down");
    assert.equal(body.ok, true);
    // Production config (COGNITION_V2_EMBEDDED_WORKER=true): the embedded worker serves the hybrid tenant.
    const { runCognitionWorkers } = await import("../apps/server/src/engine/cognition/v2/workers.ts");
    const abort = new AbortController();
    const workers = runCognitionWorkers(runtime, abort.signal);
    let ready = false;
    for (let i = 0; i < 40 && !ready; i++) {
      await new Promise(r => setTimeout(r, 250));
      ready = ((await (await app.request("/api/health-deep")).json()) as { cognitionV2Worker?: boolean }).cognitionV2Worker === true;
    }
    abort.abort(); await workers;
    assert.equal(ready, true, "embedded worker heartbeats for the persona tenant");
  } finally {
    try { await server?.agent.stop(); } finally { await db.close(); }
  }
});
