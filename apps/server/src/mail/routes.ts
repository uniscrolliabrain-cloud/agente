// CORREO_V1 - rutas del correo. La entrada la llama Cloudflare; el resto, personas con sesión.
import { createHash, timingSafeEqual } from "node:crypto";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { AppError } from "../errors.ts";
import { ask, askSchema, type Complete } from "./agent.ts";
import type { MailService } from "./service.ts";
import { PROFESSIONALS, type Professional } from "../engine/agents/personas/professional-brief.ts";
import { AGENT_LOCAL, agentName, bulkSchema, editBoxSchema, editDraftSchema, folder, localPart, newBoxSchema, newDraftSchema, professional, sendSchema, templateSchema } from "./types.ts";

export const MAIL_ENTRY = "/api/correo/entrada", ENTRY_MAX = 26 * 1024 * 1024;
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const parse = <T>(schema: z.ZodType<T>, value: unknown): T => {
  const r = schema.safeParse(value);
  if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422, Object.fromEntries(r.error.issues.map((i) => [i.path.join(".") || "_error", i.message])));
  return r.data;
};

/** Fuera de la sesión: el Worker de Cloudflare entrega el correo en bruto con su propia clave. */
export function mailEntryRoutes(mail: MailService | null, secret: string | undefined) {
  const app = new Hono();
  app.post("/", bodyLimit({ maxSize: ENTRY_MAX, onError: (c) => c.json({ error: "Correo demasiado grande" }, 413) }), async (c) => {
    if (!mail || !secret || secret.length < 32) throw new AppError("El correo no está activado", 503);
    if (!same(c.req.header("authorization") ?? "", `Bearer ${secret}`)) throw new AppError("No autorizado", 401);
    const to = c.req.header("x-correo-para") ?? "", saved = await mail.receive(to, new Uint8Array(await c.req.arrayBuffer()));
    return saved ? c.json(saved, saved.repeated ? 200 : 201) : c.json({ error: "Esa dirección no existe" }, 404);
  });
  return app;
}

type Vars = { owner: string; ctx?: { tenantId: string; actor: { kind: string; userId?: string } } };
export function mailRoutes(mail: MailService | null, complete: Complete) {
  const app = new Hono<{ Variables: Vars }>();
  const on = (c: Context<{ Variables: Vars }>): MailService => { const ctx = c.get("ctx"); if (!mail || ctx?.tenantId !== mail.options.tenantId) throw new AppError("El correo no está activado en esta empresa", 404); return mail; };
  // Una sesión de agente o de servicio no entra: aprobar y enviar son decisiones de una persona.
  const who = async (c: Context<{ Variables: Vars }>) => { const m = on(c), ctx = c.get("ctx")!; if (ctx.actor.kind !== "human" || ctx.actor.userId !== c.get("owner")) throw new AppError("Solo una persona puede usar el correo", 403); return m.viewer(c.get("owner")); };
  const body = async (c: Context) => c.req.json().catch(() => null) as Promise<unknown>;
  const box = (c: Context) => decodeURIComponent(c.req.param("buzon")!).toLowerCase();
  const id = (c: Context) => parse(z.uuid(), c.req.param("id"));

  app.get("/", async (c) => { const w = await who(c); return c.json({ ...await on(c).overview(w), agents: PROFESSIONALS.map((a: Professional) => ({ id: a, name: agentName(a), direccion: AGENT_LOCAL[a] })) }); });
  app.post("/preparar", async (c) => { const w = await who(c), { mia } = parse(z.strictObject({ mia: localPart }), await body(c)); return c.json(await on(c).prepare(w, mia)); });
  app.put("/asistente", async (c) => { const w = await who(c), { agente } = parse(z.strictObject({ agente: professional.nullable() }), await body(c)); return c.json(await on(c).setAssistant(w.userId, agente)); });
  app.post("/buzones", async (c) => { const w = await who(c); return c.json(await on(c).createBox(w, parse(newBoxSchema, await body(c))), 201); });
  app.patch("/buzones/:buzon", async (c) => { const w = await who(c); return c.json(await on(c).editBox(w, box(c), parse(editBoxSchema, await body(c)))); });

  app.get("/plantillas", async (c) => { const w = await who(c); return c.json({ items: await on(c).templates(w) }); });
  app.put("/plantillas/:id", async (c) => { const w = await who(c); return c.json(await on(c).saveTemplate(w, parse(templateSchema, { ...(await body(c) as object), id: id(c) }))); });
  app.delete("/plantillas/:id", async (c) => { const w = await who(c); await on(c).removeTemplate(w, id(c)); return c.json({ ok: true }); });

  app.get("/hilos", async (c) => {
    const w = await who(c), q = parse(z.object({ buzon: z.string().max(254).toLowerCase().optional(), carpeta: folder.default("recibidos"), grupo: z.enum(["importante", "otros"]).optional(), buscar: z.string().max(200).optional(), cursor: z.string().max(100).optional(), limite: z.coerce.number().int().min(1).max(100).default(50) }), c.req.query());
    return c.json(await on(c).list(w, { ...(q.buzon ? { box: q.buzon } : {}), folder: q.carpeta, ...(q.grupo ? { split: q.grupo } : {}), ...(q.buscar ? { search: q.buscar } : {}), ...(q.cursor ? { cursor: q.cursor } : {}), limit: q.limite }));
  });
  app.get("/borradores", async (c) => {
    const w = await who(c), q = parse(z.object({ buzon: z.string().max(254).toLowerCase().optional(), estado: z.enum(["borrador", "por_aprobar", "programado", "enviando", "error"]).optional() }), c.req.query());
    return c.json({ items: await on(c).drafts(w, { ...(q.buzon ? { box: q.buzon } : {}), ...(q.estado ? { state: q.estado } : {}) }) });
  });
  app.get("/:buzon/hilos/:id", async (c) => { const w = await who(c); return c.json(await on(c).read(w, box(c), id(c))); });
  app.patch("/:buzon/hilos", async (c) => { const w = await who(c); return c.json(await on(c).patch(w, box(c), parse(bulkSchema, await body(c)))); });
  app.delete("/:buzon/hilos/:id", async (c) => { const w = await who(c); await on(c).erase(w, box(c), id(c)); return c.json({ ok: true }); });

  app.post("/:buzon/borradores", async (c) => { const w = await who(c); return c.json(await on(c).createDraft(w, box(c), parse(newDraftSchema, await body(c))), 201); });
  app.patch("/:buzon/borradores/:id", async (c) => { const w = await who(c); return c.json(await on(c).editDraft(w, box(c), id(c), parse(editDraftSchema, await body(c)))); });
  app.delete("/:buzon/borradores/:id", async (c) => { const w = await who(c); await on(c).discard(w, box(c), id(c)); return c.json({ ok: true }); });
  app.post("/:buzon/borradores/:id/enviar", async (c) => { const w = await who(c); return c.json(await on(c).send(w, box(c), id(c), parse(sendSchema, await body(c))), 202); });
  app.post("/:buzon/borradores/:id/deshacer", async (c) => { const w = await who(c); return c.json(await on(c).undo(w, box(c), id(c))); });
  app.post("/:buzon/ayuda", async (c) => { const w = await who(c); return c.json(await ask(on(c), complete, w, box(c), parse(askSchema, await body(c)), c.req.raw.signal)); });

  app.post("/:buzon/adjuntos", async (c) => {
    const w = await who(c); let name = "";
    try { name = decodeURIComponent(c.req.header("x-nombre") ?? ""); } catch { /* nombre ilegible: lo rechaza attach */ }
    return c.json(await on(c).attach(w, box(c), { name, type: c.req.header("content-type")?.split(";")[0]?.trim() ?? "", bytes: new Uint8Array(await c.req.arrayBuffer()) }), 201);
  });
  app.get("/:buzon/adjuntos/:id", async (c) => {
    const w = await who(c), f = await on(c).file(w, box(c), id(c)), image = /^image\/(?:png|jpeg|gif|webp|avif)$/.test(f.type);
    // Un adjunto ajeno nunca se abre como página dentro de la app.
    return new Response(new Uint8Array(f.bytes), { headers: { "content-type": image ? f.type : "application/octet-stream", "content-length": String(f.size), "x-content-type-options": "nosniff", "cache-control": "no-store", "content-security-policy": "default-src 'none'; sandbox",
      "content-disposition": `${image ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name).replace(/['()*]/g, (x) => `%${x.charCodeAt(0).toString(16).toUpperCase()}`)}` } });
  });
  return app;
}
