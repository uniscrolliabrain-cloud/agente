// FAST_STREAM_PERSONA_RECHECK_V1 - el stream del Fast no paga consultas por token.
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

const DELTAS = Array.from({ length: 120 }, (_, i) => `palabra${i} `);

test("FAST_STREAM_PERSONA_RECHECK_V1: a long governed answer does not re-verify the persona before every token", { timeout: 120000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "persona-stream-"));
  const old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); await rm(directory, { recursive: true, force: true }); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  const tenantId = "empresa-stream";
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
    await publicar(tenantId, email, db);
    server = await createApp(db, config, { cognitionProvider: {
      async stream(_input, _prompt, _lane, signal, emit) {
        emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
        for (const delta of DELTAS) { signal.throwIfAborted(); emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta }); }
        emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
        return DELTAS.join("");
      },
    } });
    const runtime = server.agent.cognitionV2!;
    const reconcile = runtime.reconcilePersonaActivation!;
    let checks = 0;
    runtime.reconcilePersonaActivation = async (tid: string) => { checks++; return reconcile(tid); };
    const login = await server.app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const { token } = await login.json() as { token: string };
    const started = Date.now();
    const res = await server.app.request("/api/copilotkit/run", { method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify({ threadId: "t-" + randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: "Explícame la oferta" }],
        tools: [], context: [], state: { personaId: "agntia-marcos" } }) });
    const text = await res.text();
    const elapsed = Date.now() - started;
    assert.ok(text.includes("palabra119"), text.slice(-300));
    assert.ok(!text.includes("RUN_ERROR"), "the turn completes");
    t.diagnostic(`120 tokens in ${elapsed} ms with ${checks} persona checks`);
    assert.ok(checks < 40, `persona re-verified ${checks} times for 120 tokens (expected bounded by time, not by tokens)`);
  } finally {
    try { await server?.agent.stop(); } finally { await db.close(); }
  }
});
