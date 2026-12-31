// Los clips de sonido guardados en el servidor: subirlos, oírlos, compartirlos con El Mundo y llevarlos a la mesa de DJ.
//
// CLIPS_V1 - no es otro almacén: un clip es un audio de la mediateca de su dueño. Lo que se comparte con el espacio de juegos
// se apunta allí a propósito, uno a uno; nada más de una empresa se puede ver desde la otra.
import { Hono, type Context } from "hono";
import { z } from "zod";
import type { Limpiador } from "./clips-limpia.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import type { Files } from "./files.ts";
import { JUEGO_TENANT } from "./juego.ts";
import { fichaDeMedio, MEDIA_KIND, type MediaItem } from "./media-routes.ts";
import type { PapeleraArchivos } from "./papelera-archivos.ts";
import { runInTenantScope } from "./tenant-scope.ts";

export const MAX_CLIP = 60 * 1024 * 1024;
const MAX_CLIPS = 300, CAJON = "clips", COMPARTIDOS = "clips-compartidos", DATOS = "clips-datos";
/** Lo que no conoce el almacén por su nombre se guarda con el que mejor le va: por dentro es el mismo sonido. */
const TIPOS: Record<string, string> = { mp3: "mp3", m4a: "m4a", aac: "m4a", wav: "wav", ogg: "ogg", oga: "ogg", opus: "ogg" };
/** Que sea sonido de verdad, no otro archivo con el nombre cambiado. */
export function pareceSonido(b: Uint8Array): boolean {
  const t = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  return b.length > 12 && (t(0, "ID3") || (b[0] === 0xff && (b[1]! & 0xe0) === 0xe0) || (t(0, "RIFF") && t(8, "WAVE")) || t(0, "OggS") || t(4, "ftyp"));
}
export interface Clip { id: string; nombre: string; tipo: string; tamano: number; at: string; mio: boolean; /** También sale en El Mundo. */ compartido: boolean; /** Sale sola entre las canciones de la mesa. */ cancion: boolean; estilo: string; /** Suena la copia limpia. */ limpio: boolean }
/** Lo que la mediateca no sabe de un clip. `copia` es el archivo limpio; el original se conserva. */
interface Datos { id: string; cancion?: boolean; estilo?: string; copia?: string; limpio?: boolean }
interface Compartido { id: string; tenantId: string; owner: string; at: string }
type Ctx = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string; userId?: string } } } };
export interface ClipsDeps {
  db: Pick<TenantScopedStore, "get" | "list" | "put" | "remove">; files: Pick<Files, "import" | "get" | "bytes">; papelera(): Pick<PapeleraArchivos, "tira">;
  /** Quién puede compartir con El Mundo: el fundador desde su empresa y quien dirige desde dentro. */ comparte(c: Context<Ctx>): Promise<boolean>;
  /** Sin esto, o si el servidor no puede, no sale «Limpiar». */ limpia?: Limpiador; hayLimpieza?(): Promise<boolean>;
}

export function clipsRoutes({ db, files, papelera, comparte, limpia, hayLimpieza }: ClipsDeps) {
  let puede: Promise<boolean> | undefined; const limpiable = () => limpia ? puede ??= (hayLimpieza?.() ?? Promise.resolve(true)) : Promise.resolve(false);
  const app = new Hono<Ctx>();
  app.use("*", async (c, next) => {
    const { actor } = c.get("ctx"); if (actor.kind !== "human" || actor.userId !== c.get("owner")) throw new AppError("Los clips los maneja una persona", 403);
    c.header("Cache-Control", "no-store"); await next();
  });
  const enJuego = <T>(f: () => Promise<T>) => runInTenantScope({ tenantId: JUEGO_TENANT, actorId: CAJON }, f);
  const compartidos = () => enJuego(() => db.list<Compartido>(CAJON, COMPARTIDOS, { limit: 2000 }));
  const quita = (id: string) => enJuego(() => db.remove(CAJON, COMPARTIDOS, id));
  const ficha = async (owner: string, id: string) => {
    const m = await db.get<MediaItem>(owner, MEDIA_KIND, id), a = m?.collection === "audio" ? await files.get(owner, id).catch(() => null) : null;
    return m && a && a.mimeType.startsWith("audio/") ? { m, a, d: await db.get<Datos>(owner, DATOS, id) ?? { id } } : null;
  };
  const vista = ({ m, a, d }: NonNullable<Awaited<ReturnType<typeof ficha>>>, mio: boolean, compartido: boolean): Clip => ({ id: m.id, nombre: m.title, tipo: a.mimeType, tamano: a.size, at: m.createdAt, mio, compartido, cancion: Boolean(d.cancion), estilo: d.estilo ?? "", limpio: Boolean(d.limpio && d.copia) });
  /** Un clip compartido se busca siempre donde dice su apunte, nunca donde diga quien lo pide. */
  const deOtro = (s: Compartido) => runInTenantScope({ tenantId: s.tenantId, actorId: s.owner }, () => ficha(s.owner, s.id));
  const mios = async (owner: string) => (await db.list<MediaItem>(owner, MEDIA_KIND, { limit: 5000 })).filter((m) => m.collection === "audio");
  const mio = async (c: Context<Ctx>) => { const id = z.uuid().safeParse(c.req.param("id")), f = id.success ? await ficha(c.get("owner"), id.data) : null; if (!f) throw new AppError("Ese clip no existe", 404); return f; };
  const pon = async (c: Context<Ctx>, id: string, si: boolean) => {
    if (!await comparte(c)) throw new AppError("Solo un mayor puede compartirlo con El Mundo", 403);
    if (si) await enJuego(() => db.put(CAJON, COMPARTIDOS, { id, tenantId: c.get("ctx").tenantId, owner: c.get("owner"), at: new Date().toISOString() } satisfies Compartido)); else await quita(id);
  };

  app.get("/", async (c) => {
    const owner = c.get("owner"), { tenantId } = c.get("ctx"), todos = await compartidos(), van = new Set(todos.filter((s) => s.owner === owner && s.tenantId === tenantId).map((s) => s.id));
    const suyos = await Promise.all((await mios(owner)).map(async (m) => { const f = await ficha(owner, m.id); return f && vista(f, true, van.has(m.id)); }));
    const otros = tenantId !== JUEGO_TENANT ? [] : await Promise.all(todos.filter((s) => s.owner !== owner || s.tenantId !== tenantId).map(async (s) => { const f = await deOtro(s); return f && vista(f, false, true); }));
    return c.json({ clips: [...suyos, ...otros].filter((x): x is Clip => Boolean(x)).sort((a, b) => b.at.localeCompare(a.at)), comparte: await comparte(c), limpia: await limpiable() });
  });
  app.post("/", async (c) => {
    const owner = c.get("owner"), { tenantId } = c.get("ctx"), datos = await c.req.parseBody(), f = datos.file;
    if (!(f instanceof File)) throw new AppError("Elige un sonido para subir", 422);
    const punto = f.name.lastIndexOf("."), ext = TIPOS[f.name.slice(punto + 1).toLowerCase()], nombre = (punto > 0 ? f.name.slice(0, punto) : "Clip").slice(0, 100);
    if (!ext) throw new AppError("Ese sonido no se puede guardar. Vale MP3, M4A, WAV u OGG.", 422);
    if (f.size > MAX_CLIP) throw new AppError("Cada clip puede pesar hasta 60 MB", 413);
    if ((await mios(owner)).length >= MAX_CLIPS) throw new AppError(`Ya tienes ${MAX_CLIPS} clips. Borra alguno para subir otro.`, 409);
    const bytes = new Uint8Array(await f.arrayBuffer()); if (!pareceSonido(bytes)) throw new AppError("Ese archivo no es un sonido.", 422);
    const compartir = datos.compartir === "1"; if (compartir && !await comparte(c)) throw new AppError("Solo un mayor puede compartirlo con El Mundo", 403);
    const a = await files.import(owner, `${nombre}.${ext}`, bytes, "Clips", tenantId), m = fichaDeMedio(a, { title: datos.nombre || nombre, collection: "audio", tags: "clip" });
    const d: Datos = { id: m.id, cancion: datos.cancion === "1", estilo: String(datos.estilo ?? "").trim().slice(0, 40) }; await db.put(owner, DATOS, d);
    await db.put(owner, MEDIA_KIND, m); if (compartir) await pon(c, m.id, true);
    return c.json(vista({ m, a, d }, true, compartir), 201);
  });
  app.patch("/:id", async (c) => {
    const f = await mio(c), leido = z.strictObject({ nombre: z.string().trim().min(1).max(100).optional(), compartido: z.boolean().optional(), cancion: z.boolean().optional(), estilo: z.string().trim().max(40).optional(), limpio: z.boolean().optional() }).safeParse(await c.req.json().catch(() => null)); if (!leido.success) throw new AppError("Datos no válidos", 422);
    const { nombre, compartido, cancion, estilo, limpio } = leido.data, owner = c.get("owner"), m = nombre ? { ...f.m, title: nombre, updatedAt: new Date().toISOString() } : f.m;
    let d = f.d;
    if (limpio && !d.copia) {
      if (!limpia || !await limpiable()) throw new AppError("Limpiar todavía no está encendido en el servidor.", 503);
      const copia = await files.import(owner, `${m.title.slice(0, 100)} (limpio).mp3`, await limpia(await files.bytes(owner, m.id, c.get("ctx").tenantId)), "Clip limpio", c.get("ctx").tenantId, m.id); d = { ...d, copia: copia.id };
    }
    // Se vuelve a leer: limpiar tarda, y mientras tanto se ha podido cambiar otra cosa.
    if (d !== f.d || cancion !== undefined || estilo !== undefined || limpio !== undefined) { d = { ...(await db.get<Datos>(owner, DATOS, m.id) ?? { id: m.id }), ...(d.copia ? { copia: d.copia } : {}), ...(cancion === undefined ? {} : { cancion }), ...(estilo === undefined ? {} : { estilo }), ...(limpio === undefined ? {} : { limpio }) }; await db.put(owner, DATOS, d); }
    if (nombre) await db.put(owner, MEDIA_KIND, m); if (compartido !== undefined) await pon(c, m.id, compartido);
    return c.json(vista({ m, a: f.a, d }, true, compartido ?? (await compartidos()).some((s) => s.id === m.id)));
  });
  /** Va a la papelera de siempre, y deja de verse en El Mundo en el mismo momento. */
  app.delete("/:id", async (c) => { const { m, d } = await mio(c); await quita(m.id); await papelera().tira(c.get("owner"), m.id); if (d.copia) await papelera().tira(c.get("owner"), d.copia).catch(() => undefined); return c.json({ ok: true }); });
  app.get("/:id/sonido", async (c) => {
    const owner = c.get("owner"), { tenantId } = c.get("ctx"), id = z.uuid().safeParse(c.req.param("id")); if (!id.success) throw new AppError("Ese clip no existe", 404);
    const suyo = await ficha(owner, id.data), s = suyo || tenantId !== JUEGO_TENANT ? undefined : (await compartidos()).find((x) => x.id === id.data), f = suyo ?? (s && await deOtro(s)); if (!f) throw new AppError("Ese clip no existe", 404);
    const copia = c.req.query("original") !== "1" && f.d.limpio ? f.d.copia : undefined, deQuien = s ?? { owner, tenantId };
    const bytes = await runInTenantScope({ tenantId: deQuien.tenantId, actorId: deQuien.owner }, () => files.bytes(deQuien.owner, copia ?? id.data, deQuien.tenantId));
    return c.body(bytes, 200, { "content-type": copia ? "audio/mpeg" : f.a.mimeType, "x-content-type-options": "nosniff", "cache-control": "private, no-store" });
  });
  return app;
}
