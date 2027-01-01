// La galería del espacio de juegos: las imágenes de todos, las de cada persona y el enlace privado con el que Claude lee las de todos.
//
// GALERIA_JUEGO_V1 - las imágenes viven en el Drive de quien las sube. «De todos» es lo que su dueño ha puesto ahí a propósito:
// una lista aparte más lo compartido en Drive. Si falta una de las dos cosas, no sale.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { Drive, type Access } from "./espacio/drive.ts";
import type { Persona } from "./juego-casa.ts";

const GALERIA = "juego-galeria", PUBLICAS = "publicas", ENLACE = "enlace", TOPE = 500;
/** Quien mira sin ser nadie de la casa: solo ve lo compartido con todos, y nada de la papelera. */
const NADIE = "galeria-de-todos";
const IMAGEN = /^image\/(?:png|jpeg|gif|webp|avif)$/;
type Db = Pick<TenantScopedStore, "get" | "put" | "list" | "remove">;
interface Publica { id: string; de: string; at: string }
interface Enlace { id: string; huella: string; at: string; por: string }
export interface GaleriaDeps { db: Db; drive: Drive; /** La dirección temporal de una foto que esa persona ha llevado a un chat. */ adjunto: (yo: string, id: string) => Promise<string> }

const esImagen = (a: Access) => a.node.kind === "archivo" && IMAGEN.test(a.node.mime);
const huella = (llave: string) => createHash("sha256").update(llave).digest("hex");
async function publicas({ db, drive }: Pick<GaleriaDeps, "db" | "drive">): Promise<(Access & { at: string })[]> {
  const filas = (await db.list<Publica>(GALERIA, PUBLICAS, { limit: 5000 })).sort((a, b) => b.at.localeCompare(a.at)).slice(0, TOPE);
  return (await Promise.all(filas.map(async (f) => { const a = await drive.open(NADIE, f.id, f.de).catch(() => null); return a && esImagen(a) ? { ...a, at: f.at } : null; }))).filter((x) => x !== null);
}

type Env = { Variables: { owner: string } };
export function galeriaRoutes({ db, drive, adjunto }: GaleriaDeps, personas: (yo: string) => Promise<Persona[]>, ahora: () => number) {
  const app = new Hono<Env>(), id = z.uuid("Esa imagen no existe");
  const dirige = async (yo: string) => { if (!(await personas(yo)).find((p) => p.id === yo)?.dirige) throw new AppError("Esto solo lo cambia quien dirige", 403); };
  const lee = <T>(s: z.ZodType<T>, x: unknown): T => { const r = s.safeParse(x); if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422); return r.data; };
  app.get("/", async (c) => {
    const yo = c.get("owner"), [todos, nodos] = await Promise.all([publicas({ db, drive }), drive.nodes(yo)]), mapa = new Map(nodos.map((n) => [n.id, n])), ids = new Set(todos.map((a) => a.node.id));
    const mias = nodos.map((node): Access => ({ owner: yo, node, mio: true, editar: true })).filter((a) => esImagen(a) && !Drive.trashed(a.node, mapa)).sort((a, b) => b.node.createdAt.localeCompare(a.node.createdAt)).slice(0, TOPE);
    return c.json({ todos: todos.map((a) => drive.seen({ ...a, mio: a.owner === yo })), mias: mias.map((a) => ({ ...drive.seen(a), publica: ids.has(a.node.id) })) });
  });
  /** Solo su dueño la pone para todos o la quita. */
  app.put("/imagenes/:id/publica", async (c) => {
    const yo = c.get("owner"), cual = lee(id, c.req.param("id")), { publica } = lee(z.strictObject({ publica: z.boolean() }), await c.req.json().catch(() => null)), a = await drive.open(yo, cual, yo, "mio");
    if (!esImagen(a)) throw new AppError("Eso no es una imagen", 422);
    await drive.share(yo, cual, { quien: publica ? "empresa" : "nadie", personas: [], editar: false });
    if (publica) await db.put<Publica>(GALERIA, PUBLICAS, { id: cual, de: yo, at: new Date(ahora()).toISOString() }); else await db.remove(GALERIA, PUBLICAS, cual);
    return c.json({ publica });
  });
  app.get("/adjunto/:id", async (c) => c.json({ url: await adjunto(c.get("owner"), lee(id, c.req.param("id"))) }));
  // El enlace de Claude: uno solo, lo hace y lo corta quien dirige, y aquí solo se guarda su huella.
  app.get("/enlace", async (c) => { await dirige(c.get("owner")); const e = await db.get<Enlace>(GALERIA, ENLACE, ENLACE); return c.json({ desde: e?.at ?? null }); });
  app.post("/enlace", async (c) => {
    await dirige(c.get("owner")); const llave = randomBytes(32).toString("base64url"), at = new Date(ahora()).toISOString();
    await db.put<Enlace>(GALERIA, ENLACE, { id: ENLACE, huella: huella(llave), at, por: c.get("owner") });
    return c.json({ llave, desde: at }, 201);
  });
  app.delete("/enlace", async (c) => { await dirige(c.get("owner")); await db.remove(GALERIA, ENLACE, ENLACE); return c.json({ desde: null }); });
  return app;
}

/** Lo que lee Claude, sin cuenta: la llave va en una cabecera para que no quede escrita en ningún registro. Solo mira, y solo lo de todos. */
export const GALERIA_ABIERTA = /^\/api\/auth\/galeria(?:\/[0-9a-f-]{36})?$/;
export function galeriaAbierta({ db, drive, dentro }: Pick<GaleriaDeps, "db" | "drive"> & { /** Entra en el espacio de juegos, si está abierto. */ dentro: <T>(haz: () => Promise<T>) => Promise<T | null> }) {
  const app = new Hono(), no = () => new AppError("Ese enlace no vale", 404);
  const conLlave = async <T>(llave: string | undefined, haz: () => Promise<T>): Promise<T> => {
    if (!llave || !/^[\w-]{43}$/.test(llave)) throw no();
    const r = await dentro(async () => { const e = await db.get<Enlace>(GALERIA, ENLACE, ENLACE); if (!e || !timingSafeEqual(Buffer.from(e.huella, "hex"), Buffer.from(huella(llave), "hex"))) throw no(); return { dado: await haz() }; });
    if (!r) throw no(); return r.dado;
  };
  app.use("*", async (c, next) => { c.header("Cache-Control", "no-store"); await next(); });
  app.get("/", async (c) => c.json({ imagenes: await conLlave(c.req.header("x-galeria"), async () => (await publicas({ db, drive })).map(({ node: n, at }) => ({ id: n.id, nombre: n.name, mime: n.mime, pesa: n.size, mini: Boolean(n.blob && n.mini === n.blob), desde: at }))) }));
  app.get("/:id", async (c) => conLlave(c.req.header("x-galeria"), async () => {
    const a = (await publicas({ db, drive })).find((x) => x.node.id === c.req.param("id")); if (!a) throw no();
    const mini = c.req.query("mini") === undefined ? null : await drive.mini(a), bytes = mini ?? await drive.bytes(a);
    return new Response(new Uint8Array(bytes), { headers: { "content-type": mini ? "image/jpeg" : a.node.mime, "cache-control": "no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox" } });
  }));
  return app;
}
