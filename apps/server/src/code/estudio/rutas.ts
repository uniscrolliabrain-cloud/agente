// ESTUDIO_V1 - las direcciones del Estudio dentro del puente. Solo llega aquí quien trae la llave del puente.
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { HERRAMIENTAS, type HerramientaId } from "../../../../../packages/domain/src/estudio/tipos.ts";
import { ID, Negado } from "./almacen.ts";
import type { Estudio } from "./estudio.ts";

export const ESTUDIO_MB = 60 * 1024 * 1024;
const nombre = z.string().trim().min(1).max(100), id = z.string().regex(ID), lee = (t: string | undefined) => { try { return t ? decodeURIComponent(t) : undefined; } catch { return undefined; } };

export function rutasEstudio(e: Estudio | undefined) {
  const app = new Hono();
  app.use("*", async (c, next) => { if (!e) return c.req.method === "GET" && /\/estudio\/?$/.test(c.req.path) ? c.json({ enabled: false }) : c.json({ error: "estudio_disabled" }, 403); await next(); });
  app.onError((x, c) => x instanceof Negado ? c.json({ error: x.message, code: "estudio_negado" }, 422) : x instanceof z.ZodError || x instanceof SyntaxError ? c.json({ error: "invalid_request" }, 400) : (console.warn(JSON.stringify({ event: "estudio_ruta", error: x.message.slice(0, 200) })), c.json({ error: "estudio_error" }, 500)));
  // Los archivos del móvil entran enteros, antes del límite pequeño de lo demás.
  const archivo = bodyLimit({ maxSize: ESTUDIO_MB, onError: (c) => c.json({ error: "body_too_large" }, 413) });
  app.post("/medios", archivo, async (c) => { const licencia = lee(c.req.header("x-licencia")), origen = lee(c.req.header("x-origen")); return c.json(await e!.sube(new Uint8Array(await c.req.arrayBuffer()), { nombre: lee(c.req.header("x-nombre")) ?? "Archivo", mime: c.req.header("content-type") ?? "", quien: "persona", ...(licencia ? { licencia: licencia.slice(0, 200) } : {}), ...(origen ? { origen: origen.slice(0, 300) } : {}) }), 201); });
  app.put("/encargos/:id", archivo, async (c) => { const fallo = lee(c.req.header("x-fallo")); return c.json({ vale: e!.entrega(id.parse(c.req.param("id")), fallo ? fallo.slice(0, 300) : new Uint8Array(await c.req.arrayBuffer()), Number(c.req.header("x-coste")) || undefined) }); });
  app.use("*", bodyLimit({ maxSize: 160_000, onError: (c) => c.json({ error: "body_too_large" }, 413) }));
  app.get("/", async (c) => c.json(await e!.vista()));
  app.post("/latido", async (c) => { const { voces, imagenIa, videoIa, nanoIa } = z.strictObject({ imagenIa: z.boolean(), videoIa: z.boolean().default(false), nanoIa: z.boolean().default(false), voces: z.array(z.strictObject({ id: z.string().max(40), nombre: z.string().max(80) })).max(100) }).parse(await c.req.json()); e!.latido(voces, imagenIa, videoIa, nanoIa); return c.json({ encargos: e!.recoge() }); });
  app.get("/control", async (c) => c.json(await e!.control.todo()));
  app.post("/control/buscar", async (c) => { const b = z.strictObject({ que: z.enum(["piezas", "movimientos"]), texto: z.string().max(80).default(""), clase: z.string().max(60).default("") }).parse(await c.req.json()); return c.json(await e!.control.busca(b.que, b.texto, b.clase)); });
  app.post("/proyectos", async (c) => { const b = z.strictObject({ herramienta: z.enum(HERRAMIENTAS.map((h) => h.id) as [HerramientaId, ...HerramientaId[]]), nombre }).parse(await c.req.json()); return c.json(await e!.crea(b.herramienta, b.nombre, "persona"), 201); });
  app.get("/proyectos/:id", async (c) => c.json(await e!.almacen.proyecto(c.req.param("id"))));
  app.get("/proyectos/:id/versiones", async (c) => c.json(await e!.almacen.versiones(c.req.param("id"))));
  app.get("/proyectos/:id/pantalla", async (c) => new Response(new Uint8Array(await e!.pantalla(c.req.param("id"))), { headers: { "content-type": "image/png", "cache-control": "no-store" } }));
  app.post("/proyectos/:id/mando", async (c) => { const b = z.strictObject({ comando: z.string().max(40), args: z.unknown().optional() }).parse(await c.req.json()); return c.json(await e!.hacer(id.parse(c.req.param("id")), b.comando, b.args, "persona")); });
  app.post("/proyectos/:id/deshacer", async (c) => c.json(await e!.deshacer(id.parse(c.req.param("id")), -1, "persona")));
  app.post("/proyectos/:id/rehacer", async (c) => c.json(await e!.deshacer(id.parse(c.req.param("id")), 1, "persona")));
  app.post("/proyectos/:id/nombre", async (c) => c.json(await e!.almacen.renombra(id.parse(c.req.param("id")), z.strictObject({ nombre }).parse(await c.req.json()).nombre)));
  app.delete("/proyectos/:id", async (c) => { await e!.almacen.borra(id.parse(c.req.param("id"))); return c.json({ vale: true }); });
  app.get("/medios/:id", async (c) => {
    const m = await e!.almacen.medio(c.req.param("id")), pide = /^bytes=(\d+)-(\d*)$/.exec(c.req.header("range") ?? ""), de = pide ? Number(pide[1]) : 0, a = pide?.[2] ? Math.min(Number(pide[2]), m.bytes - 1) : m.bytes - 1;
    const h: Record<string, string> = { "content-type": m.mime === "text/html" ? "application/octet-stream" : m.mime, "accept-ranges": "bytes", "x-content-type-options": "nosniff", "cache-control": "private, max-age=3600" };
    if (de > a) return new Response(null, { status: 416, headers: { "content-range": `bytes */${m.bytes}` } });
    return new Response(Readable.toWeb(createReadStream(e!.almacen.ruta(m), { start: de, end: a })) as ReadableStream, { status: pide ? 206 : 200, headers: { ...h, "content-length": String(a - de + 1), ...(pide ? { "content-range": `bytes ${de}-${a}/${m.bytes}` } : {}) } });
  });
  app.post("/medios/:id", async (c) => c.json(await e!.almacen.cambiaMedio(id.parse(c.req.param("id")), z.strictObject({ nombre: nombre.optional(), origen: z.string().max(300).optional(), licencia: z.string().max(200).optional() }).parse(await c.req.json()))));
  app.delete("/medios/:id", async (c) => { await e!.almacen.borraMedio(id.parse(c.req.param("id"))); return c.json({ vale: true }); });
  app.post("/trabajos/:id/parar", (c) => c.json(e!.cola.para(id.parse(c.req.param("id")))));
  return app;
}
