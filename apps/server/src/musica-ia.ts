// MUSICA_IA_V1 - encargar canciones a la IA y recogerlas. Tardan casi un minuto, así que se encargan y se pregunta después.
//
// Lo hecho se guarda una hora en memoria, por si el móvil se bloquea a medias: la canción ya está pagada. Al recogerla,
// la app la guarda en el aparato y la borra de aquí. Reiniciar el servidor pierde las que nadie haya recogido.
import { randomUUID } from "node:crypto";
import type { Context, Hono } from "hono";
import { z } from "zod";
import { CANCION_IA } from "../../../packages/domain/src/estudio/ia.ts";
import { NoSale, type ComponeConIa } from "./estudio-app.ts";

export interface MusicaDeps { /** Sin esto, «en preparación». */ compone?: ComponeConIa["compone"]; puede: (c: Context) => Promise<boolean>; quien: (c: Context) => string; ahora?: () => number }
interface Encargo { id: string; dueno: string; nombre: string; estado: "haciendo" | "lista" | "fallo"; fallo?: string; bytes?: Uint8Array; at: number }
const HORA = 3_600_000, A_LA_VEZ = 2;
const pide = z.strictObject({ nombre: z.string().trim().min(1).max(60), descripcion: z.string().trim().min(5, "Cuenta un poco más cómo la quieres").max(1500), instrumental: z.boolean(), letra: z.string().trim().max(3000).optional(), minutos: z.number().int().min(1).max(4) });

export function montaMusica(app: Hono<never>, o: MusicaDeps): void {
  const todas = new Map<string, Encargo>(), ahora = o.ahora ?? Date.now, R = "/api/musica";
  const mias = (dueno: string) => { for (const [id, e] of todas) if (e.estado !== "haciendo" && ahora() - e.at > HORA) todas.delete(id); return [...todas.values()].filter((e) => e.dueno === dueno); };
  const cuenta = ({ id, nombre, estado, fallo }: Encargo) => ({ id, nombre, estado, ...(fallo ? { fallo } : {}) });
  const con = (f: (c: Context, dueno: string) => Promise<Response> | Response) => async (c: Context) => { c.header("cache-control", "no-store"); return await o.puede(c) ? f(c, o.quien(c)) : c.json({ error: "Crear canciones con IA es solo para el dueño." }, 403); };
  const a = app as unknown as Hono;
  a.get(R, con((c, dueno) => c.json({ encendida: Boolean(o.compone), modelo: CANCION_IA.nombre, precio: CANCION_IA.precio, encargos: mias(dueno).map(cuenta) })));
  a.post(R, con(async (c, dueno) => {
    if (!o.compone) return c.json({ error: "Crear canciones con IA está en preparación: falta encender la IA del Estudio." }, 503);
    const v = pide.safeParse(await c.req.json().catch(() => null)); if (!v.success) return c.json({ error: v.error.issues[0]?.message ?? "Faltan datos" }, 422);
    if (mias(dueno).filter((e) => e.estado === "haciendo").length >= A_LA_VEZ) return c.json({ error: "Ya se están haciendo dos. Espera a que salga una." }, 429);
    const { nombre, letra, ...d } = v.data, e: Encargo = { id: randomUUID(), dueno, nombre, estado: "haciendo", at: ahora() }; todas.set(e.id, e);
    void o.compone({ ...d, ...(letra ? { letra } : {}) }).then((bytes) => { e.bytes = bytes; e.estado = "lista"; }, (x: unknown) => { e.estado = "fallo"; e.fallo = x instanceof NoSale ? x.message : "No ha respondido a tiempo."; }).finally(() => { e.at = ahora(); });
    return c.json(cuenta(e), 202);
  }));
  const una = (c: Context, dueno: string) => mias(dueno).find((e) => e.id === c.req.param("id"));
  a.get(`${R}/:id`, con((c, dueno) => { const e = una(c, dueno); return e ? c.json({ ...cuenta(e), ...(e.bytes ? { audio: Buffer.from(e.bytes).toString("base64") } : {}) }) : c.json({ error: "Esa canción ya no está." }, 404); }));
  a.delete(`${R}/:id`, con((c, dueno) => { const e = una(c, dueno); if (e && e.estado !== "haciendo") todas.delete(e.id); return c.json({ vale: true }); }));
}
