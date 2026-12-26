// REGALO_V1 de punta a punta: servidor, sesiones, activación y turnos reales, con los profesionales publicados por el
// instalador de producción. Solo el modelo de lenguaje es simulado, y guarda lo que recibe.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { EventType } from "@ag-ui/core";
import { createApp } from "../apps/server/src/app.ts";
import { CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID as TENANT } from "../apps/server/src/canonical-owner.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { UserService } from "../apps/server/src/users.ts";
import { publicar } from "../scripts/pmv-agentes.ts";
import { testConfig } from "./helpers/config.ts";
import { modelFixture } from "./helpers/model.ts";

const KID = "hijo.de.prueba@gmail.com", PASS = "una-clave-larga", BOSS_PASS = "clave-del-fundador";

test("el hijo y el fundador entran por el mismo enlace y hablan con LAIA y Gonzo de verdad", { timeout: 240_000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "regalo-")), old = { ...process.env };
  t.after(async () => { for (const k of Object.keys(process.env)) delete process.env[k]; Object.assign(process.env, old); });
  for (const k of Object.keys(process.env)) if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ"].includes(k)) delete process.env[k];
  Object.assign(process.env, { WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2", COGNITION_V2_PERSONA_TENANTS: TENANT, TRANSVERSAL_V3: "1",
    TRANSVERSAL_V3_TENANTS: TENANT, OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true" });
  const prompts: string[] = [], db = await createStore({ dataDir: join(directory, "db") });
  const config = testConfig({ mode: "live", dataDir: directory, agentBackend: "model", model: "openai/gpt-4o-mini", elevenLabsApiKey: "voz", elevenLabsVoiceId: "laia-voz" });
  const { requests } = await modelFixture(t, () => {
    const body = JSON.parse(requests.at(-1)!.body) as { input: { role?: string; content?: unknown }[] };
    const heard = body.input.map((m) => typeof m.content === "string" ? m.content : JSON.stringify(m.content)).join("\n"); if (!heard.includes("Preparas a un profesional")) prompts.push(heard);
    return { chunks: ["Hola."] };
  });
  const users = new UserService(db), tenants = new TenantService(db, config);
  const person = async (email: string, name: string, role: "owner" | "member", password: string) => {
    const user = await users.create({ email, password, name, role: role === "owner" ? "admin" : "user", authProviderId: "synthetic:" + email } as Parameters<UserService["create"]>[0]);
    await tenants.setMembership(user.id, TENANT); await tenants.addMembership(user.id, TENANT, role); return user;
  };
  const boss = await person(CANONICAL_OWNER_EMAIL, "Fundador", "owner", BOSS_PASS);
  await person("empleado@example.test", "Otra persona", "member", PASS);
  const now = new Date().toISOString();
  await db.put("system", "tenant-membership", { id: TENANT, tenantId: TENANT, displayName: "Agntia Pro", adminUserId: boss.id, adminEmail: boss.email, createdAt: now, updatedAt: now });
  await publicar(TENANT, CANONICAL_OWNER_EMAIL, db);
  const { app } = await createApp(db, config, { cognitionProvider: {
    async stream(_input, prompt, _lane, _signal, emit) {
      if (!prompt.startsWith("Preparas a un profesional")) prompts.push(prompt);
      emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" } as never); emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "Hola." } as never); emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" } as never);
      return "Hola.";
    },
    async infer() { return { title: "x", body: "x" } as never; },
  } });
  t.after(async () => { await db.close(); await rm(directory, { recursive: true, force: true }); });
  type Headers = Record<string, string>;
  const call = async (method: string, path: string, headers: Headers, body?: unknown) => {
    const r = await app.request(path, { method, headers: { "Content-Type": "application/json", ...headers }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return { status: r.status, data: await r.json().catch(() => ({})) as never as Record<string, never> };
  };
  const login = async (email: string, password: string): Promise<Headers | number> => {
    const r = await call("POST", "/api/auth/login", {}, { email, password });
    return r.status === 200 ? { Authorization: `Bearer ${String(r.data.token)}` } : r.status;
  };
  const say = async (threadId: string, text: string, headers: Headers) => {
    const before = prompts.length;
    const r = await app.request("/api/copilotkit/run", { method: "POST", headers: { "Content-Type": "application/json", Accept: "text/event-stream", ...headers },
      body: JSON.stringify({ threadId, runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: text }], tools: [], context: [], state: { call: true }, forwardedProps: {} }) });
    const raw = await r.text(); assert.equal(r.status, 200, raw); assert.doesNotMatch(raw, /RUN_ERROR/, raw.slice(0, 500));
    assert.ok(prompts.length > before, "ha contestado un profesional"); return prompts.at(-1)!;
  };
  const thread = async (headers: Headers) => String((await call("POST", "/api/threads", headers, {})).data.id);
  const me = await login(CANONICAL_OWNER_EMAIL, BOSS_PASS) as Headers, other = await login("empleado@example.test", PASS) as Headers;
  let token = "", kid: Headers = {};

  await t.test("solo el fundador lo prepara; su correo y los ajenos no sirven", async () => {
    assert.equal((await call("GET", "/api/regalo", {})).status, 401);
    assert.equal((await call("POST", "/api/regalo", other, { name: "Leo", email: KID })).status, 403);
    assert.equal((await call("POST", "/api/regalo", me, { name: "Leo", email: CANONICAL_OWNER_EMAIL })).status, 422);
    assert.equal((await call("POST", "/api/regalo", me, { name: "Leo", email: "empleado@example.test" })).status, 409);
    const made = await call("POST", "/api/regalo", me, { name: "Leo", email: KID });
    assert.equal(made.status, 200, JSON.stringify(made.data)); assert.deepEqual(made.data.missing, []); token = made.data.token;
    assert.equal((await db.rawQuery("SELECT 1 FROM records WHERE data::text LIKE $1", [`%${token}%`])).length, 0, "el enlace no se guarda en claro");
  });
  await t.test("él crea su contraseña una sola vez; el fundador entra con la suya de siempre", async () => {
    assert.equal((await call("POST", "/api/auth/regalo/abrir", {}, { token: "A".repeat(43) })).status, 410);
    assert.equal((await call("POST", "/api/auth/regalo/abrir", {}, { token })).status, 200);
    assert.equal((await call("POST", "/api/auth/regalo/crear", {}, { token: "A".repeat(43), email: KID, password: PASS })).status, 410);
    const choose = (email: string, password: string) => call("POST", "/api/auth/regalo/crear", {}, { token, email, password });
    assert.equal((await choose("otro@example.test", PASS)).status, 422, "un correo mal escrito se dice, no se calla");
    assert.equal((await choose("Hijodeprueba@gmail.com", "primera-contra")).data.email, KID, "Gmail no distingue los puntos");
    assert.equal((await choose(KID.toUpperCase(), "primera-contra")).data.email, KID);
    assert.equal(typeof await login(KID, "primera-contra"), "object");
    assert.equal((await choose(KID, PASS)).status, 200, "los primeros días puede volver a elegirla");
    assert.equal(await login(KID, "primera-contra"), 401);
    const saved = (await db.rawQuery<{ data: { link: { expiresAt: number } } }>("SELECT data FROM records WHERE kind='gift-guests'"))[0]!.data;
    await db.rawQuery("UPDATE records SET data=$1::jsonb WHERE kind='gift-guests'", [JSON.stringify({ ...saved, link: { ...saved.link, expiresAt: saved.link.expiresAt - 3 * 86_400_000 } })]);
    assert.equal((await choose(KID, "otra-distinta")).status, 200);
    assert.equal(await login(KID, "otra-distinta"), 401, "pasados unos días, el enlace ya no cambia la contraseña");
    assert.equal((await call("POST", "/api/auth/regalo/crear", {}, { token, email: CANONICAL_OWNER_EMAIL, password: "me-cuelo-aqui" })).status, 200);
    assert.equal(await login(CANONICAL_OWNER_EMAIL, "me-cuelo-aqui"), 401, "el enlace no toca otras cuentas");
    assert.equal(typeof await login(CANONICAL_OWNER_EMAIL, BOSS_PASS), "object");
    kid = await login(KID, PASS) as Headers; assert.equal(typeof kid, "object");
  });
  await t.test("es del equipo humano y puede llamar a todos los que tiene su padre", async () => {
    const who = (await call("GET", "/api/auth/me", kid)).data as never as { tenantId: string; companies: { role: string }[] };
    assert.equal(who.tenantId, TENANT); assert.deepEqual(who.companies.map((c) => c.role), ["member"]);
    const names = async (h: Headers) => ((await call("GET", "/api/calls", h)).data.agents as { name: string }[]).map((a) => a.name).sort();
    const his = await names(kid); assert.deepEqual(his, await names(me)); assert.ok(his.includes("Gonzo") && his.some((n) => /laia/i.test(n)));
    assert.equal((await call("GET", "/api/regalo", kid)).status, 403);
  });
  let mission: { id: string; version: number; notes: string } | undefined;
  await t.test("LAIA sabe que es él y sigue la misión tal como el fundador la deja en su Agenda", async () => {
    const day = (await call("GET", "/api/agenda?desde=2026-12-25&hasta=2026-12-25", me)).data.items as ({ person: string; category: string; time: string; priority: string } & NonNullable<typeof mission>)[];
    const own = day.filter((i) => i.category === "Leo"); assert.deepEqual(own.map((i) => [i.person, i.time, i.priority]).sort(), [["laia", "06:00", "alta"], ["lucas", "06:00", "alta"]]);
    mission = own.find((i) => i.person === "laia")!; assert.ok(mission.notes.length <= 2000);
    const hilo = await thread(kid), first = await say(hilo, "¡Hola, LAIA! Acabo de abrir mi regalo.", kid);
    assert.match(first, /Estás hablando con Leo, hijo del fundador/); assert.match(first, /pásame con Gonzo/); assert.match(first, /francés, inglés, español/);
    const saved = await call("PATCH", `/api/agenda/${mission.id}`, me, { version: mission.version, notes: "Pregúntale por su guitarra morada." });
    assert.equal(saved.status, 200);
    const next = await say(hilo, "¿Qué más? Tengo pasión por el piano.", kid);
    assert.match(next, /guitarra morada/); assert.doesNotMatch(next, /francés, inglés, español/);
    const gonzo = await say(hilo, "Pásame con Gonzo", kid);
    assert.match(gonzo, /"displayName":"Gonzo"/); assert.match(gonzo, /Estás hablando con Leo/); assert.match(gonzo, /crear sus propios juegos/); assert.doesNotMatch(gonzo, /guitarra morada/);
  });
  await t.test("el fundador, llegando por el enlace, es tratado como su hijo; en sus otros chats, no", async () => {
    const usual = await thread(me), gift = await thread(me);
    assert.equal((await call("POST", "/api/regalo/llegada", me, { threadId: gift })).status, 200);
    const his = await say(gift, "¡Hola, LAIA! Acabo de abrir mi regalo.", me);
    assert.match(his, /Estás hablando con Leo/); assert.match(his, /guitarra morada/);
    // Con el fundador, LAIA y Gonzo saben quién es su hijo, que hablaron con él y quién es cada uno.
    const mine = await say(usual, "¿Has hablado con mi hijo?", me);
    assert.doesNotMatch(mine, /Estás hablando con Leo/); assert.match(mine, /Ahora hablas con el fundador, no con su hijo. Su hijo se llama Leo/);
    assert.match(mine, /Tú hablaste con Leo por última vez el /); assert.match(mine, /Gonzo habló con Leo por última vez el /); assert.match(mine, /«pásame con Gonzo» se pone él/);
    assert.match(mine, /probó el regalo con su propia cuenta .* haciendo de Leo\. Quien hablaba en esas charlas era el fundador, no su hijo/); assert.doesNotMatch(mine, /pasión por el piano/, "lo que contó su hijo no se le pasa");
    const gonzo = await say(usual, "Pásame con Gonzo", me);
    assert.match(gonzo, /"displayName":"Gonzo"/); assert.match(gonzo, /Tú hablaste con Leo por última vez/);
    const worker = await thread(other);
    assert.doesNotMatch(await say(await thread(other), "Hola", other), /Leo/, "nadie más de la empresa sabe de su familia");
    await call("POST", "/api/regalo/llegada", other, { threadId: worker });
    assert.equal((await db.rawQuery("SELECT 1 FROM records WHERE kind='gift-arrivals'")).length, 1, "solo el fundador puede probarlo así");
  });
  await t.test("otro enlace no repite tareas ni activaciones y le deja elegir contraseña de nuevo", async () => {
    const again = await call("POST", "/api/regalo", me, { name: "Leo", email: KID });
    assert.equal(again.status, 200); assert.deepEqual(again.data.missing, []);
    assert.equal((await call("POST", "/api/auth/regalo/abrir", {}, { token })).status, 410, "el anterior deja de valer");
    const items = (await call("GET", "/api/agenda?desde=2026-12-25&hasta=2026-12-25", me)).data.items as { category: string }[];
    assert.equal(items.filter((i) => i.category === "Leo").length, 2);
    assert.equal((await call("POST", "/api/auth/regalo/crear", {}, { token: again.data.token, email: KID, password: "clave-nueva-larga" })).status, 200);
    assert.equal(typeof await login(KID, "clave-nueva-larga"), "object");
  });
});
