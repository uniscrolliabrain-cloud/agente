// Habla con el motor de Agntia Render, que corre en esta misma máquina. Ni la llave ni la dirección salen de aquí.
import { z } from "zod";
import { AppError } from "../errors.ts";
import type { OwnService } from "../own-speech.ts";
import type { Destino3D, Encargo3D, Escena3D } from "../../../../packages/domain/src/render.ts";

const trabajo = z.object({ id: z.string().regex(/^[A-Za-z0-9._:@-]{1,128}$/), estado: z.string(), error: z.object({ codigo: z.string(), dice: z.string() }).optional(), recibo: z.string().optional(), archivos: z.array(z.object({ nombre: z.string(), sha256: z.string().regex(/^[a-f0-9]{64}$/), bytes: z.number().int().nonnegative() })).optional() });
export type Trabajo = z.infer<typeof trabajo>;
const salud = z.object({ palabras: z.boolean().default(false), foto: z.boolean().default(false), externos: z.array(z.object({ id: z.string(), nombre: z.string(), conectado: z.boolean(), falta: z.string().optional() })) });
export interface Pedido { titulo: string; proyecto: string; dato: { escena: Escena3D } | Encargo3D; semilla: number; quien: { kind: "human" | "agent"; id: string }; autoriza: string }
const TOPE = 200 * 1024 * 1024;

export class Motor {
  constructor(private readonly servicio: OwnService | undefined, private readonly http: typeof fetch = fetch) {}
  get puesto() { return Boolean(this.servicio); }
  private async pide(ruta: string, init: RequestInit = {}, ms = 10_000): Promise<Response> {
    if (!this.servicio) throw new AppError("El motor 3D no está encendido en este servidor.", 503);
    try { return await this.http(this.servicio.url + ruta, { ...init, redirect: "error", headers: { authorization: `Bearer ${this.servicio.key}`, ...(init.body ? { "content-type": "application/json" } : {}) }, signal: AbortSignal.timeout(ms) }); }
    catch { throw new AppError("El motor 3D no responde ahora mismo.", 503); }
  }
  private async lee<T>(r: Response, esquema: z.ZodType<T>): Promise<T> {
    if (r.status === 429) throw new AppError("Hay muchas piezas esperando. Prueba en unos minutos.", 429);
    if (!r.ok) { await r.body?.cancel().catch(() => undefined); throw new AppError(r.status === 404 ? "Esa pieza ya no está en el motor 3D." : r.status === 409 ? "Eso ya no se puede hacer con esta pieza." : "El motor 3D no ha aceptado el encargo.", r.status === 404 ? 404 : r.status === 409 ? 409 : 502); }
    const d = esquema.safeParse(await r.json().catch(() => null)); if (!d.success) throw new AppError("El motor 3D ha contestado algo raro.", 502); return d.data;
  }
  /** Qué hay encendido. Null es que el motor no contesta. */
  async sabe(): Promise<{ destinos: Destino3D[]; palabras: boolean; foto: boolean } | null> { if (!this.servicio) return null; try { const { externos, palabras, foto } = await this.lee(await this.pide("/salud", {}, 3_000), salud); return { palabras, foto, destinos: [{ id: "local", nombre: "Este servidor", conectado: true }, ...externos.map(({ falta, ...x }) => ({ ...x, ...(falta ? { falta } : {}) }))] }; } catch { return null; } }
  async crea({ dato, ...p }: Pedido) {
    const r = await this.pide("/trabajos", { method: "POST", body: JSON.stringify({ ...p, ...dato }) });
    if (!("escena" in dato) && (r.status === 501 || r.status === 400)) { await r.body?.cancel().catch(() => undefined); throw new AppError(r.status === 501 ? "Ese modelo no está puesto en este servidor." : "El motor 3D no ha aceptado ese encargo. Prueba con otra foto u otras palabras.", r.status === 501 ? 503 : 422); }
    return this.lee(r, trabajo);
  }
  async mira(id: string) { return this.lee(await this.pide(`/trabajos/${encodeURIComponent(id)}`), trabajo); }
  async para(id: string) { return this.lee(await this.pide(`/trabajos/${encodeURIComponent(id)}/parar`, { method: "POST", body: "{}" }), trabajo); }
  async baja(id: string, nombre: string): Promise<Uint8Array> {
    const r = await this.pide(`/trabajos/${encodeURIComponent(id)}/archivo/${encodeURIComponent(nombre)}`, {}, 60_000);
    if (!r.ok || Number(r.headers.get("content-length") ?? 0) > TOPE) { await r.body?.cancel().catch(() => undefined); throw new AppError("No he podido recoger la pieza del motor 3D.", 502); }
    return new Uint8Array(await r.arrayBuffer());
  }
}
