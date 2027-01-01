// La puerta de la máquina con GPU: su dueño pide la clave, la máquina llama con ella y lo que hace se guarda en el Drive.
//
// GPU_BLENDER_V1 - la cola está en Agntia Code (code/gpu.ts). Aquí se comprueba quién es quién y se pasa el mensaje.
import { Hono, type Context } from "hono";
import { z } from "zod";
import { AppError } from "./errors.ts";
import type { Drive } from "./espacio/drive.ts";
import { backgroundFailure } from "./log.ts";
import { runInTenantScope } from "./tenant-scope.ts";

export interface GpuDeps {
  /** El puente de Agntia Code del fundador, o null si no está. */ puente(): { base: string; llave: string } | null;
  drive: Pick<Drive, "nodes" | "createFolder" | "startUpload" | "append" | "finish" | "dropUpload">; url: string;
  avisa(owner: string, titulo: string, texto: string, clave: string): Promise<unknown>; pide?: typeof fetch;
}
type De = { owner: string; tenantId: string };
export interface EstadoGpu { estado: "nada" | "preparando" | "lista" | "cerrando"; nombre?: string; gpu?: string; desde?: string; trabajando?: boolean }
export const GPU_MAQUINA = "/api/gpu-maquina";
const de = z.object({ owner: z.string(), tenantId: z.string() }), MAX = 1024 ** 3, TROZO = 8 * 1024 * 1024;

const llama = async (o: GpuDeps, ruta: string, body?: string, signal = AbortSignal.timeout(40_000)) => {
  const p = o.puente(); if (!p) throw new AppError("Agntia Code no está conectado.", 503);
  return (o.pide ?? fetch)(`${p.base}/gpu${ruta}`, { redirect: "error", signal, headers: { authorization: "Bearer " + p.llave, "content-type": "application/json" }, ...(body === undefined ? {} : { method: "POST", body }) }).catch(() => { throw new AppError("Agntia Code no responde. Prueba otra vez.", 503); });
};

/** Sin sesión de persona: la máquina enseña la suya en cada petición y solo llega a estas direcciones. */
export function rutasDeLaMaquina(o: GpuDeps) {
  const app = new Hono(), sesion = (c: Context) => /^Bearer ([\w-]{20,100})$/.exec(c.req.header("authorization") ?? "")?.[1];
  const quien = async (c: Context): Promise<De | null> => { const s = sesion(c); if (!s) return null; const r = await llama(o, "/maquina/quien", JSON.stringify({ sesion: s })); return r.ok ? z.object({ de }).parse(await r.json()).de : null; };
  const avisa = (d: De, titulo: string, texto: string, clave: string) => void runInTenantScope({ tenantId: d.tenantId, actorId: d.owner }, () => o.avisa(d.owner, titulo, texto, clave)).catch((e: unknown) => backgroundFailure("gpu aviso", e));
  app.post("/entra", async (c) => { const b = z.object({ clave: z.string().min(20).max(100), nombre: z.string().max(60).optional(), gpu: z.string().max(120).optional() }).parse(await c.req.json()), r = await llama(o, "/maquina/entra", JSON.stringify(b)); return r.ok ? c.json(await r.json() as object) : c.json({ error: "Esa clave no vale o ya se ha usado. Pide otra en la app." }, 401); });
  app.post("/:que{lista|espera|contesta|adios}", async (c) => {
    const s = sesion(c), que = c.req.param("que"); if (!s) return c.json({ error: "gpu_fuera" }, 401);
    const r = await llama(o, `/maquina/${que}`, JSON.stringify({ ...await c.req.json() as object, sesion: s }), AbortSignal.any([c.req.raw.signal, AbortSignal.timeout(40_000)]));
    if (!r.ok) return c.json({ error: r.status === 401 ? "gpu_fuera" : "gpu_no_vale" }, r.status === 401 ? 401 : r.status === 413 ? 413 : 400);
    const v = await r.json() as { de?: De; avisa?: De; encargo?: unknown; fin?: true };
    if (que === "lista" && v.de) avisa(v.de, "Blender está listo", "La máquina con GPU ya está conectada. Pídele a Agntia Code lo que quieras hacer.", `gpu-lista-${Date.now()}`);
    if (v.avisa) avisa(v.avisa, "Tienes una GPU encendida sin usar", "Lleva un rato parada. Si es alquilada, apágala en su web para que no te siga cobrando.", `gpu-parada-${Date.now()}`);
    return c.json(que === "espera" ? { encargo: v.encargo ?? null, ...(v.fin ? { fin: true } : {}) } : { ok: true });
  });
  // Los archivos van por trozos al Drive de quien pidió la clave, en una carpeta fija.
  app.post("/archivo", async (c) => {
    const d = await quien(c); if (!d) return c.json({ error: "gpu_fuera" }, 401);
    const b = z.strictObject({ nombre: z.string().trim().regex(/^[^\\/\u0000-\u001f\u007f]{1,120}$/).refine((n) => !n.startsWith(".")), pesa: z.number().int().min(1).max(MAX) }).parse(await c.req.json());
    return c.json(await runInTenantScope({ tenantId: d.tenantId, actorId: d.owner }, async () => o.drive.startUpload(d.owner, { name: b.nombre, parent: await carpeta(o, d.owner), size: b.pesa })));
  });
  app.put("/archivo/:id/:desde{[0-9]{1,12}}", async (c) => {
    const d = await quien(c); if (!d) return c.json({ error: "gpu_fuera" }, 401);
    const bytes = new Uint8Array(await c.req.arrayBuffer()); if (bytes.length > TROZO) return c.json({ error: "gpu_no_vale" }, 413);
    return c.json(await runInTenantScope({ tenantId: d.tenantId, actorId: d.owner }, () => o.drive.append(d.owner, z.uuid().parse(c.req.param("id")), Number(c.req.param("desde")), bytes)));
  });
  app.post("/archivo/:id/fin", async (c) => {
    const d = await quien(c); if (!d) return c.json({ error: "gpu_fuera" }, 401);
    const n = await runInTenantScope({ tenantId: d.tenantId, actorId: d.owner }, () => o.drive.finish(d.owner, z.uuid().parse(c.req.param("id")))); return c.json({ nombre: n.name, pesa: n.size });
  });
  return app;
}
const turnos = new Map<string, Promise<string>>();
/** «Agntia Render / Blender en GPU». De una en una, para no hacer dos iguales. */
function carpeta(o: GpuDeps, owner: string): Promise<string> {
  const hace = (turnos.get(owner) ?? Promise.resolve("")).catch(() => "").then(async () => {
    const hay = (await o.drive.nodes(owner)).filter((n) => n.kind === "carpeta" && !n.trashedAt), raiz = hay.find((n) => n.parent === null && n.name === "Agntia Render") ?? await o.drive.createFolder(owner, "Agntia Render", null);
    return (hay.find((n) => n.parent === raiz.id && n.name === "Blender en GPU") ?? await o.drive.createFolder(owner, "Blender en GPU", raiz.id)).id;
  });
  turnos.set(owner, hace); return hace;
}

type Env = { Variables: { owner: string; ctx: { tenantId: string } } };
/** La pantalla. Solo el fundador: es quien tiene Agntia Code. */
export function rutasGpuPersona(o: GpuDeps & { puede(c: Context): Promise<boolean> }) {
  const app = new Hono<Env>(), lee = async (r: Response) => { if (!r.ok) throw new AppError("Agntia Code todavía no sabe usar una GPU. Hay que actualizarlo.", 503); return r.json() as Promise<object>; };
  app.use("*", async (c, next) => { if (!await o.puede(c)) return c.json({ error: "Esto es solo del fundador." }, 403); c.header("Cache-Control", "no-store"); return next(); });
  app.get("/", async (c) => c.json(await lee(await llama(o, ""))));
  app.post("/clave", async (c) => {
    const v = await lee(await llama(o, "/clave", JSON.stringify({ owner: c.get("owner"), tenantId: c.get("ctx").tenantId }))) as { clave: string; minutos: number };
    return c.json({ orden: `curl -fsSL ${o.url}/gpu/maquina.py -o /tmp/maquina.py && python3 /tmp/maquina.py ${o.url} ${v.clave}`, minutos: v.minutos });
  });
  app.post("/soltar", async (c) => c.json(await lee(await llama(o, "/soltar", "{}"))));
  return app;
}
