import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createHash } from "node:crypto";
import { createApp } from "../apps/server/src/app.ts";
import { CANONICAL_OWNER_EMAIL, CANONICAL_TENANT_ID } from "../apps/server/src/canonical-owner.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { familyProfile, familySession, type Member } from "../apps/server/src/family.ts";
import { systemFor } from "../apps/server/src/family-voice.ts";
import { welcomeSteps } from "../packages/domain/src/family-welcome.ts";
import { UserService, type User } from "../apps/server/src/users.ts";
import { testConfig } from "./helpers/config.ts";

let db: Store, app: Awaited<ReturnType<typeof createApp>>["app"], dataDir: string, users: UserService, founder: string, other: string, kid = "", tokenLink = "";
const sent: { url: string; body: Record<string, unknown> }[] = [];
let cut = false, voiceDown = false;
const saved = { ...process.env };
const EMAIL = "hijo@example.test", PASS = "una-clave-larga";

const call = (path: string, { method = "GET", token, body }: { method?: string; token?: string; body?: unknown } = {}) => app.request(path, {
  method, headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
const session = async (user: User) => { const t = `s-${user.id}`; await db.put("system", "sessions", { id: createHash("sha256").update(t).digest("hex"), owner: user.id, expiresAt: Date.now() + 1e6 }); return t; };

before(async () => {
  for (const key of Object.keys(process.env)) if (/_LLM_|MUSE|OPEN_?ROUTER/.test(key)) delete process.env[key];
  Object.assign(process.env, { SLOW_LLM_PROVIDER: "openrouter", SLOW_LLM_API_KEY: "k", SLOW_LLM_MODEL: "deepseek/deepseek-v3.2" });
  db = await createStore(); dataDir = await mkdtemp(join(tmpdir(), "familia-")); users = new UserService(db);
  const transport = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input), body = JSON.parse(String(init?.body)) as Record<string, unknown>; sent.push({ url, body });
    if (url.includes("elevenlabs")) return voiceDown ? new Response("", { status: 401 }) : new Response(new Uint8Array([1, 2, 3]));
    const chunk = (delta: object, finish: string | null = null) => `data: ${JSON.stringify({ id: "1", object: "chat.completion.chunk", created: 1, model: "m", choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`;
    return new Response(chunk({ role: "assistant", content: "Vamos " }) + chunk({ content: "por partes." }) + (cut ? "" : chunk({}, "stop") + "data: [DONE]\n\n"), { headers: { "Content-Type": "text/event-stream" } });
  }) as typeof fetch;
  ({ app } = await createApp(db, testConfig({ mode: "live", dataDir, elevenLabsApiKey: "voz", elevenLabsVoiceId: "laia-voz" }), { familyFetch: transport }));
  const boss = await users.create({ email: CANONICAL_OWNER_EMAIL, name: "Fundador", password: "clave-del-fundador" }), member = await users.create({ email: "empleado@example.test", name: "Otra persona", password: "clave-del-empleado" });
  const now = new Date().toISOString();
  await db.put("system", "tenant-membership", { id: CANONICAL_TENANT_ID, tenantId: CANONICAL_TENANT_ID, displayName: "Agntia Pro", adminUserId: boss.id, adminEmail: boss.email, createdAt: now, updatedAt: now });
  for (const [u, role] of [[boss, "owner"], [member, "admin"]] as const) {
    await db.put(u.id, "user-tenants", { id: CANONICAL_TENANT_ID, tenantId: CANONICAL_TENANT_ID, userId: u.id, role, createdAt: now });
    await db.put(u.id, "tenant-membership", { id: "default", tenantId: CANONICAL_TENANT_ID, updatedAt: now });
  }
  founder = await session(boss); other = await session(member);
});
after(async () => { for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]; Object.assign(process.env, saved); await db.close(); await rm(dataDir, { recursive: true, force: true }); });

const invite = async (body: object = {}) => { const r = await call("/api/familia-admin/invitacion", { method: "POST", token: founder, body: { name: "Leo", email: EMAIL, school: "La física la sacamos juntos.", ...body } }); return { status: r.status, data: await r.json() as { token: string; member: Record<string, unknown> } }; };
const join_ = (body: object) => call("/api/auth/familia/entrar", { method: "POST", body: { token: tokenLink, email: EMAIL, password: PASS, confirmation: PASS, ...body } });

test("solo el fundador prepara el espacio", async () => {
  assert.equal((await call("/api/familia-admin")).status, 401);
  assert.equal((await call("/api/familia-admin", { token: other })).status, 403);
  assert.equal((await call("/api/familia-admin/invitacion", { method: "POST", token: other, body: { name: "x", email: EMAIL } })).status, 403);
  assert.deepEqual(await (await call("/api/familia-admin", { token: founder })).json(), { member: null });
  assert.equal((await invite({ email: CANONICAL_OWNER_EMAIL })).status, 422);
  assert.equal((await invite({ email: "empleado@example.test" })).status, 409);
  const { status, data } = await invite(); assert.equal(status, 200); tokenLink = data.token;
  assert.doesNotMatch(JSON.stringify(await db.get("system", "family-member", "member")), new RegExp(tokenLink), "el enlace no se guarda en claro");
});
test("entra con su correo y la contraseña dos veces, una sola vez por enlace", async () => {
  assert.equal((await (await call("/api/auth/familia/abrir", { method: "POST", body: { token: tokenLink } })).json() as { name: string }).name, "Leo");
  assert.equal((await call("/api/auth/familia/abrir", { method: "POST", body: { token: "A".repeat(43) } })).status, 410);
  assert.equal((await join_({ confirmation: "otra-distinta" })).status, 422);
  assert.equal((await join_({ email: "otro@example.test" })).status, 422);
  assert.equal((await join_({ password: "corta", confirmation: "corta" })).status, 422);
  const both = await Promise.all([join_({ email: "Hijo@Example.test " .trim() }), join_({})]);
  assert.deepEqual(both.map((r) => r.status).sort(), [201, 410]);
  const data = await both.find((r) => r.status === 201)!.json() as { token: string; user: { family: string; id: string } };
  assert.equal(data.user.family, "completo"); kid = data.token;
  const login = await call("/api/auth/login", { method: "POST", body: { email: EMAIL, password: PASS } });
  assert.equal(login.status, 200); assert.equal((await login.json() as { user: { family: string } }).user.family, "completo");
});
test("con acceso completo ve la aplicación como miembro, nunca como dueño", async () => {
  const me = await (await call("/api/auth/me", { token: kid })).json() as { family: string; tenantId: string; companies: { role: string }[] };
  assert.deepEqual([me.family, me.tenantId, me.companies.map((c) => c.role)], ["completo", CANONICAL_TENANT_ID, ["member"]]);
  for (const path of ["/api/threads", "/api/projects"]) assert.equal((await call(path, { token: kid })).status, 200, path);
  for (const path of ["/api/familia-admin", "/api/code/health", "/api/auth/users", "/api/admin/tenants"]) assert.equal((await call(path, { token: kid })).status, 403, path);
  assert.equal((await call("/api/familia-admin/acceso", { method: "POST", token: kid, body: { access: "completo" } })).status, 403);
});
test("limitado a su espacio no puede abrir nada de la empresa", async () => {
  assert.equal((await call("/api/familia-admin/acceso", { method: "POST", token: founder, body: { access: "solo" } })).status, 200);
  assert.equal((await (await call("/api/auth/me", { token: kid })).json() as { family: string }).family, "solo");
  const paths = ["/api/threads", "/api/tasks", "/api/files", "/api/rag", "/api/company", "/api/agenda", "/api/familia-admin", "/api/auth/users", "/api/admin/tenants", "/api/code/health", "/api/cognition-v2", "/api/agui", "/api/workspace", "/api/calls", "/api/transversal/inbox", "/api/familia-otra"];
  for (const path of paths) assert.equal((await call(path, { token: kid })).status, 403, path);
  for (const [path, method] of [["/api/auth/switch-tenant", "POST"], ["/api/auth/me", "PATCH"], ["/api/threads", "POST"]] as const)
    assert.equal((await call(path, { method, token: kid, body: { tenantId: CANONICAL_TENANT_ID } })).status, 403, path);
  assert.equal((await app.request("/api/threads", { headers: { Authorization: `Bearer ${kid}`, "X-Tenant-Id": CANONICAL_TENANT_ID } })).status, 403);
  assert.equal((await call("/api/familia", { token: founder })).status, 403, "ni el espacio es de otra cuenta");
});
test("la bienvenida sigue su orden, recuerda por dónde va y habla con la voz de cada uno", async () => {
  const space = await (await call("/api/familia", { token: kid })).json() as { steps: { id: string; text: string; speaker: string }[]; welcome: Member["welcome"] };
  assert.deepEqual(space.steps.map((s) => s.id), ["hola", "cole", "idiomas", "reto", "espacio", "gonzo", "juego", "final"]);
  assert.equal(space.steps[3]!.text, "La física la sacamos juntos."); assert.match(space.steps[0]!.text, /Leo.*inteligencia artificial/s);
  assert.equal((await call("/api/familia", { method: "PATCH", token: kid, body: { step: "inventado" } })).status, 422);
  await call("/api/familia", { method: "PATCH", token: kid, body: { step: "idiomas", language: "francés", color: "azul" } });
  const again = await (await call("/api/familia", { token: kid })).json() as { language: string; color: string; welcome: Member["welcome"] };
  assert.deepEqual([again.language, again.color, again.welcome.step, again.welcome.doneAt], ["francés", "azul", "idiomas", null]);
  sent.length = 0;
  for (const step of ["hola", "hola", "juego"]) { const r = await call(`/api/familia/voz/${step}`, { token: kid }); assert.equal(r.headers.get("content-type"), "audio/mpeg"); assert.equal((await r.arrayBuffer()).byteLength, 3); }
  assert.equal(sent.length, 2, "la misma frase no se paga dos veces"); assert.match(sent[0]!.url, /laia-voz/); assert.doesNotMatch(sent[1]!.url, /laia-voz/);
  voiceDown = true; assert.equal((await call("/api/familia/voz/cole", { token: kid })).status, 502); voiceDown = false;
  assert.equal((await call("/api/familia/voz/nada", { token: kid })).status, 404);
});
test("conversa, se guarda por separado y sin permitir que nadie aprenda de lo que escribe", async () => {
  sent.length = 0;
  const r = await call("/api/familia/chat/laia", { method: "POST", token: kid, body: { text: "No entiendo la fuerza" } });
  assert.equal(await r.text(), "Vamos por partes.");
  const body = sent[0]!.body as { provider: unknown; model: string; messages: { role: string; content: string }[] };
  assert.deepEqual(body.provider, { data_collection: "deny" }); assert.equal(body.model, "deepseek/deepseek-v3.2");
  assert.match(body.messages[0]!.content, /Eres LAIA/);
  const list = async (who: string) => (await (await call(`/api/familia/chat/${who}`, { token: kid })).json() as { messages: { id: string; role: string }[] }).messages;
  assert.deepEqual((await list("laia")).map((m) => m.role), ["user", "assistant"]); assert.equal((await list("laia"))[1]!.id, r.headers.get("x-message-id")); assert.equal((await list("gonzo")).length, 0);
  assert.equal((await call(`/api/familia/chat/laia/voz/${(await list("laia"))[1]!.id}`, { token: kid })).status, 200);
  assert.equal((await call(`/api/familia/chat/laia/voz/${(await list("laia"))[0]!.id}`, { token: kid })).status, 404);
  cut = true; const broken = await call("/api/familia/chat/laia", { method: "POST", token: kid, body: { text: "otra" } });
  await assert.rejects(broken.text()); cut = false;
  assert.equal((await list("laia")).length, 2, "una respuesta cortada no se guarda");
  assert.equal(await (await call("/api/familia/chat/laia", { method: "POST", token: kid, body: { text: "¿sigues?" } })).text(), "Vamos por partes.");
  assert.equal((await call("/api/familia/chat/marcos", { method: "POST", token: kid, body: { text: "hola" } })).status, 422);
});
test("hay un tope diario", async () => {
  const m = (await db.get<Member>("system", "family-member", "member"))!;
  await db.put("system", "family-member", { ...m, usage: { day: new Date().toISOString().slice(0, 10), count: 150 } });
  assert.equal((await call("/api/familia/chat/gonzo", { method: "POST", token: kid, body: { text: "hola" } })).status, 429);
  await db.put("system", "family-member", m);
});
test("si olvida la contraseña, otro enlace; y el fundador puede cerrar el acceso", async () => {
  const again = await invite(); tokenLink = again.data.token; assert.equal(again.data.member.joined, true);
  assert.equal((await join_({ password: "clave-nueva-larga", confirmation: "clave-nueva-larga" })).status, 201);
  assert.equal((await call("/api/auth/login", { method: "POST", body: { email: EMAIL, password: PASS } })).status, 401);
  assert.equal((await db.list("system", "users")).length, 3);
  assert.equal((await call("/api/familia-admin/acceso", { method: "POST", token: founder, body: { active: false } })).status, 200);
  assert.equal((await call("/api/familia", { token: kid })).status, 403); assert.equal((await call("/api/auth/me", { token: kid })).status, 403);
});
test("no usa el carril que permite entrenar y no promete lo que no hace", () => {
  assert.equal(familyProfile({ MUSE_API_KEY: "k" } as NodeJS.ProcessEnv), undefined);
  assert.equal(familyProfile({ FAST_LLM_PROVIDER: "openrouter", FAST_LLM_API_KEY: "k", FAST_LLM_MODEL: "meta/muse-spark-1.3-contributor" } as NodeJS.ProcessEnv)?.model, "deepseek/deepseek-v3.2");
  assert.match(systemFor("gonzo", { name: "Leo" }), /todavía no puedes colocar/); assert.match(systemFor("laia", { name: "Leo" }), /112/);
  assert.ok(welcomeSteps({ name: "Leo" }).every((s) => s.text.length < 500));
  assert.equal(typeof familySession, "function");
});
