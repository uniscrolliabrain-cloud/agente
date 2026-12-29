// HOJAS_V1 - hojas de cálculo de la empresa. Guarda lo escrito; las fórmulas se calculan al enseñarlas.
import { Hono, type Context } from "hono";
import { z } from "zod";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";

export const SHARED = "hojas", KIND = "sheets", MAX_SHEETS = 300, MAX_CELLS = 10_000;
export const title = z.string().trim().min(1, "Ponle un nombre").max(80);
const cell = z.strictObject({ v: z.string().max(2000), b: z.literal(true).optional(), i: z.literal(true).optional(), f: z.enum(["lila", "oro"]).optional() });
const tab = z.strictObject({ id: z.uuid(), name: z.string().trim().min(1).max(40), cells: z.record(z.string().regex(/^[A-Z][1-9]\d{0,2}$/), cell) });
export const tabs = z.array(tab).min(1).max(20).refine((t) => t.reduce((n, x) => n + Object.keys(x.cells).length, 0) <= MAX_CELLS, "La hoja es demasiado grande").refine((t) => new Set(t.map((x) => x.id)).size === t.length, "Pestañas repetidas");
export const createSchema = z.strictObject({ id: z.uuid(), title, tabs });
const editSchema = z.strictObject({ version: z.number().int().positive(), title: title.optional(), tabs: tabs.optional(), shared: z.boolean().optional() });

export type Sheet = z.infer<typeof createSchema> & { owner: string; shared: boolean; version: number; createdAt: string; updatedAt: string };
const parse = <T>(schema: z.ZodType<T>, value: unknown): T => { const r = schema.safeParse(value); if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422); return r.data; };

export function sheetRoutes(db: Store | TenantScopedStore, aCargoDe: (owner: string) => Promise<string[]> = async () => []) {
  type Env = { Variables: { owner: string } };
  const app = new Hono<Env>();
  const seen = (s: Sheet, owner: string) => ({ ...s, owner: undefined, mine: s.owner === owner });
  /** El mismo «no está» para una hoja borrada y para una ajena sin compartir. */
  const open = async (c: Context<Env>, mirar = false): Promise<Sheet> => {
    const s = await db.get<Sheet>(SHARED, KIND, parse(z.uuid(), c.req.param("id")));
    if (!s || (s.owner !== c.get("owner") && !s.shared && !(mirar && (await aCargoDe(c.get("owner"))).includes(s.owner)))) throw new AppError("Esa hoja ya no está", 404);
    return s;
  };
  app.get("/", async (c) => {
    c.header("Cache-Control", "no-store");
    const owner = c.get("owner"), all = await db.list<Sheet>(SHARED, KIND, { limit: 5000 }), suyos = await aCargoDe(owner);
    return c.json({ items: all.filter((s) => s.owner === owner || s.shared || suyos.includes(s.owner)).map((s) => ({ id: s.id, title: s.title, shared: s.shared, mine: s.owner === owner, updatedAt: s.updatedAt })) });
  });
  app.post("/", async (c) => {
    const owner = c.get("owner"), input = parse(createSchema, await c.req.json().catch(() => null)), now = new Date().toISOString();
    if ((await db.list<Sheet>(SHARED, KIND, { limit: 5000 })).filter((s) => s.owner === owner).length >= MAX_SHEETS) throw new AppError("Has llegado al máximo de hojas", 409);
    const saved = await db.insertIfAbsent<Sheet>(SHARED, KIND, { ...input, owner, shared: false, version: 1, createdAt: now, updatedAt: now });
    if (saved) return c.json(seen(saved, owner), 201);
    const old = await db.get<Sheet>(SHARED, KIND, input.id);
    if (old?.owner !== owner) throw new AppError("No se pudo crear la hoja", 409);
    return c.json(seen(old, owner));
  });
  app.get("/:id", async (c) => { c.header("Cache-Control", "no-store"); return c.json(seen(await open(c, true), c.get("owner"))); });
  app.patch("/:id", async (c) => {
    const s = await open(c), { version, ...change } = parse(editSchema, await c.req.json().catch(() => null));
    if (change.shared !== undefined && s.owner !== c.get("owner")) throw new AppError("Solo quien creó la hoja decide con quién se comparte", 403);
    const saved = await db.compareAndSwap<Sheet>(SHARED, KIND, s.id, { version }, { ...change, version: version + 1, updatedAt: new Date().toISOString() });
    if (!saved) throw new AppError("Alguien ha cambiado esta hoja. Vuelve a abrirla.", 409);
    return c.json(seen(saved, c.get("owner")));
  });
  app.delete("/:id", async (c) => {
    const s = await open(c);
    if (s.owner !== c.get("owner")) throw new AppError("Solo quien creó la hoja puede borrarla", 403);
    await db.remove(SHARED, KIND, s.id);
    return c.json({ ok: true });
  });
  return app;
}
