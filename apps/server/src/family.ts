// FAMILIA_V1 - el espacio de un hijo del fundador dentro de la misma instalación.
//
// La cuenta lleva la marca `family`. "completo": además de su espacio entra en la empresa como miembro, nunca como
// propietario ni administrador. "solo": app.ts le cierra toda la API salvo estas rutas. Lo elige el fundador y se
// comprueba en cada petición. Entra por una invitación suya: enlace de un solo uso, atado a un correo, que caduca. El correo y el nombre viven en la base de datos,
// nunca en el código.
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { Auth } from "./auth.ts";
import { STARTING_VOICES } from "./call-voices.ts";
import { CANONICAL_TENANT_ID, isCanonicalOwnerEmail } from "./canonical-owner.ts";
import type { Config } from "./config.ts";
import type { TenantService } from "./engine/tenant.ts";
import type { Store } from "./db.ts";
import { languageModelForProfile } from "./engine/language-model.ts";
import { AppError } from "./errors.ts";
import { DEFAULT_SLOW_MODEL, laneEnvironment, OPENROUTER_BASE_URL, type LaneProfile } from "./llm-config.ts";
import { openRouterLaneKey } from "./modelos.ts";
import { RateLimiter } from "./rate-limit.ts";
import { type Speaker, WELCOME_SOP, welcomeSteps } from "../../../packages/domain/src/family-welcome.ts";
import { systemFor } from "./family-voice.ts";
import { hashPassword, type User, UserService } from "./users.ts";

const KIND = "family-member", CHATS = "family-chats", SLOT = "member";
const INVITE_MS = 7 * 24 * 60 * 60 * 1000, DAILY = 150, KEEP = 200, CONTEXT = 24;
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const day = () => new Date().toISOString().slice(0, 10);

export type Access = NonNullable<User["family"]>;
interface Invite { digest: string; expiresAt: number }
export interface Member {
  id: string; name: string; email: string; school: string; userId: string | null; invite: Invite | null;
  access: Access;
  voices: Partial<Record<Speaker, string>>;
  welcome: { sop: string; version: number; step: string | null; doneAt: string | null };
  language?: string; color?: string; usage?: { day: string; count: number };
}
interface Message { id: string; role: "user" | "assistant"; text: string; at: string }
interface Chat { id: string; messages: Message[] }

const freshWelcome = (): Member["welcome"] => ({ sop: WELCOME_SOP.id, version: WELCOME_SOP.version, step: null, doneAt: null });
const agentKey = z.enum(["laia", "gonzo"]);
const profileInput = z.strictObject({ name: z.string().trim().min(1, "Escribe su nombre").max(40), email: z.email({ message: "Escribe un correo válido" }), school: z.string().trim().max(600).default(""), access: z.enum(["solo", "completo"]).default("completo") });
const joinInput = z.strictObject({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/), email: z.email({ message: "Escribe un correo válido" }), password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(200), confirmation: z.string().max(200) });

/** Trozos de texto según llegan. Un corte a medias es un error, nunca una respuesta completa. */
async function* answerParts(profile: LaneProfile, transport: typeof fetch, system: string, messages: readonly Pick<Message, "role" | "text">[]): AsyncGenerator<string> {
  const { stream } = await languageModelForProfile({ ...profile, quick: true }, profile.provider === "openrouter" ? privately(transport) : transport).doStream({
    prompt: [{ role: "system", content: system }, ...messages.map((m) => ({ role: m.role, content: [{ type: "text" as const, text: m.text }] }))],
    maxOutputTokens: 1500, abortSignal: AbortSignal.timeout(90_000),
  });
  const reader = stream.getReader();
  let finished = false;
  try {
    for (let next = await reader.read(); !next.done; next = await reader.read()) {
      if (next.value.type === "error") throw new Error("FAMILY_PROVIDER_FAILED");
      if (next.value.type === "text-delta" && next.value.delta) yield next.value.delta;
      // Si el proveedor corta sin decir por qué ha terminado, la respuesta está a medias.
      if (next.value.type === "finish") finished = ["stop", "length"].includes(next.value.finishReason.unified);
    }
  } finally { await reader.cancel().catch(() => undefined); }
  if (!finished) throw new Error("FAMILY_ANSWER_INCOMPLETE");
}

export interface FamilyDeps { db: Store; auth: Pick<Auth, "owner">; users: UserService; config: Config; fetch?: typeof fetch; env?: NodeJS.ProcessEnv }

/** No se usa el carril Fast: su modelo barato permite al proveedor aprender de lo que se le envía. */
export function familyProfile(env: NodeJS.ProcessEnv = process.env): LaneProfile | undefined {
  const key = openRouterLaneKey(env);
  if (key) return { provider: "openrouter", model: env.FAMILY_LLM_MODEL?.trim() || DEFAULT_SLOW_MODEL, apiKey: key, baseUrl: OPENROUTER_BASE_URL };
  const slow = laneEnvironment("slow", env);
  return slow.provider && slow.provider !== "meta" && slow.model && slow.apiKey ? slow as LaneProfile : undefined;
}
/** OpenRouter solo puede usar proveedores que no guardan ni entrenan con lo que escribe un menor. */
const privately = (transport: typeof fetch): typeof fetch => (url, init) =>
  transport(url, typeof init?.body === "string" ? { ...init, body: JSON.stringify({ ...JSON.parse(init.body), provider: { data_collection: "deny" } }) } : init);

export const familyUser = (user: User) => ({ id: user.id, email: user.email, name: user.name, role: user.role, setup: user.setup, family: user.family! });

export async function familySession(db: Store, user: User) {
  const token = randomBytes(32).toString("base64url");
  await db.put("system", "sessions", { id: digest(token), owner: user.id, expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000 });
  return { token, mode: "live" as const, user: familyUser(user) };
}

/** Marca y membresía cambian juntas. Nunca toca la de otra persona ni concede más que "member". */
async function grant(tx: Store, tenants: TenantService, userId: string, access: Access, active?: boolean): Promise<void> {
  const record = await tx.get<{ id: string; data: User; passwordHash: string }>("system", "users", userId), now = new Date().toISOString();
  if (!record?.data.family) throw new AppError("Esa cuenta no es de este espacio", 409);
  await tx.put("system", "users", { ...record, data: { ...record.data, family: access, ...(active === undefined ? {} : { active }), updatedAt: now } });
  if (access === "completo") {
    await tx.insertIfAbsent("system", "tenant-membership-mode", { id: CANONICAL_TENANT_ID, durable: true });
    await tx.put(userId, "user-tenants", { id: CANONICAL_TENANT_ID, tenantId: CANONICAL_TENANT_ID, userId, role: "member", createdAt: now });
    await tx.put(userId, "tenant-membership", { id: "default", tenantId: CANONICAL_TENANT_ID, updatedAt: now });
  } else {
    await tx.remove(userId, "user-tenants", CANONICAL_TENANT_ID);
    await tx.remove(userId, "tenant-membership", "default");
  }
  tenants.invalidate(userId);
}

const load = (db: Store) => db.get<Member>("system", KIND, SLOT);
/** Lee y guarda bajo cerrojo: dos pestañas no se pisan el avance ni el límite diario. */
async function change(db: Store, edit: (member: Member, tx: Store) => Member | Promise<Member>): Promise<Member> {
  return db.transaction(async (tx) => {
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", ["family-member-v1"]);
    const member = await tx.get<Member>("system", KIND, SLOT);
    if (!member) throw new AppError("Este espacio ya no existe", 404);
    const next = await edit(member, tx);
    await tx.put("system", KIND, next);
    return next;
  });
}

/** Solo el fundador: preparar el espacio, dar el enlace y cerrar o abrir el acceso. */
export function familyAdminRoutes({ db, tenants, voices }: { db: Store; tenants: TenantService; voices: (owner: string) => Promise<Member["voices"]> }) {
  const app = new Hono<{ Variables: { owner: string } }>();
  const view = async (member: Member | null) => {
    if (!member) return { member: null };
    const user = member.userId ? await new UserService(db).getById(member.userId) : null;
    return { member: { name: member.name, email: member.email, school: member.school, access: member.access, joined: Boolean(user), active: user?.active ?? null,
      invited: Boolean(member.invite && member.invite.expiresAt > Date.now()), welcomed: Boolean(member.welcome.doneAt) } };
  };
  app.get("/", async (c) => { c.header("Cache-Control", "no-store"); return c.json(await view(await load(db))); });
  app.post("/invitacion", async (c) => {
    const input = profileInput.parse(await c.req.json()), email = input.email.trim().toLowerCase();
    if (isCanonicalOwnerEmail(email)) throw new AppError("Ese es tu correo. Escribe el suyo.", 422);
    const chosen = await voices(c.get("owner")), token = randomBytes(32).toString("base64url");
    const member = await db.transaction(async (tx) => {
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", ["family-member-v1"]);
      const before = await tx.get<Member>("system", KIND, SLOT), owner = await new UserService(tx).getByEmail(email);
      if (owner && owner.id !== before?.userId) throw new AppError("Ese correo ya tiene una cuenta en AgntiaPro", 409);
      if (before?.userId && before.email !== email) throw new AppError("Ya entró con otro correo. Su cuenta no se puede cambiar de correo desde aquí.", 409);
      const next: Member = { ...(before ?? { id: SLOT, userId: null, welcome: freshWelcome() }), name: input.name, email, school: input.school, access: input.access, voices: chosen,
        invite: { digest: digest(token), expiresAt: Date.now() + INVITE_MS } };
      await tx.put("system", KIND, next);
      if (next.userId) await grant(tx, tenants, next.userId, next.access);
      return next;
    });
    if (member.userId) tenants.invalidate(member.userId);
    c.header("Cache-Control", "no-store");
    return c.json({ ...(await view(member)), token });
  });
  app.post("/acceso", async (c) => {
    const input = z.strictObject({ active: z.boolean().optional(), access: z.enum(["solo", "completo"]).optional() }).parse(await c.req.json());
    const member = await change(db, async (m, tx) => {
      if (!m.userId && input.active !== undefined) throw new AppError("Todavía no ha creado su cuenta", 409);
      const access = input.access ?? m.access;
      if (m.userId) await grant(tx, tenants, m.userId, access, input.active);
      return { ...m, access };
    });
    if (member.userId) tenants.invalidate(member.userId);
    return c.json(await view(member));
  });
  return app;
}

/** Sin sesión: abrir el regalo y crear la contraseña. */
export function familyJoinRoutes({ db, config, tenants }: Pick<FamilyDeps, "db" | "config"> & { tenants: TenantService }) {
  const app = new Hono();
  const limiter = new RateLimiter(20, 15 * 60 * 1000);
  const limit = (address: string | undefined) => {
    if (!limiter.take(`family:${address?.split(",")[0]?.trim() || "local"}`).allowed) throw new AppError("Demasiados intentos. Prueba en unos minutos.", 429);
  };
  const matches = (member: Member | null, token: string): member is Member =>
    Boolean(member?.invite && member.invite.expiresAt > Date.now() && timingSafeEqual(Buffer.from(member.invite.digest, "hex"), Buffer.from(digest(token), "hex")));
  const EXPIRED = "Este enlace ya se ha usado o ha caducado. Pídele otro a papá.";
  app.use("*", async (c, next) => {
    if (config.authProvider !== "session" || config.personalSession) throw new AppError("El espacio familiar no está disponible en esta instalación", 503);
    c.header("Cache-Control", "no-store"); await next();
  });
  app.post("/abrir", async (c) => {
    limit(c.req.header("x-forwarded-for"));
    const { token } = joinInput.pick({ token: true }).parse(await c.req.json()), member = await load(db);
    if (!matches(member, token)) throw new AppError(EXPIRED, 410);
    return c.json({ name: member.name, returning: Boolean(member.userId) });
  });
  app.post("/entrar", async (c) => {
    limit(c.req.header("x-forwarded-for"));
    const input = joinInput.parse(await c.req.json());
    if (input.password !== input.confirmation) throw new AppError("Las dos contraseñas no son iguales", 422);
    const passwordHash = await hashPassword(input.password);
    const user = await db.transaction(async (tx) => {
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", ["family-member-v1"]);
      const member = await tx.get<Member>("system", KIND, SLOT);
      if (!matches(member, input.token)) throw new AppError(EXPIRED, 410);
      if (input.email.trim().toLowerCase() !== member.email) throw new AppError("Ese no es el correo que puso papá. Revísalo.", 422);
      const accounts = new UserService(tx);
      let user = member.userId ? await accounts.getById(member.userId) : null;
      if (user && !user.active) throw new AppError("Tu acceso está cerrado ahora mismo. Habla con papá.", 403);
      if (!user) {
        if (await accounts.getByEmail(member.email)) throw new AppError(EXPIRED, 410);
        user = await accounts.create({ email: member.email, name: member.name, password: randomBytes(32).toString("base64url"), role: "user", family: member.access });
      }
      const record = await tx.get<{ id: string; data: User; passwordHash: string }>("system", "users", user.id);
      if (!record?.data.family) throw new AppError(EXPIRED, 410);
      await tx.put("system", "users", { ...record, passwordHash });
      await grant(tx, tenants, user.id, member.access);
      await tx.put("system", KIND, { ...member, userId: user.id, invite: null });
      return { ...user, family: member.access };
    });
    tenants.invalidate(user.id);
    return c.json(await familySession(db, user), 201);
  });
  return app;
}

/** Con su sesión: lo único de la API que puede usar. Comprueba la cuenta en cada petición. */
export function familyRoutes({ db, auth, users, config, fetch: transport = fetch, env = process.env }: FamilyDeps) {
  const app = new Hono<{ Variables: { user: User; member: Member } }>();
  const busy = new Set<string>();
  app.use("*", bodyLimit({ maxSize: 16_000, onError: (c) => c.json({ error: "Es demasiado largo" }, 413) }));
  app.use("*", async (c, next) => {
    const id = await auth.owner(c.req.header("authorization")), [user, member] = await Promise.all([users.getById(id), load(db)]);
    if (!user?.family || !user.active || member?.userId !== user.id) throw new AppError("Este espacio no es de esta cuenta", 403);
    c.set("user", user); c.set("member", member); c.header("Cache-Control", "no-store");
    await next();
  });
  const chatOf = async (userId: string, agent: Speaker): Promise<Chat> => await db.get<Chat>("system", CHATS, `${userId}:${agent}`) ?? { id: `${userId}:${agent}`, messages: [] };

  app.get("/", (c) => {
    const m = c.get("member");
    return c.json({ name: m.name, language: m.language ?? null, color: m.color ?? null, welcome: m.welcome, steps: welcomeSteps(m), chat: Boolean(familyProfile(env)), voice: Boolean(config.elevenLabsApiKey) });
  });
  app.patch("/", async (c) => {
    const input = z.strictObject({ language: z.enum(["francés", "inglés", "español"]).optional(), color: z.enum(["violeta", "azul", "verde", "naranja", "rosa"]).optional(), step: z.string().max(40).optional(), done: z.literal(true).optional(), restart: z.literal(true).optional() }).parse(await c.req.json());
    if (input.step && !welcomeSteps(c.get("member")).some((s) => s.id === input.step)) throw new AppError("Ese paso no existe", 422);
    const next = await change(db, (m) => ({ ...m, ...(input.language ? { language: input.language } : {}), ...(input.color ? { color: input.color } : {}),
      welcome: input.restart ? { ...m.welcome, step: null } : { ...m.welcome, ...(input.step ? { step: input.step } : {}), ...(input.done ? { doneAt: m.welcome.doneAt ?? new Date().toISOString() } : {}) } }));
    return c.json({ language: next.language ?? null, color: next.color ?? null, welcome: next.welcome });
  });

  /** Voz de una escena o de una respuesta ya guardada: nunca de un texto que mande el navegador. */
  const speak = async (member: Member, speaker: Speaker, text: string, signal: AbortSignal): Promise<Uint8Array<ArrayBuffer>> => {
    const voice = member.voices[speaker] ?? (speaker === "laia" ? config.elevenLabsVoiceId : STARTING_VOICES["agntia-lucas"]?.id);
    if (!config.elevenLabsApiKey || !voice) throw new AppError("La voz no está disponible", 503);
    const folder = join(config.dataDir, "familia"), file = join(folder, `${digest(`${voice}\n${text}`)}.mp3`);
    const saved = await readFile(file).catch(() => null);
    if (saved?.length) return new Uint8Array(saved);
    const response = await transport(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`, {
      method: "POST", headers: { "Content-Type": "application/json", "xi-api-key": config.elevenLabsApiKey },
      body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }), signal: AbortSignal.any([signal, AbortSignal.timeout(45_000)]), redirect: "error",
    }).catch(() => null);
    if (!response?.ok) { await response?.body?.cancel(); throw new AppError("La voz no está disponible ahora", 502); }
    const audio = new Uint8Array(await response.arrayBuffer());
    if (!audio.length) throw new AppError("La voz no está disponible ahora", 502);
    // Guardarla ahorra pagarla dos veces; si el disco falla, se oye igual.
    const partial = `${file}.${randomUUID()}`;
    await mkdir(folder, { recursive: true, mode: 0o700 }).then(() => writeFile(partial, audio, { mode: 0o600 })).then(() => rename(partial, file)).catch(() => undefined);
    return audio;
  };
  const mp3 = (audio: Uint8Array<ArrayBuffer>) => new Response(audio, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  app.get("/voz/:step", async (c) => {
    const step = welcomeSteps(c.get("member")).find((s) => s.id === c.req.param("step"));
    if (!step) throw new AppError("Ese paso no existe", 404);
    return mp3(await speak(c.get("member"), step.speaker, step.text, c.req.raw.signal));
  });

  app.get("/chat/:agent", async (c) => c.json({ messages: (await chatOf(c.get("user").id, agentKey.parse(c.req.param("agent")))).messages }));
  app.get("/chat/:agent/voz/:id", async (c) => {
    const agent = agentKey.parse(c.req.param("agent")), message = (await chatOf(c.get("user").id, agent)).messages.find((m) => m.id === c.req.param("id") && m.role === "assistant");
    if (!message) throw new AppError("Ese mensaje no existe", 404);
    return mp3(await speak(c.get("member"), agent, message.text.replace(/[*_#`>]/g, "").slice(0, 1500), c.req.raw.signal));
  });
  app.post("/chat/:agent", async (c) => {
    const agent = agentKey.parse(c.req.param("agent")), user = c.get("user");
    const { text } = z.strictObject({ text: z.string().trim().min(1).max(3000) }).parse(await c.req.json());
    const profile = familyProfile(env);
    if (!profile) throw new AppError("El chat todavía no está conectado. Díselo a papá.", 503);
    const lock = `${user.id}:${agent}`;
    if (busy.has(lock)) throw new AppError("Espera a que termine de contestar", 409);
    busy.add(lock);
    try {
      const member = await change(db, (m) => {
        const count = m.usage?.day === day() ? m.usage.count : 0;
        if (count >= DAILY) throw new AppError("Por hoy ya hemos hablado un montón. Mañana seguimos.", 429);
        return { ...m, usage: { day: day(), count: count + 1 } };
      });
      const chat = await chatOf(user.id, agent), asked: Message = { id: randomUUID(), role: "user", text, at: new Date().toISOString() }, answerId = randomUUID();
      let failed = false;
      const parts = answerParts(profile, transport, systemFor(agent, member), [...chat.messages.slice(-CONTEXT), asked]);
      const first = await parts.next().catch(() => null);
      if (!first || first.done) throw new AppError("Ahora mismo no puedo contestar. Prueba otra vez en un momento.", 502);
      const encoder = new TextEncoder();
      let answer = "", open = true;
      const body = new ReadableStream<Uint8Array>({
        async start(controller) {
          const send = (piece: string) => { answer += piece; if (open) try { controller.enqueue(encoder.encode(piece)); } catch { open = false; } };
          try {
            send(first.value);
            for (let next = await parts.next(); !next.done; next = await parts.next()) send(next.value);
          } catch { failed = true; }
          try {
            // Se guarda aunque cierre la pestaña. Una respuesta cortada no se guarda como si estuviera entera.
            if (!failed && answer.trim()) await db.put("system", CHATS, { id: chat.id, messages: [...chat.messages, asked, { id: answerId, role: "assistant" as const, text: answer, at: new Date().toISOString() }].slice(-KEEP) });
            else failed = true;
          } catch { failed = true; } finally { busy.delete(lock); }
          if (open) try { if (failed) controller.error(new Error("FAMILY_ANSWER_INCOMPLETE")); else controller.close(); } catch { /* ya se fue */ }
        },
        cancel() { open = false; },
      });
      return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Message-Id": answerId } });
    } catch (error) { busy.delete(lock); throw error; }
  });
  return app;
}
