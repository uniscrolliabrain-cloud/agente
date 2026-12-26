// RESPUESTA_ADELANTADA_V1 - se piensa mientras la persona habla, pero solo contesta el turno de verdad.
import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventType } from "@ag-ui/core";
import { createStore } from "../../apps/server/src/db.ts";
import { createApp } from "../../apps/server/src/app.ts";
import { UserService } from "../../apps/server/src/users.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { AheadReply, sameWords } from "../../apps/server/src/engine/cognition/v2/anticipation.ts";
import { testConfig } from "../helpers/config.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";
import { CallAhead, type AheadVerdict } from "../../apps/web/src/lib/call-ahead.ts";
import { patience } from "../../apps/web/src/lib/call-listen.ts";
import { CallVoice, type Speaker } from "../../apps/web/src/lib/call-voice.ts";

const TENANT = "empresa-adelanto", tick = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));

async function company(t: TestContext, shared: boolean) {
  const directory = await mkdtemp(join(tmpdir(), "adelanto-")), old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    COGNITION_V2_PERSONA_TENANTS: TENANT, OBSERVER_LLM_ENABLED: "false", ...(shared ? { TRANSVERSAL_V3: "1", TRANSVERSAL_V3_TENANTS: TENANT } : {}), AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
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

test("con LAIA y la conversación compartida: LAIA contesta adelantada; al cambiar de persona, lo suyo no sirve", { timeout: 120000 }, async (t) => {
  const { asked, think, say } = await company(t, true), thread = "t-" + randomUUID(), laia = { personaId: undefined };
  await (await think(thread, "")).text();
  assert.equal(await (await think(thread, "Hoy me he levantado con ganas")).text(), "Van muy bien las ventas de hoy.");
  const events = await say(thread, "Hoy me he levantado con ganas", laia);
  assert.match(events, /Van muy bien /); assert.match(events, /"aheadMs"/); assert.match(asked[0]!.prompt, /LAIA/); assert.equal(asked.length, 1);
  await (await think(thread, "¿Cómo van los encargos?")).text();
  assert.doesNotMatch(await say(thread, "¿Cómo van los encargos?", laia), /Van muy bien/, "el estado de los encargos sale de lo registrado");
  await (await think(thread, "Pásame con Marcos")).text();
  assert.doesNotMatch(await say(thread, "Pásame con Marcos", laia), /Van muy bien/, "un cambio de persona lo hace el turno de verdad");
  await (await think(thread, "¿Y tú qué opinas?")).text(); assert.match(asked.at(-1)!.prompt, /Marcos/);
  assert.match(await say(thread, "¿Y tú qué opinas?", laia), /"aheadMs"/, "Marcos también, con lo hablado antes");
});

test("una llamada con la respuesta adelantada", { timeout: 120000 }, async (t) => {
  const { asked, think, say, counts, db, owner, tenants, server, answer, back } = await company(t, false);
  const thread = "t-" + randomUUID();

  await t.test("lo adelantado no deja rastro, y el turno con las mismas palabras contesta con ello sin volver a preguntar", async () => {
    assert.equal((await think(thread, "")).status, 204, "al descolgar solo prepara"); assert.equal(asked.length, 0);
    const before = await counts(), response = await think(thread, "Cómo van las ventas");
    assert.equal(await response.text(), "Van muy bien las ventas de hoy.");
    assert.deepEqual(await counts(), before, "ni turno, ni recibo, ni memoria");
    assert.deepEqual([asked.length, asked[0]!.early, asked[0]!.tools], [1, true, 0]);
    const events = await say(thread, "¿Cómo van las ventas?");
    assert.match(events, /Por el camino de siempre/, "una pregunta no es lo mismo que una afirmación");
    await (await think(thread, "¿Y mañana?")).text(); const calls = asked.length;
    const next = await say(thread, "¿Y mañana?");
    assert.match(next, /Van muy bien /); assert.match(next, /"aheadMs":\d+/); assert.match(next, /RUN_FINISHED/); assert.equal(asked.length, calls, "no se piensa dos veces");
    // Queda como un turno normal, y lo que se guarda es lo que de verdad se envió al modelo.
    const [prompt] = await db.rawQuery<{ data: { text: string } }>(`SELECT data FROM cognition_v2_prompts WHERE tenant=$1 AND lane='fast' ORDER BY created_at DESC LIMIT 1`, [TENANT]);
    assert.equal(prompt!.data.text, asked.at(-1)!.prompt);
    assert.match(await say(thread, "¿Y mañana?"), /camino de siempre/, "se usa una sola vez");
    const last = asked.length; await (await think(thread, "¿Qué has dicho?")).text();
    assert.ok(asked.length === last + 1);
  });
  await t.test("si dice otra cosa, si hace falta mirar o si la idea está a medias, contesta el camino de siempre", async () => {
    await (await think(thread, "Quiero que")).text();
    assert.match(await say(thread, "Quiero que me cuentes algo"), /camino de siempre/);
    answer(async (emit) => { emit("[[MI"); emit("RAR]]"); });
    assert.deepEqual(await (await think(thread, "Mándale un correo a Ana")).json(), { verdict: "mirar" });
    assert.match(await say(thread, "Mándale un correo a Ana"), /camino de siempre/);
    answer(async (emit) => { emit("[[SIGUE]]"); });
    assert.deepEqual(await (await think(thread, "Y lo de")).json(), { verdict: "sigue" });
    answer(async () => { throw Error("caído"); });
    assert.deepEqual(await (await think(thread, "¿Qué tal?")).json(), { verdict: "nada" });
    assert.match(await say(thread, "¿Qué tal?"), /camino de siempre/);
  });
  await t.test("si sigue hablando, el modelo se para; y una frase nueva anula la anterior", async () => {
    answer((emit, signal) => new Promise((_, reject) => { signal.addEventListener("abort", () => reject(Error("cortado")), { once: true }); }));
    const abort = new AbortController(), first = think(thread, "Oye una cosa", abort.signal);
    const until = async (ready: () => boolean) => { for (let i = 0; i < 200 && !ready(); i += 1) await tick(10); assert.ok(ready()); };
    await until(() => asked.at(-1)!.said === "Oye una cosa"); const cut = asked.at(-1)!;
    abort.abort(); await Promise.resolve(first).catch(() => null); await until(() => cut.cut);
    const second = think(thread, "Oye otra cosa"); await until(() => asked.at(-1)!.said === "Oye otra cosa"); const other = asked.at(-1)!;
    answer(async (emit) => { emit("Dime qué quieres saber."); });
    await (await think(thread, "Oye otra cosa distinta")).text(); assert.ok(other.cut); assert.deepEqual(await (await second).json(), { verdict: "nada" });
  });
  await t.test("otro profesional, otra conversación o el chat escrito no usan lo adelantado", async () => {
    await (await think(thread, "Hola qué tal")).text();
    assert.match(await say("t-" + randomUUID(), "Hola qué tal"), /camino de siempre/);
    assert.match(await say(thread, "Hola qué tal", { personaId: "agntia-lucas" }), /camino de siempre/);
    await (await think(thread, "Hola de nuevo")).text();
    assert.match(await say(thread, "Hola de nuevo", { call: false }), /camino de siempre/);
  });
  await t.test("apagado no piensa nada por adelantado", async () => {
    process.env.CALLS_AHEAD = "0"; const calls = asked.length;
    assert.equal((await think(thread, "Hola")).status, 204); assert.equal(asked.length, calls); delete process.env.CALLS_AHEAD;
  });
  await t.test("si pierde el permiso después de adelantarla, no sale ni una palabra", async () => {
    await (await think(thread, "¿Sigues ahí?")).text();
    const runtime = server.agent.cognitionV2!, record = runtime.prompts.record.bind(runtime.prompts);
    runtime.prompts.record = async (...a) => { const prompt = await record(...a); await tenants.removeMembership(owner.id, TENANT); return prompt; };
    const events = await say(thread, "¿Sigues ahí?"); runtime.prompts.record = record;
    assert.match(events, /RUN_ERROR/); assert.doesNotMatch(events, /Dime qué/);
    await back();
  });
});

test("las mismas palabras, y una marca a medio escribir nunca se oye", async () => {
  assert.ok(sameWords("Vale, dime.", "vale dime")); assert.ok(!sameWords("Lo tienes", "¿Lo tienes?")); assert.ok(!sameWords("", "."));
  const reply = new AheadReply("x", Date.now), out: string[] = [];
  reply.push("Claro que sí, mira: "); assert.ok(reply.adopt());
  const all = reply.watch((d) => out.push(d), new AbortController().signal);
  reply.push("[[MIR"); await tick(); reply.push("AR]]"); reply.finish();
  assert.equal(await all, "Claro que sí, mira: "); assert.deepEqual(out, ["Claro que sí, mira: "]);
});

test("en el navegador: piensa en la pausa, lo tira si sigue y sabe si la idea estaba terminada", async () => {
  const log: string[] = []; let end!: (v: AheadVerdict) => void, text!: (d: string) => void, signal!: AbortSignal;
  const next = new CallAhead({ think: (words, s, onText) => { log.push(words); signal = s; text = onText; return new Promise((r) => { end = r; }); }, expect: (said) => log.push(`voz:${said}`), forget: () => {} });
  next.pause("Cómo van las ventas", 100, false); assert.deepEqual(log, []);
  next.pause("Cómo van las ventas", 240, false); next.pause("cómo van las ventas.", 300, false); assert.equal(log.length, 1);
  assert.equal(next.meant("Cómo van las ventas"), null); text("Muy bien. Han "); text("subido.");
  assert.deepEqual(log.slice(1), ["voz:Muy bien."]); assert.equal(patience("Cómo van las ventas", next.meant("Cómo van las ventas")), 350);
  next.drop(); assert.ok(signal.aborted); text("tarde. "); end("speaking"); await tick(); assert.equal(log.length, 2);
  next.pause("Quiero que", 300, true); assert.equal(log.length, 2, "en el aire espera más"); next.pause("Quiero que", 640, true); end("sigue"); await tick();
  assert.equal(patience("Quiero que", next.meant("Quiero que")), 1600);
  next.pause("a b", 300, false); next.pause("a b c", 300, false); next.pause("a b c d", 300, false); assert.equal(log.length, 5, "con un tope por frase");
});

test("la voz pedida por adelantado no suena sola, se usa si se dice esa frase y se corta si no", async () => {
  const sounds: string[] = [], asks: string[] = [], cut: string[] = []; let taken = 0;
  const sound: Speaker = { push: (pcm) => sounds.push(new TextDecoder().decode(pcm).trim()), end() {}, stop() {}, close() {}, level() {}, remaining: () => 0 };
  const voice = new CallVoice({ sound, onSpeaker() {}, onTalking() {}, onCaption() {}, onProblem() {}, onReadyVoice: () => { taken += 1; },
    speech: async (_key, text, signal) => { asks.push(text); signal.addEventListener("abort", () => cut.push(text)); return new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(new TextEncoder().encode(text).length % 2 ? `${text} ` : text)); c.close(); } }); } });
  voice.speaker("laia"); voice.expect("Muy bien."); await tick(20); assert.deepEqual([asks, sounds], [["Muy bien."], []]);
  voice.text("Muy bien. Han subido. "); voice.flush(); await tick(30);
  assert.deepEqual([asks, sounds, taken], [["Muy bien.", "Han subido."], ["Muy bien.", "Han subido."], 1]);
  voice.expect("Otra cosa."); voice.forget(); assert.deepEqual(cut, ["Otra cosa."]);
  voice.expect("No se dirá."); voice.text("Esto sí. "); voice.flush(); await tick(30); assert.equal(sounds.at(-1), "Esto sí."); voice.close(); assert.ok(cut.includes("No se dirá."));
});
