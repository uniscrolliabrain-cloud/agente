// PREPARACION_LLAMADA_V1 - en una llamada, preparar la respuesta no repite cientos de lecturas,
// y quien pierde el permiso mientras se prepara no oye nada.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventType, type RunAgentInput } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { createApp } from "../../apps/server/src/app.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { testConfig } from "../helpers/config.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";

const TENANT = "empresa-preparacion";

test("preparar una respuesta hablada: pocas lecturas, el mismo contexto y los permisos al día", { timeout: 120000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "preparacion-")), old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    COGNITION_V2_PERSONA_TENANTS: TENANT, OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
  const db = await createStore({ dataDir: join(directory, "db") }), config = testConfig({ dataDir: directory });
  const email = "founder@example.test", password = randomBytes(18).toString("base64url");
  const owner = await new UserService(db).create({ email, password, name: "Founder", role: "admin", authProviderId: "synthetic:founder" });
  const tenants = new TenantService(db, config);
  const enter = async () => { await tenants.setMembership(owner.id, TENANT); await tenants.addMembership(owner.id, TENANT, "owner"); };
  await enter(); await publicar(TENANT, email, db);
  const heard: RunAgentInput["messages"][] = []; let thinking: () => Promise<unknown> = async () => {};
  const server = await createApp(db, config, { cognitionProvider: { async stream(input, _prompt, _lane, signal, emit) {
    heard.push(input.messages); await thinking(); signal.throwIfAborted();
    emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" }); emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "Dicho." }); emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
    return "Dicho.";
  } } });
  t.after(async () => { await server.agent.stop(); await db.close(); await rm(directory, { recursive: true, force: true }); });
  let reads = 0; const raw = (db as unknown as { database: { query: (...a: unknown[]) => Promise<unknown> } }).database, query = raw.query.bind(raw);
  raw.query = (...a) => { reads += 1; return query(...a); };
  const login = async () => ((await (await server.app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })).json()) as { token: string }).token;
  let token = await login();
  const say = async (threadId: string, content: string, call: boolean) => {
    reads = 0;
    const res = await server.app.request("/api/copilotkit/run", { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "text/event-stream", "X-Tenant-Id": TENANT },
      body: JSON.stringify({ threadId, runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content }], tools: [], context: [], state: { personaId: "agntia-marcos", ...(call ? { call: true } : {}) } }) });
    return { text: await res.text(), reads };
  };
  const spoken = "t-" + randomUUID(), written = "t-" + randomUUID();

  await t.test("nueve frases después, el modelo recibe la misma conversación que por escrito, con muchas menos lecturas", async () => {
    let call = 0, chat = 0;
    for (let i = 0; i < 9; i += 1) {
      ({ reads: call } = await say(spoken, `Frase ${i}`, true)); const inCall = heard.at(-1)!;
      ({ reads: chat } = await say(written, `Frase ${i}`, false));
      const said = (m: RunAgentInput["messages"]) => m.map(({ role, content }) => ({ role, content }));
      assert.equal(inCall.length, i * 2 + 1); assert.deepEqual(said(inCall), said(heard.at(-1)!));
    }
    t.diagnostic(`lecturas por frase: llamada ${call}, chat ${chat}`);
    assert.ok(call < 380 && call * 3 < chat, `la llamada hizo ${call} lecturas y el chat ${chat}`);
  });
  const runtime = server.agent.cognitionV2!, record = runtime.prompts.record.bind(runtime.prompts);
  await t.test("si pierde el permiso mientras se prepara, el modelo ni se entera", async () => {
    const before = heard.length;
    runtime.prompts.record = async (...a) => { const prompt = await record(...a); await tenants.removeMembership(owner.id, TENANT); return prompt; };
    const { text } = await say(spoken, "¿Sigues ahí?", true); runtime.prompts.record = record;
    assert.match(text, /RUN_ERROR/); assert.doesNotMatch(text, /Dicho/); assert.equal(heard.length, before);
    await enter(); token = await login();
  });
  await t.test("si lo pierde mientras el modelo piensa, no sale ninguna palabra", async () => {
    const before = heard.length;
    thinking = () => tenants.removeMembership(owner.id, TENANT);
    const { text } = await say("t-" + randomUUID(), "¿Y ahora?", true); thinking = async () => {};
    assert.equal(heard.length, before + 1, "el modelo llegó a empezar"); assert.match(text, /RUN_ERROR/); assert.doesNotMatch(text, /Dicho/);
  });
});
