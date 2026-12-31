// Las claves con las que Claude y otros programas entran a manejar la empresa: se crean, se miran y se quitan aquí.
//
// ENTRADA_CLAVE_V1 - una clave solo abre `/api/entrada`. Las rutas de siempre no la conocen y responden 401, así que un
// programa no puede hacerse pasar por la persona ni aprobar en su nombre. De la clave se guarda su huella, nunca ella.
// Antes de crearla se manda un código al correo de la persona: con la sesión abierta no basta. Si el correo no sale, no hay clave.
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { Hono, type Context } from "hono";
import { z } from "zod";
import type { Store } from "../db.ts";
import type { TenantService } from "../engine/tenant.ts";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import { RateLimiter } from "../rate-limit.ts";
import { runInTenantScope } from "../tenant-scope.ts";
import type { UserService } from "../users.ts";

const KIND = "access-keys", CODES = "access-key-codes", MAX = 20, USED_EVERY_MS = 60_000, CODE_MS = 10 * 60_000, TRIES = 5;
const SHAPE = /^agntia_([a-f0-9]{16})_([A-Za-z0-9_-]{43})$/;
const digest = (value: string) => createHash("sha256").update(value).digest("hex");

interface Clave { id: string; tenantId: string; userId: string; nombre: string; huella: string; final: string; creada: string; usada: string | null; quitada: string | null }
/** El código que espera respuesta: uno por persona y empresa. Pedir otro anula el anterior. */
interface Codigo { id: string; nombre: string; sal: string; huella: string; caduca: number; intentos: number }
/** Lo que se enseña de una clave. Ni ella ni su huella salen de aquí. */
export interface ClaveVista { id: string; nombre: string; final: string; creada: string; usada: string | null }
/** Quién conduce (el programa), para quién y en qué empresa. */
export interface Conductor { clave: string; nombre: string; owner: string; persona: string; tenantId: string }

export interface ClavesDeps {
  db: Store;
  users: Pick<UserService, "getById">;
  tenants: Pick<TenantService, "findMembership" | "tenantState">;
  /** En una instalación de una sola empresa, la única que vale. */
  fixedTenant?: string | undefined;
}
export type EnviaCodigo = (message: { to: string; subject: string; text: string; idempotencyKey: string }) => Promise<unknown>;

/** «ana@ejemplo.local» se enseña como «a…@ejemplo.local». */
const tapado = (email: string) => email.replace(/^(.).*(@.*)$/, "$1…$2");

const vista = ({ id, nombre, final, creada, usada }: Clave): ClaveVista => ({ id, nombre, final, creada, usada });

export class Claves {
  constructor(private readonly deps: ClavesDeps) {}

  private async mias(owner: string, tenantId: string): Promise<Clave[]> {
    return (await this.deps.db.list<Clave>("system", KIND, { limit: 5000 })).filter((k) => k.userId === owner && k.tenantId === tenantId && !k.quitada);
  }
  async lista(owner: string, tenantId: string): Promise<ClaveVista[]> {
    return (await this.mias(owner, tenantId)).sort((a, b) => b.creada.localeCompare(a.creada)).map(vista);
  }
  /** Manda el código al correo de la persona. Devuelve a dónde ha ido, sin enseñar la dirección entera. */
  async pide(owner: string, tenantId: string, nombre: string, envia: EnviaCodigo | undefined): Promise<{ correo: string }> {
    if (!envia) throw new AppError("El correo no está configurado en el servidor, así que no se puede confirmar que eres tú.", 503);
    const user = await this.deps.users.getById(owner);
    if (!user?.active) throw new AppError("Esta cuenta está desactivada", 403);
    if ((await this.mias(owner, tenantId)).length >= MAX) throw new AppError("Tienes demasiadas claves. Quita alguna antes.", 409);
    const id = digest(`${tenantId}:${owner}`), codigo = String(randomInt(1_000_000)).padStart(6, "0"), sal = randomBytes(16).toString("hex");
    await this.deps.db.put<Codigo>("system", CODES, { id, nombre, sal, huella: digest(sal + codigo), caduca: Date.now() + CODE_MS, intentos: 0 });
    try {
      await envia({ to: user.email, subject: "Tu código para crear una clave de entrada", idempotencyKey: `access-key-${sal}`,
        text: `Tu código es ${codigo}\n\nSirve para crear la clave «${nombre}» en AgntiaPro. Vale diez minutos y una sola vez.\n\nSi no has sido tú, no se lo des a nadie y cierra tus sesiones en Ajustes › Mi cuenta.` });
    } catch (error) {
      await this.deps.db.remove("system", CODES, id);
      backgroundFailure("access key code email", error);
      throw new AppError("No se ha podido mandar el correo. Prueba otra vez en un momento.", 502);
    }
    return { correo: tapado(user.email) };
  }
  /** Con el código bueno se crea la clave. Se gasta antes de crearla: dos envíos a la vez no sacan dos claves. */
  async confirma(owner: string, tenantId: string, codigo: string): Promise<{ clave: string; vista: ClaveVista }> {
    const { db } = this.deps, id = digest(`${tenantId}:${owner}`), p = await db.get<Codigo>("system", CODES, id);
    if (!p || p.caduca < Date.now() || p.intentos >= TRIES) throw new AppError("Ese código ya no sirve. Pide otro.", 410);
    const bueno = timingSafeEqual(Buffer.from(p.huella), Buffer.from(digest(p.sal + codigo)));
    const turno = await db.compareAndSwap<Codigo>("system", CODES, id, { sal: p.sal, intentos: p.intentos }, { intentos: bueno ? TRIES : p.intentos + 1 });
    if (!turno) throw new AppError("Prueba otra vez.", 409);
    if (!bueno) throw new AppError(p.intentos + 1 >= TRIES ? "Demasiados intentos. Pide otro código." : "El código no es correcto.", 422);
    const hecha = await this.crea(owner, tenantId, p.nombre);
    await db.remove("system", CODES, id);
    return hecha;
  }
  /** La clave entera sale una sola vez, al crearla. */
  private async crea(owner: string, tenantId: string, nombre: string): Promise<{ clave: string; vista: ClaveVista }> {
    if ((await this.mias(owner, tenantId)).length >= MAX) throw new AppError("Tienes demasiadas claves. Quita alguna antes.", 409);
    const id = randomBytes(8).toString("hex"), clave = `agntia_${id}_${randomBytes(32).toString("base64url")}`;
    const made = await this.deps.db.insertIfAbsent<Clave>("system", KIND, { id, tenantId, userId: owner, nombre, huella: digest(clave), final: clave.slice(-4), creada: new Date().toISOString(), usada: null, quitada: null });
    if (!made) throw new AppError("No se ha podido crear. Prueba otra vez.", 409);
    return { clave, vista: vista(made) };
  }
  /** No se borra: queda escrito que existió y cuándo se quitó. */
  async quita(owner: string, tenantId: string, id: string): Promise<void> {
    const k = await this.deps.db.get<Clave>("system", KIND, id);
    if (!k || k.userId !== owner || k.tenantId !== tenantId) throw new AppError("Esa clave no existe", 404);
    if (!k.quitada) await this.deps.db.compareAndSwap<Clave>("system", KIND, id, { quitada: null }, { quitada: new Date().toISOString() });
  }
  /** Se comprueba entera en cada petición: quitar la clave, a la persona o la empresa corta al momento. */
  async quien(authorization: string | undefined): Promise<Conductor | null> {
    const clave = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "", id = SHAPE.exec(clave)?.[1];
    if (!id) return null;
    const { db, users, tenants, fixedTenant } = this.deps, k = await db.get<Clave>("system", KIND, id);
    if (!k || !timingSafeEqual(Buffer.from(k.huella), Buffer.from(digest(clave))) || k.quitada || (fixedTenant && fixedTenant !== k.tenantId)) return null;
    const [user, membership, state] = await Promise.all([users.getById(k.userId), tenants.findMembership(k.userId, k.tenantId), tenants.tenantState(k.tenantId)]);
    if (!user?.active || membership?.role !== "owner" || state.suspended) return null;
    if (!k.usada || Date.now() - Date.parse(k.usada) > USED_EVERY_MS)
      await db.compareAndSwap<Clave>("system", KIND, id, { usada: k.usada, quitada: null }, { usada: new Date().toISOString() });
    return { clave: k.id, nombre: k.nombre, owner: k.userId, persona: user.name, tenantId: k.tenantId };
  }
}

type Sesion = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string; userId?: string } } } };
/** Con la sesión del fundador: ver, crear y quitar claves. */
export function clavesRoutes(claves: Claves, isFounder: (ctx: Sesion["Variables"]["ctx"]) => Promise<boolean>, envia?: EnviaCodigo) {
  const app = new Hono<Sesion>(), pedidos = new RateLimiter(5, CODE_MS);
  const lee = async <T>(c: Context, schema: z.ZodType<T>): Promise<T> => {
    const input = schema.safeParse(await c.req.json().catch(() => null));
    if (!input.success) throw new AppError(input.error.issues[0]?.message ?? "Datos no válidos", 422);
    return input.data;
  };
  app.use("*", async (c, next) => {
    c.header("Cache-Control", "no-store");
    if (!await isFounder(c.get("ctx"))) throw new AppError("Solo el fundador puede gestionar las claves", 403);
    await next();
  });
  app.get("/", async (c) => c.json({ claves: await claves.lista(c.get("owner"), c.get("ctx").tenantId) }));
  app.post("/codigo", async (c) => {
    const { nombre } = await lee(c, z.strictObject({ nombre: z.string().trim().min(1, "Ponle un nombre").max(60).regex(/^[^\r\n]*$/, "El nombre va en una línea") }));
    if (!pedidos.take(c.get("owner")).allowed) throw new AppError("Has pedido muchos códigos. Espera diez minutos.", 429);
    return c.json(await claves.pide(c.get("owner"), c.get("ctx").tenantId, nombre, envia), 201);
  });
  app.post("/", async (c) => {
    const { codigo } = await lee(c, z.strictObject({ codigo: z.string().trim().regex(/^\d{6}$/, "El código tiene seis cifras") }));
    return c.json(await claves.confirma(c.get("owner"), c.get("ctx").tenantId, codigo), 201);
  });
  app.delete("/:id", async (c) => { await claves.quita(c.get("owner"), c.get("ctx").tenantId, c.req.param("id")); return c.json({ ok: true }); });
  return app;
}

type Entrada = { Variables: { conductor: Conductor } };
/** La puerta de los programas. Se monta antes que las sesiones de persona y lo que no está aquí no existe. */
export function entradaRoutes(claves: Claves, address: (c: Context) => string) {
  const app = new Hono<Entrada>(), fallos = new RateLimiter(20, 60_000);
  app.use("*", async (c, next) => {
    c.header("Cache-Control", "no-store");
    const conductor = await claves.quien(c.req.header("authorization"));
    if (!conductor) {
      const v = fallos.take(address(c));
      if (!v.allowed) { c.header("Retry-After", String(Math.max(1, Math.ceil(v.retryAfterMs / 1000)))); return c.json({ error: "Demasiados intentos. Prueba en un minuto.", code: "KEY_RATE_LIMIT" }, 429); }
      return c.json({ error: "Esta clave no vale", code: "KEY_INVALID" }, 401);
    }
    c.set("conductor", conductor);
    c.header("X-Tenant-Id", conductor.tenantId);
    return runInTenantScope({ tenantId: conductor.tenantId, actorId: conductor.owner }, () => next());
  });
  app.get("/yo", (c) => { const { nombre, persona, tenantId } = c.get("conductor"); return c.json({ conduce: nombre, para: persona, empresa: tenantId }); });
  app.all("*", (c) => c.json({ error: "Eso todavía no se puede hacer con una clave", code: "NOT_IN_ENTRY" }, 404));
  return app;
}
