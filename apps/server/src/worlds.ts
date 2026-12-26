// MUNDO_3D_V1 - guarda los mundos de Gaming y trae las piezas del World Computer.
// Las acciones creativas no pasan por el kernel: aquí solo se guarda y se lee, con la sesión y la empresa de siempre.
import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { type StoredWorld, type WorldSummary, storedWorldDocSchema } from "../../../packages/domain/src/world-doc.ts";
import type { Store } from "./db.ts";
import { withTenantRls } from "./db-rls.ts";
import { AppError } from "./errors.ts";

const KIND = "game-worlds", MAX_WORLDS = 200, MAX_FILE = 25 * 1024 * 1024;
const worldId = z.uuid({ message: "Ese mundo no existe" });
/** Carpetas públicas del servidor de recursos. Sin puntos ni barras raras: no se puede salir de ellas. */
const FILE = /^(?:optimized|characters|animations|materials|textures|audio|prefabs|thumbnails)(?:\/[A-Za-z0-9_-][A-Za-z0-9_.-]*){1,6}\.(glb|webp|png|jpg|ogg)$/;
const TYPES: Record<string, string> = { glb: "model/gltf-binary", webp: "image/webp", png: "image/png", jpg: "image/jpeg", ogg: "audio/ogg" };

export function worldRoutes({ db, assetsUrl = process.env.WORLD_ASSETS_URL?.trim() || "http://127.0.0.1:8810", fetch: transport = fetch }: { db: Store; assetsUrl?: string; fetch?: typeof fetch }) {
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  const key = (tenantId: string) => `${tenantId}:${tenantId}`;
  const inCompany = <T,>(tenantId: string, work: () => Promise<T>) => withTenantRls(db, tenantId, work);
  const seen = (w: StoredWorld | null, owner: string): StoredWorld => { if (!w || (w.owner !== owner && !w.shared)) throw new AppError("Ese mundo no existe", 404); return w; };
  const summary = (w: StoredWorld, owner: string): WorldSummary => ({ id: w.id, name: w.doc.name, mine: w.owner === owner, shared: w.shared, version: w.version, updatedAt: w.updatedAt });
  app.use("*", bodyLimit({ maxSize: 600_000, onError: (c) => c.json({ error: "El mundo es demasiado grande" }, 413) }));

  // Las piezas: el servidor de recursos solo escucha dentro de la máquina.
  const assets = async (path: string, signal: AbortSignal): Promise<Response> => {
    const response = await transport(`${assetsUrl}${path}`, { redirect: "error", signal: AbortSignal.any([signal, AbortSignal.timeout(20_000)]) }).catch(() => null);
    if (response?.ok) return response;
    await response?.body?.cancel();
    throw new AppError(response?.status === 404 ? "Esa pieza no está" : "El World Computer no responde", response?.status === 404 ? 404 : 503);
  };
  app.get("/piezas", async (c) => {
    const list = await (await assets("/api/recursos", c.req.raw.signal)).json().catch(() => null) as unknown;
    if (!Array.isArray(list)) throw new AppError("El catálogo no se entiende", 502);
    c.header("Cache-Control", "private, max-age=300");
    return c.json({ pieces: list });
  });
  app.get("/piezas/:path{.+}", async (c) => {
    const path = c.req.param("path"), ext = FILE.exec(path)?.[1];
    if (!ext) throw new AppError("Esa pieza no está", 404);
    const response = await assets(`/recursos/${path}`, c.req.raw.signal);
    if (Number(response.headers.get("content-length") ?? 0) > MAX_FILE) { await response.body?.cancel(); throw new AppError("Esa pieza pesa demasiado", 413); }
    return new Response(response.body, { headers: { "Content-Type": TYPES[ext]!, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" } });
  });

  app.get("/", async (c) => {
    c.header("Cache-Control", "no-store");
    const owner = c.get("owner"), { tenantId } = c.get("ctx");
    const all = await inCompany(tenantId, () => db.list<StoredWorld>(key(tenantId), KIND, { limit: 1000 }));
    return c.json({ worlds: all.filter((w) => w.owner === owner || w.shared).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((w) => summary(w, owner)) });
  });
  app.post("/", async (c) => {
    const owner = c.get("owner"), { tenantId } = c.get("ctx"), doc = storedWorldDocSchema.parse(await c.req.json());
    const world: StoredWorld = { id: randomUUID(), owner, shared: false, version: 1, updatedAt: new Date().toISOString(), doc };
    await inCompany(tenantId, async () => {
      const own = (await db.list<StoredWorld>(key(tenantId), KIND, { limit: 1000 })).filter((w) => w.owner === owner);
      if (own.length >= MAX_WORLDS) throw new AppError("Ya tienes muchos mundos. Borra alguno.", 409);
      await db.put(key(tenantId), KIND, world);
    });
    return c.json(summary(world, owner), 201);
  });
  app.get("/:id", async (c) => {
    c.header("Cache-Control", "no-store");
    const owner = c.get("owner"), { tenantId } = c.get("ctx"), id = worldId.parse(c.req.param("id"));
    const world = seen(await inCompany(tenantId, () => db.get<StoredWorld>(key(tenantId), KIND, id)), owner);
    return c.json({ ...summary(world, owner), doc: world.doc });
  });
  const change = async (tenantId: string, id: string, version: number, edit: (w: StoredWorld) => Partial<StoredWorld>) => inCompany(tenantId, async () => {
    const before = await db.get<StoredWorld>(key(tenantId), KIND, id);
    if (!before) throw new AppError("Ese mundo no existe", 404);
    const next = { ...before, ...edit(before), version: version + 1, updatedAt: new Date().toISOString() };
    const saved = before.version === version ? await db.compareAndSwap<StoredWorld>(key(tenantId), KIND, id, { version }, next) : null;
    if (!saved) throw new AppError("Este mundo ha cambiado en otro sitio. Vuelve a abrirlo.", 409);
    return saved;
  });
  app.put("/:id", async (c) => {
    const owner = c.get("owner"), input = z.strictObject({ version: z.number().int().positive(), doc: storedWorldDocSchema }).parse(await c.req.json());
    return c.json(summary(await change(c.get("ctx").tenantId, worldId.parse(c.req.param("id")), input.version, (w) => { seen(w, owner); return { doc: input.doc }; }), owner));
  });
  app.post("/:id/compartir", async (c) => {
    const owner = c.get("owner"), input = z.strictObject({ version: z.number().int().positive(), shared: z.boolean() }).parse(await c.req.json());
    return c.json(summary(await change(c.get("ctx").tenantId, worldId.parse(c.req.param("id")), input.version, (w) => { if (seen(w, owner).owner !== owner) throw new AppError("Solo quien lo creó puede compartirlo", 403); return { shared: input.shared }; }), owner));
  });
  app.delete("/:id", async (c) => {
    const owner = c.get("owner"), { tenantId } = c.get("ctx"), id = worldId.parse(c.req.param("id"));
    await inCompany(tenantId, async () => {
      if (seen(await db.get<StoredWorld>(key(tenantId), KIND, id), owner).owner !== owner) throw new AppError("Solo quien lo creó puede borrarlo", 403);
      await db.remove(key(tenantId), KIND, id);
    });
    return c.json({ ok: true });
  });
  return app;
}
