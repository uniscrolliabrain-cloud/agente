// La empresa con la que se prueba RESPUESTA_ADELANTADA_V1: servidor de verdad y modelo simulado.
import type { TestContext } from "node:test";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventType } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { createApp } from "../../apps/server/src/app.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { testConfig } from "../helpers/config.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";

export const TENANT = "empresa-adelanto";
export const tick = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));

export async function company(t: TestContext, shared: boolean) {
  const directory = await mkdtemp(join(tmpdir(), "adelanto-")), old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    COGNITION_V2_PERSONA_TENANTS: TENANT, OBSERVER_LLM_ENABLED: "false", CALLS_AHEAD: "1", ...(shared ? { TRANSVERSAL_V3: "1", TRANSVERSAL_V3_TENANTS: TENANT } : {}), AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
  const db = await createStore({ dataDir: join(directory, "db") }), config = testConfig({ dataDir: directory });
  const email = "founder@example.test", password = randomBytes(18).toString("base64url");
  const owner = await new UserService(db).create({ email, password, name: "Founder", role: "admin", authProviderId: "synthetic:founder" });
  const tenants = new TenantService(db, config);
  const enter = async () => { await tenants.setMembership(owner.id, TENANT); await tenants.addMembership(owner.id, TENANT, "owner"); };
  await enter(); await publicar(TENANT, email, db);
  // El modelo: contesta distinto si se adelanta, y dice si le han cortado o le han dado herramientas.
  const asked: { early: boolean; prompt: string; said: string; tools: number; cut: boolean }[] = [];
  let early: (emit: (text: string) => void, signal: AbortSignal) => Promise<void> = async (emit) => { emit("Van muy bien "); emit("las ventas de hoy."); };
  const server = await createApp(db, config, { cognitionProvider: { async stream(input, prompt, lane, signal, emit, _usage, _models, tools) {
    if (lane === "slow") return "";
    const call = { early: prompt.includes("[[MIRAR]]"), prompt, said: String(input.messages.at(-1)!.content), tools: tools?.length ?? 0, cut: false };
    asked.push(call); signal.addEventListener("abort", () => { call.cut = true; }, { once: true });
    let all = "";
    const say = (delta: string) => { all += delta; emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta }); };
    emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
    if (call.early) await early(say, signal); else say("Por el camino de siempre.");
    signal.throwIfAborted();
    emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
    return all;
  } } });
  t.after(async () => { await server.agent.stop(); await db.close(); await rm(directory, { recursive: true, force: true }); });
  const login = async () => ((await (await server.app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })).json()) as { token: string }).token;
  let token = await login();
  const ask = (path: string, body: object, signal?: AbortSignal) => server.app.request(path, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "text/event-stream", "X-Tenant-Id": TENANT }, body: JSON.stringify(body), ...(signal ? { signal } : {}) });
  const think = (threadId: string, text: string, signal?: AbortSignal, agent = "agntia-marcos") => ask("/api/calls/ahead", { threadId, text, agent, state: { timeZone: "Europe/Madrid" } }, signal);
  const say = async (threadId: string, content: string, state: object = {}) => (await ask("/api/copilotkit/run", { threadId, runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content }], tools: [], context: [], state: { personaId: "agntia-marcos", call: true, ...state } })).text();
  const counts = async () => (await Promise.all(["cognition_v2_chat_runs", "cognition_v2_events", "cognition_v2_prompts"].map((table) => db.rawQuery<{ n: number }>(`SELECT count(*)::int n FROM ${table} WHERE tenant=$1`, [TENANT])))).map((r) => r[0]!.n);
  return { asked, think, say, counts, db, owner, tenants, server, answer: (next: typeof early) => { early = next; }, back: async () => { await enter(); token = await login(); } };
}
