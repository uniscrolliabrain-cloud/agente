// Los cuestionarios para conocerse: los enseña, cuenta qué ha salido y guarda solo el resultado, para quien lo hace.
//
// CONOCETE_V1 - no se guardan las respuestas, solo lo que salió la última vez. Nadie más tiene una ruta para leerlo.
import { Hono } from "hono";
import { z } from "zod";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { CUESTIONARIOS, type Cuestionario } from "./juego-conocete-datos.ts";

const KIND = "juego-conocete", MIO = "mio";
type Db = Pick<TenantScopedStore, "get" | "put">;
interface Hecho { perfil: number; segundo: number | null; at: string; veces: number }
interface Mio { id: string; hechos: Record<string, Hecho> }
/** El que más suma. Si hay empate manda la primera respuesta que lo eligió; el segundo solo cuenta con dos respuestas o más. */
export function saca(respuestas: readonly number[]): { perfil: number; segundo: number | null } {
  const suma = [0, 0, 0, 0]; for (const r of respuestas) suma[r]! += 1;
  const orden = [0, 1, 2, 3].sort((a, b) => suma[b]! - suma[a]! || respuestas.indexOf(a) - respuestas.indexOf(b));
  return { perfil: orden[0]!, segundo: suma[orden[1]!]! >= 2 ? orden[1]! : null };
}
/** En pantalla las respuestas cambian de sitio en cada pregunta: así no sale el mismo perfil por pulsar siempre arriba. */
const enOrden = (r: readonly string[], i: number) => r.map((_, k) => (k * (i % 2 ? 3 : 1) + i) % 4).map((n) => ({ n, texto: r[n]! }));
const resultado = (c: Cuestionario, h: Hecho | undefined) => h && { ...c.perfiles[h.perfil]!, segundo: h.segundo === null ? null : c.perfiles[h.segundo]!.nombre, at: h.at };
async function lee(db: Db, yo: string): Promise<Mio> { return await db.get<Mio>(yo, KIND, MIO) ?? { id: MIO, hechos: {} }; }
/** Para el resumen de la semana: cuántas veces ha hecho alguno. Nunca qué ha salido. */
export const cuentaConocete = async (db: Db, yo: string): Promise<number> => Object.values((await lee(db, yo)).hechos).reduce((n, h) => n + h.veces, 0);

const hecho = z.strictObject({ respuestas: z.array(z.number().int().min(0).max(3)).max(20) });
type Env = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string } } } };
/** Va montada dentro de la casa, que ya comprueba que quien entra es de este espacio. */
export function conoceteRoutes(db: Db, ahora: () => number = Date.now) {
  const app = new Hono<Env>();
  app.get("/conocete", async (c) => {
    const { hechos } = await lee(db, c.get("owner"));
    return c.json({ cuestionarios: CUESTIONARIOS.map((q) => ({ id: q.id, titulo: q.titulo, lema: q.lema, quien: q.quien, pregunta: q.pregunta, preguntas: q.preguntas.map(({ p, r }, i) => ({ p, r: enOrden(r, i) })), resultado: resultado(q, hechos[q.id]) ?? null })) });
  });
  app.post("/conocete/:id", async (c) => {
    const yo = c.get("owner"), q = CUESTIONARIOS.find((x) => x.id === c.req.param("id")), leido = hecho.safeParse(await c.req.json().catch(() => null));
    if (!q) throw new AppError("Ese cuestionario no existe", 404);
    if (!leido.success || leido.data.respuestas.length !== q.preguntas.length) throw new AppError("Falta alguna respuesta", 422);
    const mio = await lee(db, yo), h: Hecho = { ...saca(leido.data.respuestas), at: new Date(ahora()).toISOString(), veces: (mio.hechos[q.id]?.veces ?? 0) + 1 };
    await db.put(yo, KIND, { id: MIO, hechos: { ...mio.hechos, [q.id]: h } });
    return c.json({ resultado: resultado(q, h) });
  });
  return app;
}
