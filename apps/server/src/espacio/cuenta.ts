// CUENTA_AGNTIA_V1 - la cuenta propia de cada persona: su dirección de la empresa y una contraseña.
//
// No hay un segundo almacén de usuarios ni de sesiones: la dirección apunta a la persona que ya existe y la sesión es la
// misma que abren Google y GitHub. La empresa nunca ve ni elige la contraseña de nadie: entrega un enlace de un solo uso.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { Hono, type Context } from "hono";
import { z } from "zod";
import type { Config } from "../config.ts";
import type { Store } from "../db.ts";
import type { TenantService } from "../engine/tenant.ts";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import { AGENT_LOCAL, localPart } from "../mail/types.ts";
import { RateLimiter } from "../rate-limit.ts";
import { hashPassword, idiomaSchema, type User, type UserService } from "../users.ts";

const KIND = "agntia-accounts", SESSION_MS = 7 * 24 * 60 * 60 * 1000, INVITE_MS = 72 * 60 * 60 * 1000;
/** Quien acaba de demostrar quién es puede cambiar la contraseña sin saber la anterior. */
export const FRESH_MS = 30 * 60 * 1000;
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
/** Direcciones que no son de una persona: las de los agentes y las que otros usan para hacerse pasar por la empresa. */
const RESERVED = new Set([...Object.values(AGENT_LOCAL), "hola", "info", "admin", "administrador", "soporte", "seguridad", "facturas", "noreply", "no-reply", "postmaster", "abuse", "webmaster", "agntia"]);
export const personal = localPart.refine((v) => !RESERVED.has(v), "Esa dirección está reservada");
export const password = z.string().min(10, "Usa al menos 10 caracteres").max(200);
const token = z.string().regex(/^[A-Za-z0-9_-]{43}$/, "El enlace no es válido");

export interface Account { id: string; userId: string; tenantId: string; ready: boolean; invite: { digest: string; expiresAt: number } | null; createdAt: string; /** Solo en un espacio de familia: qué es de los demás («Mamá», «Hijo»…). */ rotulo?: string }
interface Session { id: string; owner: string; expiresAt: number; tenantId?: string; renewed?: boolean }

/** El dominio de las direcciones: el del correo si está encendido; si no, el de la propia web. */
export function accountDomain(publicUrl: string, env: NodeJS.ProcessEnv = process.env): string {
  const mail = env.MAIL_DOMAIN?.trim().toLowerCase();
  if (mail) return mail;
  const host = new URL(publicUrl).hostname, parts = host.split(".");
  return parts.length > 2 && !/^[\d.]+$/.test(host) ? parts.slice(1).join(".") : parts.length === 2 ? host : "agntia.local";
}

export interface AccountDeps {
  db: Store; users: UserService; tenants: TenantService; config: Config; domain: string;
  /** Prepara el espacio de quien entra. Nunca impide entrar. */ afterLogin?: (owner: string) => Promise<void>;
  /** FAMILIA_V1 - si ese espacio es de una familia: puede haber varias personas al cargo y ninguna toca la cuenta de otra. */ familia?: (tenantId: string) => Promise<boolean>;
  /** Crea su buzón si el correo está encendido. */ mailbox?: (ownerId: string, tenantId: string, local: string, user: User) => Promise<void>;
}

export class Accounts {
  constructor(readonly deps: AccountDeps) {}
  private get db() { return this.deps.db; }
  address(raw: string): string { const text = raw.trim().toLowerCase(), at = `@${this.deps.domain}`; return text.endsWith(at) ? text : `${text.replace(/@.*$/, "@otro")}${text.includes("@") ? "" : at}`; }
  async byUser(userId: string, tenantId: string): Promise<Account | null> { return (await this.all(tenantId)).find((a) => a.userId === userId) ?? null; }
  async all(tenantId: string): Promise<Account[]> { return (await this.db.list<Account>("system", KIND, { limit: 5000 })).filter((a) => a.tenantId === tenantId); }

  async open(user: User) {
    const secret = randomBytes(32).toString("base64url");
    await this.db.put("system", "sessions", { id: digest(secret), owner: user.id, expiresAt: Date.now() + SESSION_MS });
    if (this.deps.afterLogin) await this.deps.afterLogin(user.id).catch((error: unknown) => backgroundFailure("agntia account login", error));
    return { token: secret, mode: this.deps.config.mode, user: { id: user.id, email: user.email, name: user.name, role: user.role, setup: user.setup, ...(user.idioma ? { idioma: user.idioma } : {}) } };
  }
  /** El mismo error y el mismo trabajo para una dirección que no existe y para una contraseña equivocada. */
  async login(direccion: string, secret: string) {
    const account = await this.db.get<Account>("system", KIND, this.address(direccion)), known = account?.ready ? await this.deps.users.getById(account.userId) : null;
    if (!known) await hashPassword("contraseña-de-relleno");
    const user = known && await this.deps.users.verifyCredentials(known.email, secret);
    if (!account || !user || user.id !== account.userId || !await this.deps.tenants.findMembership(user.id, account.tenantId)) throw new AppError("La dirección o la contraseña no son correctas", 401);
    return this.open(user);
  }
  private async invited(secret: string): Promise<Account> {
    const wanted = digest(secret), found = (await this.db.list<Account>("system", KIND, { limit: 5000 })).find((a) => a.invite && timingSafeEqual(Buffer.from(a.invite.digest), Buffer.from(wanted)));
    if (!found?.invite || found.invite.expiresAt < Date.now()) throw new AppError("Este enlace ya no sirve. Pide otro a quien te invitó.", 410);
    return found;
  }
  async welcome(secret: string) { const a = await this.invited(secret), user = await this.deps.users.getById(a.userId); return { direccion: a.id, nombre: user?.name ?? "" }; }
  async claim(secret: string, chosen: string) {
    const a = await this.invited(secret), user = await this.deps.users.getById(a.userId);
    if (!user?.active) throw new AppError("Esta cuenta está desactivada", 403);
    // Primero se gasta el enlace: dos aperturas a la vez no pueden poner dos contraseñas.
    if (!await this.db.compareAndSwap<Account>("system", KIND, a.id, { invite: a.invite }, { invite: null, ready: true })) throw new AppError("Este enlace ya se ha usado", 409);
    await this.deps.users.update(user.id, { password: chosen });
    await this.closeSessions(user.id);
    return this.open(user);
  }
  async closeSessions(userId: string, keep?: string): Promise<number> {
    const mine = (await this.db.list<Session>("system", "sessions", { limit: 50_000 })).filter((s) => s.owner === userId && s.id !== keep);
    for (const s of mine) await this.db.remove("system", "sessions", s.id);
    return mine.length;
  }
  async invite(account: Account): Promise<string> {
    const secret = randomBytes(32).toString("base64url");
    if (!await this.db.compareAndSwap<Account>("system", KIND, account.id, { invite: account.invite }, { invite: { digest: digest(secret), expiresAt: Date.now() + INVITE_MS } })) throw new AppError("Ha cambiado en otro sitio. Prueba otra vez.", 409);
    // Va detrás de «#»: así no llega a los registros del servidor ni a otras páginas.
    return `${this.deps.config.publicUrl.replace(/\/$/, "")}/#estrenar=${secret}`;
  }
  async libre(local: string): Promise<string> {
    const email = `${local}@${this.deps.domain}`;
    if (await this.db.get("system", KIND, email) || await this.deps.users.getByEmail(email)) throw new AppError(`La dirección ${email} ya está ocupada`, 409);
    return email;
  }
  /** Crea a la persona, su dirección y su sitio en la empresa. Sin `clave`, queda pendiente de que la elija con su enlace. */
  private async alta(nombre: string, local: string, tenantId: string, role: "owner" | "member", clave?: string, rotulo?: string): Promise<{ account: Account; user: User }> {
    const email = await this.libre(local), { users, tenants } = this.deps;
    // Sin clave, la inicial es aleatoria y nadie la conoce: la suya la elige con el enlace.
    const user = await users.create({ email, name: nombre, password: clave ?? randomBytes(32).toString("base64url"), role: "user" });
    let account: Account;
    try { account = await this.create(email, user.id, tenantId, clave !== undefined, rotulo); await tenants.addMembership(user.id, tenantId, role); await tenants.setMembership(user.id, tenantId); }
    catch (error) { await users.remove(user.id).catch(() => undefined); throw error; }
    return { account, user };
  }
  async incorpora(nombre: string, local: string, tenantId: string, role: "owner" | "member" = "member", rotulo?: string): Promise<{ direccion: string; enlace: string; user: User }> {
    const { account, user } = await this.alta(nombre, local, tenantId, role, undefined, rotulo);
    return { direccion: account.id, enlace: await this.invite(account), user };
  }
  /** Solo para el espacio de juegos: el fundador pone la primera contraseña de las dos cuentas de su familia. */
  async incorporaConClave(nombre: string, local: string, tenantId: string, role: "owner" | "member", clave: string): Promise<string> {
    return (await this.alta(nombre, local, tenantId, role, clave)).account.id;
  }
  async create(address: string, userId: string, tenantId: string, ready: boolean, rotulo?: string): Promise<Account> {
    const made = await this.db.insertIfAbsent<Account>("system", KIND, { id: address, userId, tenantId, ready, invite: null, createdAt: new Date().toISOString(), ...(rotulo ? { rotulo } : {}) });
    if (!made) throw new AppError("Esa dirección ya está ocupada", 409);
    return made;
  }
}

const address = (c: Context) => c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
const read = async <T>(c: Context, schema: z.ZodType<T>): Promise<T> => { const r = schema.safeParse(await c.req.json().catch(() => null)); if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422); return r.data; };

export const PUBLIC_ACCOUNT_PATHS = /^\/api\/auth\/agntia\/(?:entrar|enlace|estrenar)$/;
/** Sin sesión: entrar y estrenar la cuenta. */
export function accountEntryRoutes(accounts: Accounts) {
  const app = new Hono(), perIp = new RateLimiter(20, 5 * 60 * 1000), perAddress = new RateLimiter(5, 5 * 60 * 1000);
  const limit = (c: Context, limiter: RateLimiter, key: string) => { const v = limiter.take(key); if (!v.allowed) { c.header("Retry-After", String(Math.max(1, Math.ceil(v.retryAfterMs / 1000)))); throw new AppError("Demasiados intentos. Prueba otra vez en unos minutos.", 429); } };
  app.use("*", async (c, next) => { limit(c, perIp, `ip:${address(c)}`); await next(); });
  app.post("/entrar", async (c) => {
    const input = await read(c, z.strictObject({ direccion: z.string().trim().min(1).max(254), clave: z.string().min(1).max(200) })), key = `a:${accounts.address(input.direccion)}`;
    limit(c, perAddress, key);
    const session = await accounts.login(input.direccion, input.clave); perAddress.reset(key);
    return c.json(session);
  });
  app.post("/enlace", async (c) => c.json(await accounts.welcome((await read(c, z.strictObject({ token }))).token)));
  app.post("/estrenar", async (c) => { const input = await read(c, z.strictObject({ token, clave: password })); return c.json(await accounts.claim(input.token, input.clave)); });
  return app;
}

type Env = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string; userId?: string } } } };
/** Con sesión: la cuenta propia y, para quien dirige, las de su equipo. */
export function accountRoutes(accounts: Accounts) {
  const app = new Hono<Env>(), { db, users, tenants } = accounts.deps;
  const human = (c: Context<Env>) => { const { actor } = c.get("ctx"); if (actor.kind !== "human" || actor.userId !== c.get("owner")) throw new AppError("Solo una persona puede tocar las cuentas", 403); };
  app.use("*", async (c, next) => { human(c); await next(); });
  const session = async (c: Context<Env>) => db.get<Session>("system", "sessions", digest((c.req.header("authorization") ?? "").slice(7)));
  const fresh = (s: Session | null) => Boolean(s && !s.renewed && s.expiresAt - Date.now() > SESSION_MS - FRESH_MS);
  const role = async (c: Context<Env>, userId = c.get("owner")) => (await tenants.findMembership(userId, c.get("ctx").tenantId))?.role;
  const boss = async (c: Context<Env>) => { if (await role(c) !== "owner") throw new AppError("Solo quien dirige la empresa puede gestionar las cuentas", 403); };
  const person = async (c: Context<Env>) => { const a = await db.get<Account>("system", KIND, decodeURIComponent(c.req.param("direccion")!)); if (!a || a.tenantId !== c.get("ctx").tenantId) throw new AppError("Esa cuenta no existe", 404); return a; };
  const familia = async (tenantId: string) => await accounts.deps.familia?.(tenantId) ?? false;

  app.get("/", async (c) => {
    const me = c.get("owner"), a = await accounts.byUser(me, c.get("ctx").tenantId), user = await users.getById(me);
    const open = (await db.list<Session>("system", "sessions", { limit: 50_000 })).filter((s) => s.owner === me && s.expiresAt > Date.now()).length;
    return c.json({ dominio: accounts.deps.domain, direccion: a?.id ?? null, nombre: user?.name ?? "", lista: a?.ready ?? false, reciente: fresh(await session(c)), sesiones: open, dirige: await role(c) === "owner", familia: await familia(c.get("ctx").tenantId), idioma: user?.idioma ?? null });
  });
  /** Quien dirige elige su dirección; a los demás se la da quien dirige. */
  app.post("/direccion", async (c) => {
    await boss(c);
    const { direccion } = await read(c, z.strictObject({ direccion: personal })), tenantId = c.get("ctx").tenantId;
    if (await accounts.byUser(c.get("owner"), tenantId)) throw new AppError("Ya tienes una dirección", 409);
    return c.json({ direccion: (await accounts.create(`${direccion}@${accounts.deps.domain}`, c.get("owner"), tenantId, false)).id }, 201);
  });
  app.post("/clave", async (c) => {
    const input = await read(c, z.strictObject({ actual: z.string().max(200).optional(), nueva: password })), me = c.get("owner");
    const a = await accounts.byUser(me, c.get("ctx").tenantId), user = await users.getById(me), now = await session(c);
    if (!a || !user) throw new AppError("Elige antes tu dirección", 409);
    if (!fresh(now) && !(a.ready && input.actual && await users.verifyCredentials(user.email, input.actual)))
      throw new AppError(a.ready && input.actual ? "La contraseña actual no es correcta" : "Por seguridad, sal, vuelve a entrar con Google o GitHub y cámbiala en los 30 minutos siguientes.", 403);
    await users.update(me, { password: input.nueva });
    if (!a.ready) await db.compareAndSwap<Account>("system", KIND, a.id, { userId: me }, { ready: true, invite: null });
    return c.json({ ok: true, cerradas: await accounts.closeSessions(me, now?.id) });
  });
  app.post("/cerrar-sesiones", async (c) => c.json({ cerradas: await accounts.closeSessions(c.get("owner"), (await session(c))?.id) }));
  /** Cada persona elige el idioma de su cuenta; se guarda en ella y sale en cualquier aparato. */
  app.put("/idioma", async (c) => {
    const { idioma } = await read(c, z.strictObject({ idioma: idiomaSchema }));
    await users.update(c.get("owner"), { idioma });
    return c.json({ idioma });
  });

  app.get("/personas", async (c) => {
    await boss(c);
    const items = [];
    for (const a of await accounts.all(c.get("ctx").tenantId)) { const u = await users.getById(a.userId); if (u) items.push({ direccion: a.id, nombre: u.name, activa: u.active, lista: a.ready, pendiente: Boolean(a.invite && a.invite.expiresAt > Date.now()), yo: u.id === c.get("owner"), dirige: await role(c, a.userId) === "owner", idioma: u.idioma ?? null, ...(a.rotulo ? { rotulo: a.rotulo } : {}) }); }
    return c.json({ items: items.sort((a, b) => a.nombre.localeCompare(b.nombre, "es")) });
  });
  app.post("/personas", async (c) => {
    await boss(c);
    const input = await read(c, z.strictObject({ nombre: z.string().trim().min(1, "Escribe su nombre").max(80), direccion: personal, familia: z.strictObject({ dirige: z.boolean(), rotulo: z.string().trim().min(1, "Di qué es de la familia").max(20) }).optional() })), tenantId = c.get("ctx").tenantId;
    // Fuera de un espacio de familia nadie entra dirigiendo; dentro hay que decir siempre quién es.
    if (await familia(tenantId) !== Boolean(input.familia)) throw new AppError(input.familia ? "Eso solo se elige en un espacio de familia" : "Di qué es de la familia", 422);
    const { user, direccion, enlace } = await accounts.incorpora(input.nombre, input.direccion, tenantId, input.familia?.dirige ? "owner" : "member", input.familia?.rotulo);
    await accounts.deps.mailbox?.(c.get("owner"), tenantId, input.direccion, user).catch((error: unknown) => backgroundFailure("agntia account mailbox", error));
    return c.json({ direccion, enlace }, 201);
  });
  /** Otro enlace para quien lo perdió u olvidó su contraseña. */
  app.post("/personas/:direccion/enlace", async (c) => { await boss(c); const a = await person(c); if (a.userId === c.get("owner")) throw new AppError("Tu contraseña se cambia desde tu cuenta", 409);
    // Antes de estrenarla se le puede dar otro enlace; después, su contraseña es solo suya.
    if (a.ready && await familia(a.tenantId) && await role(c, a.userId) === "owner") throw new AppError("Su contraseña solo la cambia esa persona", 403);
    return c.json({ direccion: a.id, enlace: await accounts.invite(a) }); });
  app.patch("/personas/:direccion", async (c) => {
    await boss(c);
    const a = await person(c), { activa, idioma } = await read(c, z.strictObject({ activa: z.boolean().optional(), idioma: idiomaSchema.nullable().optional() }));
    if (activa !== undefined) {
      if (a.userId === c.get("owner") || await role(c, a.userId) === "owner") throw new AppError("No se puede desactivar a quien dirige la empresa", 409);
      await users.update(a.userId, { active: activa });
      if (!activa) await accounts.closeSessions(a.userId);
    }
    if (idioma !== undefined) await users.update(a.userId, { idioma });
    return c.json({ ok: true });
  });
  return app;
}
