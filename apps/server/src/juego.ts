// El espacio de juegos: una empresa aparte, de una familia, que solo abre Maya, Gonzo, el juego, Agntia Code y Mi espacio.
//
// JUEGO_V1 - vive en la misma instalación y en la misma base que las demás, con sus datos separados por empresa.
// Lo cerrado se cierra aquí, en el servidor: esconder botones no basta. Los nombres y las direcciones de las personas
// están en la base de datos, nunca en el código.
import { Hono } from "hono";
import { z } from "zod";
import type { CreacionServida } from "./crear-tools.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { TenantService } from "./engine/tenant.ts";
import { AppError } from "./errors.ts";
import { password, personal, type Accounts } from "./espacio/cuenta.ts";
import { runInTenantScope } from "./tenant-scope.ts";
import type { UserService } from "./users.ts";
import { casaRoutes } from "./juego-casa.ts";
import type { GaleriaDeps } from "./juego-galeria.ts";
import type { GrupoDeps } from "./juego-grupo.ts";
import { InformeSemanal, type InformePuertos } from "./juego-informe.ts";

export const JUEGO_TENANT = "juego";
const TIPO = "juego";
interface Registro { id: string; tenantId: string; displayName: string; tipo?: string; createdAt: string; createdBy: string }

/** El nombre solo no basta: otra empresa que se llamara igual no abre nada de esto. */
export async function esJuego(db: Pick<Store, "get">, tenantId: string): Promise<boolean> {
  return tenantId === JUEGO_TENANT && (await db.get<Registro>("system", "tenant-membership", JUEGO_TENANT))?.tipo === TIPO;
}

/** Lo que se abre. Todo lo demás está cerrado, también lo que se añada mañana. */
const ABIERTO = /^\/api\/(?:auth|cuenta|app-brand|perfil|juego|threads|copilotkit|agent-personas|mundos|code|files|clips|notifications|drive|hojas)(?:\/|$)/;
/** LLAMADA_JUEGO_V1 - de las llamadas, solo lo justo para hablar con Maya y Gonzo: ni elegir voces ni abrir caras de fuera. */
const LLAMAR = /^(?:GET \/api\/calls|POST \/api\/calls\/(?:speech|ear|hear|hearing|ahead|times))$/;
export function abiertoEnJuego(metodo: string, ruta: string, dirige: boolean): boolean {
  if (LLAMAR.test(`${metodo} ${ruta}`)) return true;
  if (!ABIERTO.test(ruta)) return false;
  // El dueño lo ve todo: quien colabora no puede hacer desaparecer una conversación.
  return dirige || !(metodo === "DELETE" && /^\/api\/threads(?:\/|$)/.test(ruta));
}

export type PuertaCode = { base: string; llave: string; /** Sin dibujo ni vídeo por IA en el Estudio. */ sinIa?: true; /** Para qué persona es, cuando el puente reparte entre varias. */ persona?: string } | "cerrada" | "sin_puente";
/** Lo que identifica a la app, y a la persona, ante el puente. */
export const llavePuente = (p: Exclude<PuertaCode, string>): Record<string, string> => ({ authorization: "Bearer " + p.llave, ...(p.persona ? { "x-persona": p.persona } : {}) });
/**
 * CODE_JUEGO_V1 - el puente de Agntia Code de este espacio. Tiene su propio proceso, su carpeta y su llave: el del
 * fundador incluye una terminal con el código y las claves de Agntia, así que nunca se usa como reserva.
 */
export function puertaDelJuego(env: NodeJS.ProcessEnv = process.env): PuertaCode {
  const base = env.CODE_BRIDGE_URL_JUEGO?.trim(), llave = env.CODE_BRIDGE_TOKEN_JUEGO?.trim();
  if (!base || !llave) return "sin_puente";
  if (!/^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(base) || base === env.CODE_BRIDGE_URL?.trim() || llave === env.CODE_BRIDGE_TOKEN?.trim()) return "sin_puente";
  return { base, llave, sinIa: true };
}

type Env = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string; userId?: string } } } };
export interface JuegoDeps {
  db: Store; records: TenantScopedStore; users: UserService; tenants: TenantService; accounts: Accounts;
  isFounder(ctx: Env["Variables"]["ctx"]): Promise<boolean>;
  /** La foto de perfil de esa persona, con una dirección temporal para quien la mira. */
  foto(viewer: string, userId: string): Promise<string | null>;
  /** LLAMADA_GRUPO_V1 - para que Maya y Gonzo contesten en la llamada de la familia. */
  completa?: GrupoDeps["completa"];
  /** INFORME_JUEGO_V1 - con qué se envía el correo de la semana. Sin esto, no sale ninguno. */
  envia?: InformePuertos["envia"];
  /** GALERIA_JUEGO_V1 - el Drive donde viven las imágenes de la galería. */
  galeria?: Omit<GaleriaDeps, "db">;
  /** Los dibujos que Maya o Gonzo han hecho en un chat de esa persona. */
  dibujos(userId: string, hilo?: string): Promise<CreacionServida[]>;
}
const persona = z.strictObject({ nombre: z.string().trim().min(1, "Escribe su nombre").max(80), direccion: personal, clave: password });
const alta = z.strictObject({ nombre: z.string().trim().min(1, "Escribe el nombre del espacio").max(80), dueno: persona, colaborador: persona });
interface Hilo { id: string; agent?: string; title: string; updatedAt: string; messageCount: number }

export function juegoRoutes({ db, records, users, tenants, accounts, isFounder, foto, dibujos, completa, envia, galeria }: JuegoDeps) {
  const app = new Hono<Env>();
  app.use("*", async (c, next) => { c.header("Cache-Control", "no-store"); await next(); });

  /** Para Ajustes: si ya existe y con qué direcciones se entra. */
  app.get("/", async (c) => {
    if (!await isFounder(c.get("ctx"))) throw new AppError("Solo el fundador puede ver esto", 403);
    const cuentas = await esJuego(db, JUEGO_TENANT) ? await accounts.all(JUEGO_TENANT) : [];
    return c.json({ dominio: accounts.deps.domain, direcciones: cuentas.map((a) => a.id).sort() });
  });
  /** Solo el fundador, desde Agntia. Él pone la primera contraseña de cada cuenta; después, cada una cambia la suya. */
  app.post("/", async (c) => {
    if (!await isFounder(c.get("ctx"))) throw new AppError("Solo el fundador puede crear este espacio", 403);
    const leido = alta.safeParse(await c.req.json().catch(() => null));
    if (!leido.success) throw new AppError(leido.error.issues[0]?.message ?? "Datos no válidos", 422);
    const { nombre, dueno, colaborador } = leido.data;
    if (dueno.direccion === colaborador.direccion) throw new AppError("Las dos direcciones tienen que ser distintas", 422);
    // Se mira todo antes de escribir nada.
    if ((await tenants.tenantState(JUEGO_TENANT)).suspended) throw new AppError("Ese espacio está parado o dado de baja", 409);
    for (const p of [dueno, colaborador]) await accounts.libre(p.direccion);
    const registro = await db.insertIfAbsent<Registro>("system", "tenant-membership", { id: JUEGO_TENANT, tenantId: JUEGO_TENANT, displayName: nombre, tipo: TIPO, createdAt: new Date().toISOString(), createdBy: c.get("owner") });
    // Si un alta anterior se quedó a medias, sin nadie dentro, se puede repetir.
    if (!registro && (!await esJuego(db, JUEGO_TENANT) || (await accounts.all(JUEGO_TENANT)).length)) throw new AppError("Ese espacio ya existe", 409);
    const primero = await accounts.incorporaConClave(dueno.nombre, dueno.direccion, JUEGO_TENANT, "owner", dueno.clave);
    const segundo = await accounts.incorporaConClave(colaborador.nombre, colaborador.direccion, JUEGO_TENANT, "member", colaborador.clave);
    return c.json({ empresa: JUEGO_TENANT, dueno: primero, colaborador: segundo }, 201);
  });

  // JUEGO_CASA_V1 - lo que ven todos: su chat, quién está y cómo son Maya y Gonzo.
  const gente = async () => (await Promise.all((await accounts.all(JUEGO_TENANT)).map(async (a) => { const papel = (await tenants.findMembership(a.userId, JUEGO_TENANT))?.role, user = await users.getById(a.userId); return papel && user?.active !== false ? [{ id: a.userId, nombre: user?.name ?? a.id, dirige: papel === "owner" }] : []; }))).flat();
  const informe = new InformeSemanal({ db: records, tenantId: JUEGO_TENANT, personas: gente, abierto: async () => await esJuego(db, JUEGO_TENANT) && !(await tenants.tenantState(JUEGO_TENANT)).suspended, completa, envia });
  app.route("/casa", casaRoutes({ db: records, dibujos, completa, galeria: galeria && { ...galeria, db: records }, informe: informe.rutas(), dentro: (tenantId) => esJuego(db, tenantId), personas: async (viewer) => (await Promise.all((await accounts.all(JUEGO_TENANT)).map(async (a) => {
    const papel = (await tenants.findMembership(a.userId, JUEGO_TENANT))?.role, user = await users.getById(a.userId);
    return papel && user?.active !== false ? [{ id: a.userId, nombre: user?.name ?? a.id, dirige: papel === "owner", ...(a.rotulo ? { rotulo: a.rotulo } : {}), foto: await foto(viewer, a.userId) }] : [];
  }))).flat().sort((x, y) => Number(y.dirige) - Number(x.dirige)) }));

  // Desde aquí, solo quien dirige el espacio de juegos y dentro de él.
  const dirige = async (c: { get(k: "owner"): string; get(k: "ctx"): Env["Variables"]["ctx"] }) => {
    const { tenantId, actor } = c.get("ctx");
    if (!await esJuego(db, tenantId) || actor.kind !== "human" || (await tenants.findMembership(c.get("owner"), tenantId))?.role !== "owner") throw new AppError("Solo quien dirige este espacio puede verlo", 403);
  };
  /** FAMILIA_V1 - cada cual lee lo suyo y lo de quien no dirige; lo de otra persona que dirige es privado. */
  const deCasa = async (userId: string, yo: string) => {
    const papel = (await tenants.findMembership(userId, JUEGO_TENANT))?.role;
    if (!papel || (papel !== "member" && userId !== yo)) throw new AppError("Esa persona no está en este espacio", 404);
    return <T>(lee: () => Promise<T>) => runInTenantScope({ tenantId: JUEGO_TENANT, actorId: userId }, lee);
  };

  app.get("/chats", async (c) => {
    await dirige(c);
    const personas = [];
    for (const a of await accounts.all(JUEGO_TENANT)) {
      const dentro = await deCasa(a.userId, c.get("owner")).catch(() => null);
      if (!dentro) continue;
      const hilos = await dentro(() => records.list<Hilo>(a.userId, "threads"));
      personas.push({ id: a.userId, nombre: (await users.getById(a.userId))?.name ?? a.id, yo: a.userId === c.get("owner"),
        chats: hilos.map(({ id, title, updatedAt, messageCount }) => ({ id, title, updatedAt, messageCount })).sort((x, y) => y.updatedAt.localeCompare(x.updatedAt)) });
    }
    return c.json({ personas });
  });
  app.get("/chats/:persona/:chat", async (c) => {
    await dirige(c);
    const de = c.req.param("persona"), id = c.req.param("chat"), dentro = await deCasa(de, c.get("owner"));
    const [hilo, charla] = await dentro(() => Promise.all([records.get<Hilo>(de, "threads", id), records.get<{ messages: unknown[] }>(de, "conversations", id)]));
    if (!hilo || !charla) throw new AppError("Ese chat no existe", 404);
    return c.json({ id, title: hilo.title, quien: hilo.agent === "laia" ? "maya" : "gonzo", updatedAt: hilo.updatedAt, messages: charla.messages, dibujos: await dentro(() => dibujos(de, id)) });
  });
  return { app, informe };
}
