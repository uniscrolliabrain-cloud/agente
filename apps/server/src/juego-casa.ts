// La casa del espacio de juegos: el chat de la familia, quién está conectado y cómo son Maya y Gonzo.
//
// JUEGO_CASA_V1 - Maya y Gonzo los cambia quien dirige desde la app. Los límites de `juego-gonzo.ts` van siempre
// detrás de lo que escriba y no se pueden quitar: con ellos habla un menor.
import { Hono } from "hono";
import { z } from "zod";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { AgentNotification } from "../../../packages/domain/src/agent.ts";
import type { CreacionServida } from "./crear-tools.ts";
import type { ChatToolset } from "./engine/chat-tool.ts";
import { AppError } from "./errors.ts";
import { backgroundFailure } from "./log.ts";
import { cuida, type Cuidado } from "./juego-cuidado.ts";
import { academiaAbierta, academiaRoutes } from "./juego-academia.ts";
import { cursoAbierto, cursosRoutes } from "./juego-cursos.ts";
import { conoceteRoutes } from "./juego-conocete.ts";
import { diarioRoutes } from "./juego-diario.ts";
import { ajedrezRoutes } from "./juego-ajedrez.ts";
import { djRoutes } from "./juego-dj.ts";
import { mangaAbierto, mangaRoutes } from "./juego-manga.ts";
import { grupo, type GrupoDeps } from "./juego-grupo.ts";
import { saberDe } from "./juego-saber.ts";
import { DE_SERIE, promptDe, type Agente, type Quien } from "./juego-gonzo.ts";

const CASA = "juego-casa", AGENTES = "agentes", MENSAJES = "mensajes", PRESENCIA = "presencia";
const EN_LINEA_MS = 60_000, APUNTA_MS = 20_000, VISIBLES = 100;
type Db = Pick<TenantScopedStore, "get" | "put" | "list" | "insertIfAbsent" | "compareAndSwap">;

const agente = z.strictObject({ frase: z.string().trim().max(80), como: z.string().trim().min(1, "Escribe cómo es").max(8000), recuerdos: z.array(z.string().trim().min(1).max(400)).max(80) });
const quien = z.enum(["maya", "gonzo"]);
const mensaje = z.strictObject({ id: z.uuid(), texto: z.string().trim().min(1, "Escribe algo").max(1000, "Es demasiado largo") });
interface Mensaje { id: string; de: string; texto: string; at: string }

export async function leeAgente(db: Db, id: Quien): Promise<Agente> {
  const { frase, como, recuerdos } = { ...DE_SERIE[id], ...await db.get<Agente & { id: string }>(CASA, AGENTES, id) };
  return { frase, como, recuerdos };
}
/** El chat de LAIA es aquí el de Maya; cualquier otro, el de Gonzo. */
export async function agenteDelChat(db: Db, owner: string, threadId?: string, avisa?: (que: Cuidado, quien: Quien, mensaje: string) => Promise<void>, dibuja?: (hilo: string, mensaje: string, signal: AbortSignal) => Promise<ChatToolset | null>, conCode = false, dicho?: { ahora: string; antes: string }) {
  const hilo = threadId ? await db.get<{ id: string; agent?: string }>(owner, "threads", threadId) : null, id: Quien = hilo?.agent === "laia" ? "maya" : "gonzo";
  // CURSOS_JUEGO_V1 - Gonzo sigue el curso que tenga abierto quien le habla.
  // LUAU_ACADEMIA_V1 - si tiene una clase de la Academia abierta, esa manda en el chat.
  const academia = id === "gonzo" && owner ? await academiaAbierta(db, owner) : undefined;
  // SABER_MAYA_V1 - Maya sigue la clase suya que esté abierta y tiene delante los apuntes de lo que le preguntan.
  const clase = id === "maya" && owner ? await academiaAbierta(db, owner, "maya") : undefined;
  const curso = id === "gonzo" && owner && !academia ? await cursoAbierto(db, owner) : undefined;
  // TALLER_MANGA_V1 - Maya sabe por dónde va la historia de quien ha tocado su taller hace poco.
  const manga = id === "maya" && owner ? await mangaAbierto(db, owner) : undefined;
  const maya = id === "maya" ? [saberDe(dicho?.ahora ?? "", dicho?.antes, clase?.escuela), clase?.tarjeta, manga, clase && manga ? "Tiene abiertas la clase y el taller de manga: sigue con lo que nombre y, si no está claro, pregúntaselo." : ""].filter(Boolean).join("\n\n") : undefined;
  return { prompt: promptDe(await leeAgente(db, id), id, Boolean(dibuja), maya ?? curso ?? academia?.tarjeta, conCode, true), tools: ["remember_fact"],
    // MAYA_IMAGEN_V1 - dibujan los dos, con un solo tope por persona y día.
    ...(dibuja && threadId ? { suyas: (mensaje: string, signal: AbortSignal) => dibuja(threadId, mensaje, signal) } : {}),
    /** CUIDADO_JUEGO_V1 - si lo escrito pide cuidado, la respuesta ya está decidida y no se llama al modelo. Que falle el aviso no la quita. */
    antes: async (texto: string, mensaje: string): Promise<string | null> => {
      const que = cuida(texto); if (!que) return null;
      await avisa?.(que, id, mensaje).catch((e: unknown) => backgroundFailure("aviso a quien dirige el espacio de juegos", e, { owner }));
      return que.respuesta;
    } };
}

/** AVISOS_JUEGO_V1 - lo que le llega a quien dirige cuando alguien escribe algo delicado. */
export interface AvisoCasa { id: string; titulo: string; texto: string; at: string; leido: boolean; persona?: string; chat?: string }
async function avisosDe(db: Db, owner: string): Promise<AvisoCasa[]> {
  const todos = await db.list<AgentNotification>(owner, "notifications", { limit: 200 });
  // Los primeros se guardaron sin decir de qué chat eran.
  return todos.filter((n) => n.cuidado || /^Mira este chat/.test(n.title)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 30)
    .map((n) => ({ id: n.id, titulo: n.title, texto: n.body, at: n.createdAt, leido: n.read, ...n.cuidado }));
}

export interface Persona { id: string; nombre: string; dirige: boolean; /** «Mamá», «Hijo»…, si se dijo al darle de alta. */ rotulo?: string; foto: string | null }
type Env = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string } } } };
export function casaRoutes({ db, dentro, personas, dibujos, completa, avisa, informe, ahora = Date.now }: { db: Db; /** INFORME_JUEGO_V1 - el correo de la semana de quien dirige. */ informe?: Hono<any> | undefined; completa?: GrupoDeps["completa"]; avisa?: GrupoDeps["avisa"]; /** Sin hilo, los de todos sus chats. */ dibujos: (owner: string, hilo?: string) => Promise<CreacionServida[]>; dentro: (tenantId: string) => Promise<boolean>; personas: (viewer: string) => Promise<Persona[]>; ahora?: () => number }) {
  const app = new Hono<Env>();
  app.use("*", async (c, next) => {
    const { tenantId, actor } = c.get("ctx");
    if (actor.kind !== "human" || !await dentro(tenantId)) throw new AppError("Esto solo está en el espacio de juegos", 403);
    c.header("Cache-Control", "no-store"); await next();
  });
  const llamada = grupo({ db, personas, agente: (id) => leeAgente(db, id), completa, avisa, ahora });
  const manda = async (yo: string) => { if (!(await personas(yo)).find((p) => p.id === yo)?.dirige) throw new AppError("Esto solo lo cambia quien dirige", 403); };

  app.get("/", async (c) => {
    const yo = c.get("owner"), now = ahora(), visto = await db.get<{ at: string }>(CASA, PRESENCIA, yo);
    if (!visto || now - Date.parse(visto.at) > APUNTA_MS) await db.put(CASA, PRESENCIA, { id: yo, at: new Date(now).toISOString() });
    const [gente, presentes, todos, maya, gonzo] = await Promise.all([personas(yo), db.list<{ id: string; at: string }>(CASA, PRESENCIA, { limit: 50 }), db.list<Mensaje>(CASA, MENSAJES, { limit: 5000 }), leeAgente(db, "maya"), leeAgente(db, "gonzo")]);
    const cerca = new Set(presentes.filter((p) => now - Date.parse(p.at) < EN_LINEA_MS).map((p) => p.id)); cerca.add(yo);
    const avisos = gente.find((p) => p.id === yo)?.dirige ? await avisosDe(db, yo) : [];
    return c.json({ yo, avisos, enLlamada: llamada.enLlamada(yo, c.req.query("llamada")), regalo: await llamada.regalo(yo), personas: gente.map((p) => ({ ...p, enLinea: cerca.has(p.id) })), agentes: { maya: maya.frase, gonzo: gonzo.frase },
      mensajes: todos.sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id)).slice(-VISIBLES) });
  });
  app.post("/mensajes", async (c) => {
    const leido = mensaje.safeParse(await c.req.json().catch(() => null));
    if (!leido.success) throw new AppError(leido.error.issues[0]?.message ?? "Datos no válidos", 422);
    const nuevo: Mensaje = { ...leido.data, de: c.get("owner"), at: new Date(ahora()).toISOString() };
    // El mismo envío repetido no sale dos veces, y nadie pisa un mensaje de otro.
    const guardado = await db.insertIfAbsent<Mensaje>(CASA, MENSAJES, nuevo) ?? await db.get<Mensaje>(CASA, MENSAJES, nuevo.id);
    if (guardado?.de !== nuevo.de) throw new AppError("No se ha podido enviar", 409);
    return c.json(guardado, 201);
  });
  /** MAYA_IMAGEN_V1 - los dibujos de un chat propio, con Maya o con Gonzo. */
  app.get("/dibujos/:hilo", async (c) => c.json({ dibujos: await dibujos(c.get("owner"), c.req.param("hilo")) }));
  app.post("/avisos/:id/leido", async (c) => {
    const yo = c.get("owner"), id = c.req.param("id"); await manda(yo);
    if (!(await avisosDe(db, yo)).some((a) => a.id === id)) throw new AppError("Ese aviso no existe", 404);
    await db.compareAndSwap<AgentNotification>(yo, "notifications", id, { read: false }, { read: true });
    return c.json({ id, leido: true });
  });
  app.get("/agentes/:quien", async (c) => { await manda(c.get("owner")); return c.json(await leeAgente(db, de(c.req.param("quien")))); });
  app.put("/agentes/:quien", async (c) => {
    await manda(c.get("owner"));
    const id = de(c.req.param("quien")), leido = agente.safeParse(await c.req.json().catch(() => null));
    if (!leido.success) throw new AppError(leido.error.issues[0]?.message ?? "Datos no válidos", 422);
    await db.put(CASA, AGENTES, { id, ...leido.data });
    return c.json(leido.data);
  });
  app.route("/", cursosRoutes(db, async (yo) => (await personas(yo)).find((p) => p.id === yo)));
  app.route("/", academiaRoutes(db, ahora));
  app.route("/", djRoutes({ db, agente: (id) => leeAgente(db, id), completa, avisa }));
  app.route("/", mangaRoutes({ db, avisa, dibujos: (yo) => dibujos(yo), ahora }));
  app.route("/", conoceteRoutes(db, ahora));
  app.route("/", diarioRoutes({ db, agente: (id) => leeAgente(db, id), completa, avisa, ahora }));
  if (informe) app.route("/informe", informe);
  app.route("/", ajedrezRoutes({ db, agente: (id) => leeAgente(db, id), completa, avisa }));
  app.route("/", llamada.app);
  return app;
}
function de(valor: string): Quien { const r = quien.safeParse(valor); if (!r.success) throw new AppError("Ese agente no existe", 404); return r.data; }
