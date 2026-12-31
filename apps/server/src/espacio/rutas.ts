// ESPACIO_V1 - rutas de Drive, documentos, PDF y perfil. Siempre hay una persona con sesión detrás.
import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { Hono, type Context } from "hono";
import { z } from "zod";
import type { Auth } from "../auth.ts";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import type { Complete } from "../mail/agent.ts";
import type { UserService } from "../users.ts";
import { Archivos } from "./archivos.ts";
import { docSchema, toMarkdown, toPdf, type Doc } from "./documento.ts";
import { Drive, INLINE, nodeName, shareSchema, type Access } from "./drive.ts";
import type { DamaskDrive } from "./damask-drive.ts";
import { askFile, draftPost, planDrive, proposeFields, runSteps, stepsSchema, writeDoc, type Ask } from "./ia.ts";
import { fillForm, joinPdfs, lookPdf, takePages } from "./pdf.ts";
import { Profiles } from "./perfil.ts";

export type Env = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string; userId?: string } } } };
export const SIGNED_SPACE_PATHS = /^\/api\/(?:drive\/[^/]+\/contenido|perfil\/imagen\/[^/]+)$/;
export interface SpaceDeps { drive: Drive; profiles: Profiles; auth: Pick<Auth, "sign">; users: Pick<UserService, "getById" | "list">; complete: Complete; isMember: (userId: string, tenantId: string) => Promise<boolean>; address: (userId: string, tenantId: string) => Promise<string | null>; /** DAMASK_DRIVE_V1 - versiones en Damask para archivos elegidos; opcional. */
  damask?: DamaskDrive }

export const read = async <T>(c: Context, schema: z.ZodType<T>): Promise<T> => { const r = schema.safeParse(await c.req.json().catch(() => null)); if (!r.success) throw new AppError(r.error.issues[0]?.message ?? "Datos no válidos", 422); return r.data; };
const folder = z.uuid().nullable().default(null), pedido = z.string().trim().max(4000), id = z.uuid();
export const human = async (c: Context<Env>, next: () => Promise<void>) => { const { actor } = c.get("ctx"); if (actor.kind !== "human" || actor.userId !== c.get("owner")) throw new AppError("Solo una persona puede usar esto", 403); await next(); };
const plain = (url: string) => { const u = new URL(url); return u.pathname + u.search; };

export function driveRoutes({ drive, profiles, auth, users, complete, address, damask }: SpaceDeps) {
  const app = new Hono<Env>(); app.use("*", human);
  const me = (c: Context<Env>) => c.get("owner"), node = (c: Context<Env>, need: "leer" | "editar" | "mio" = "leer") => drive.open(me(c), z.uuid().parse(c.req.param("id")), c.req.query("de") || undefined, need);
  const ask = (c: Context<Env>): Ask => ({ complete, tenantId: c.get("ctx").tenantId, signal: c.req.raw.signal }), archivos = new Archivos(drive);
  /** PERMISOS_AGENTES_V1 - quien contesta en estos botones es LAIA: si la persona le ha cerrado el archivo, no lo lee. */
  const paraLaia = async (c: Context<Env>, a: Access) => { if (await drive.permisos.valor(me(c), "laia", "leer", (await archivos.abre(me(c), a.node.id)).sitio) === "no") throw new AppError("LAIA no puede leer este archivo. Lo has cerrado en Permisos.", 403); return a; };
  const name = async (userId: string) => (await users.getById(userId))?.name ?? "Alguien";
  const pdf = async (a: Access) => { if (a.node.mime !== "application/pdf") throw new AppError("Eso no es un PDF", 422); return drive.bytes(a); };
  const base = (n: string) => n.replace(/\.pdf$/i, "").slice(0, 130);
  const mine = (a: Access) => a.mio ? a.node.parent : null;
  const seen = (c: Context<Env>, n: Access["node"]) => drive.seen({ owner: me(c), node: n, mio: true, editar: true });

  app.get("/", async (c) => {
    const q = z.object({ carpeta: z.uuid().optional(), vista: z.enum(["carpeta", "recientes", "destacados", "papelera", "compartidos", "documentos", "pdf"]).default("carpeta"), buscar: z.string().trim().max(200).optional(), de: z.string().max(200).optional() }).safeParse(c.req.query());
    if (!q.success) throw new AppError("Datos no válidos", 422);
    const [found, espacio] = await Promise.all([drive.list(me(c), { carpeta: q.data.carpeta ?? null, vista: q.data.vista, ...(q.data.buscar ? { buscar: q.data.buscar } : {}), ...(q.data.de ? { de: q.data.de } : {}) }), drive.usage(me(c))]);
    void damask?.repasa(me(c)).catch((error: unknown) => backgroundFailure("damask drive", error));
    return c.json({ ...found, espacio });
  });
  app.post("/carpetas", async (c) => { const i = await read(c, z.strictObject({ nombre: nodeName, carpeta: folder })); return c.json(seen(c, await drive.createFolder(me(c), i.nombre, i.carpeta)), 201); });
  app.post("/ordenar", async (c) => c.json(await runSteps(drive, me(c), (await read(c, z.strictObject({ pasos: stepsSchema }))).pasos)));
  app.post("/deshacer", async (c) => {
    const i = await read(c, z.strictObject({ pasos: z.array(z.strictObject({ id, cambio: z.strictObject({ name: nodeName.optional(), parent: z.uuid().nullable().optional(), starred: z.boolean().optional(), papelera: z.boolean().optional() }) })).max(200) }));
    let fallos = 0; for (const p of i.pasos) await drive.patch(me(c), p.id, p.cambio).catch(() => { fallos++; });
    return c.json({ ok: !fallos, fallos });
  });
  app.post("/pedir", async (c) => { const i = await read(c, z.strictObject({ pedido: pedido.min(1), carpeta: folder })); return c.json(await planDrive(ask(c), drive, me(c), i.pedido, i.carpeta)); });
  app.delete("/papelera", async (c) => c.json(await drive.emptyTrash(me(c))));

  app.post("/subidas", async (c) => { const i = await read(c, z.strictObject({ nombre: nodeName, carpeta: folder, tamano: z.number().int(), reemplaza: z.uuid().optional() })); return c.json(await drive.startUpload(me(c), { name: i.nombre, parent: i.carpeta, size: i.tamano, replaces: i.reemplaza ?? null }), 201); });
  app.put("/subidas/:id", async (c) => c.json(await drive.append(me(c), id.parse(c.req.param("id")), z.coerce.number().int().min(0).parse(c.req.query("desde")), new Uint8Array(await c.req.arrayBuffer()))));
  app.post("/subidas/:id/fin", async (c) => c.json(seen(c, await drive.finish(me(c), id.parse(c.req.param("id")))), 201));
  app.delete("/subidas/:id", async (c) => { await drive.dropUpload(me(c), id.parse(c.req.param("id"))); return c.json({ ok: true }); });

  app.post("/documentos", async (c) => {
    const i = await read(c, z.strictObject({ nombre: nodeName, carpeta: folder, doc: docSchema.optional() }));
    return c.json(seen(c, await drive.createDoc(me(c), i.nombre, i.carpeta, i.doc ?? { type: "doc", content: [{ type: "paragraph" }] }, await name(me(c)))), 201);
  });
  app.post("/pdf/unir", async (c) => {
    const i = await read(c, z.strictObject({ ids: z.array(id).min(2, "Elige al menos dos PDF").max(30), nombre: nodeName, carpeta: folder })), files: Uint8Array[] = []; let size = 0;
    for (const x of i.ids) { const a = await drive.open(me(c), x); size += a.node.size; if (size > 100 * 1024 * 1024) throw new AppError("Juntos pesan demasiado", 413); files.push(await pdf(a)); }
    return c.json(seen(c, await drive.save(me(c), { name: `${base(i.nombre)}.pdf`, parent: i.carpeta, bytes: await joinPdfs(files) })), 201);
  });

  app.get("/:id", async (c) => { const a = await node(c); return c.json({ ...drive.seen(a), ...(a.node.kind === "archivo" ? { enlace: `${plain(auth.sign(me(c), `/api/drive/${a.node.id}/contenido`))}${a.mio ? "" : `&de=${encodeURIComponent(a.owner)}`}` } : {}) }); });
  app.patch("/:id", async (c) => { await node(c, "mio"); const i = await read(c, z.strictObject({ nombre: nodeName.optional(), carpeta: z.uuid().nullable().optional(), destacado: z.boolean().optional(), papelera: z.boolean().optional() })); return c.json(seen(c, await drive.patch(me(c), c.req.param("id"), { name: i.nombre, parent: i.carpeta, starred: i.destacado, papelera: i.papelera }))); });
  app.put("/:id/compartir", async (c) => { await node(c, "mio"); return c.json(seen(c, await drive.share(me(c), c.req.param("id"), await read(c, shareSchema)))); });
  app.delete("/:id", async (c) => { await node(c, "mio"); return c.json(await drive.erase(me(c), c.req.param("id"))); });
  app.get("/:id/contenido", async (c) => {
    const a = await node(c), total = a.node.size, show = INLINE.test(a.node.mime) && c.req.query("descargar") === undefined, m = /^bytes=(\d*)-(\d*)$/.exec(c.req.header("range") ?? "");
    const headers: Record<string, string> = { "content-type": show ? `${a.node.mime}${a.node.mime.startsWith("text/") ? "; charset=utf-8" : ""}` : "application/octet-stream", "accept-ranges": "bytes", "cache-control": "private, no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox",
      "content-disposition": `${show ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(a.node.name).replace(/['()*]/g, (x) => `%${x.charCodeAt(0).toString(16).toUpperCase()}`)}` };
    if (m && (m[1] || m[2])) {
      const from = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
      if (from > to || from >= total) return new Response(null, { status: 416, headers: { "content-range": `bytes */${total}` } });
      return new Response(Readable.toWeb(drive.stream(a, from, to)) as ReadableStream, { status: 206, headers: { ...headers, "content-range": `bytes ${from}-${to}/${total}`, "content-length": String(to - from + 1) } });
    }
    return new Response(Readable.toWeb(drive.stream(a)) as ReadableStream, { headers: { ...headers, "content-length": String(total) } });
  });
  // DRIVE_MINIATURAS_V1 - la foto pequeña: la lee quien puede ver el archivo y la guarda solo su dueño.
  app.get("/:id/miniatura", async (c) => { const m = await drive.mini(await node(c)); if (!m) throw new AppError("Aún no tiene miniatura", 404); return new Response(new Uint8Array(m), { headers: { "content-type": "image/jpeg", "cache-control": "private, no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox" } }); });
  app.put("/:id/miniatura", async (c) => { const a = await node(c, "mio"); await drive.ponMini(me(c), a.node.id, new Uint8Array(await c.req.arrayBuffer()), z.coerce.number().int().positive().parse(c.req.query("version"))); return c.json({ ok: true }); });
  /** Preguntar por un archivo o un documento. */
  app.post("/:id/preguntar", async (c) => { const a = await paraLaia(c, await node(c)), i = await read(c, z.strictObject({ pedido: pedido.default("") })); return c.json(await askFile(ask(c), a.node.name, await drive.text(a, toMarkdown), i.pedido)); });

  // ---- documentos
  const full = async (a: Access) => { const d = await drive.doc(a); return { ...drive.seen(a), doc: d.doc, versionDoc: d.version, comentarios: d.comments, autor: d.author }; };
  app.get("/:id/documento", async (c) => c.json(await full(await node(c))));
  app.get("/:id/documento/version", async (c) => { const d = await drive.doc(await node(c)); return c.json({ versionDoc: d.version, autor: d.author, comentarios: d.comments }); });
  app.put("/:id/documento", async (c) => { const a = await node(c, "editar"), i = await read(c, z.strictObject({ version: z.number().int().positive(), doc: docSchema, ia: z.boolean().default(false) })); return c.json({ versionDoc: (await drive.saveDoc(a, i.version, i.doc, await name(me(c)), i.ia)).version }); });
  app.post("/:id/documento/pedir", async (c) => {
    const a = await paraLaia(c, await node(c, "editar")), i = await read(c, z.strictObject({ pedido: pedido.min(1, "Dile qué quieres"), doc: docSchema, seleccion: z.string().max(40_000).optional(), usar: z.array(id).max(5).default([]) })), parts: string[] = [];
    for (const x of i.usar) { const from = await paraLaia(c, await drive.open(me(c), x)), text = await drive.text(from, toMarkdown); if (!text) throw new AppError(`«${from.node.name}» no tiene texto que se pueda leer`, 422); parts.push(`${from.node.name}\n${text.slice(0, 30_000)}`); }
    return c.json(await writeDoc(ask(c), { titulo: a.node.name, doc: i.doc, pedido: i.pedido, seleccion: i.seleccion, ...(parts.length ? { material: parts.join("\n\n=====\n\n") } : {}) }));
  });
  app.post("/:id/documento/pdf", async (c) => { const a = await node(c); return c.json(seen(c, await drive.save(me(c), { name: `${base(a.node.name)}.pdf`, parent: mine(a), bytes: await toPdf((await drive.doc(a)).doc, a.node.name) })), 201); });
  app.get("/:id/documento/versiones", async (c) => { const a = await node(c, "editar"); return c.json({ items: (await drive.versions(a.owner, a.node.id)).map((v) => ({ id: v.id, at: v.at, autor: v.author, texto: toMarkdown(v.doc).slice(0, 200) })) }); });
  app.get("/:id/documento/versiones/:version", async (c) => { const a = await node(c, "editar"), v = (await drive.versions(a.owner, a.node.id)).find((x) => x.id === c.req.param("version")); if (!v) throw new AppError("Esa versión ya no está", 404); return c.json({ doc: v.doc as Doc }); });
  app.post("/:id/documento/comentarios", async (c) => { const a = await node(c), i = await read(c, z.strictObject({ cita: z.string().max(500).default(""), texto: z.string().trim().min(1, "Escribe algo").max(2000) })), nombre = await name(me(c)); return c.json({ comentarios: await drive.comments(a, (old) => [...old, { id: randomUUID(), who: me(c), name: nombre, quote: i.cita, text: i.texto, at: new Date().toISOString(), done: false }]) }, 201); });
  app.patch("/:id/documento/comentarios/:comentario", async (c) => { const a = await node(c), i = await read(c, z.strictObject({ hecho: z.boolean() })); return c.json({ comentarios: await drive.comments(a, (old) => old.map((x) => { if (x.id !== c.req.param("comentario")) return x; if (x.who !== me(c) && !a.editar) throw new AppError("Ese comentario no es tuyo", 403); return { ...x, done: i.hecho }; })) }); });

  // ---- versiones en Damask (solo en archivos elegidos; Drive sigue mandando)
  app.get("/:id/damask", async (c) => {
    if (!damask) throw new AppError("El historial de versiones no está disponible ahora mismo", 503);
    const a = await node(c);
    return c.json(await damask.estado(me(c), a.node.id, c.get("ctx").tenantId));
  });
  app.post("/:id/damask", async (c) => {
    if (!damask) throw new AppError("El historial de versiones no está disponible ahora mismo", 503);
    const i = await read(c, z.strictObject({ activo: z.boolean() })), a = await node(c, "editar");
    if (!i.activo) return c.json(await damask.desactivar(me(c), a.node.id, c.get("ctx").tenantId));
    return c.json(await damask.activar(me(c), a.node.id, c.get("ctx").tenantId));
  });
  app.post("/:id/damask/restaurar", async (c) => {
    if (!damask) throw new AppError("El historial de versiones no está disponible ahora mismo", 503);
    const i = await read(c, z.strictObject({ versionId: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/) }));
    return c.json(await damask.restaurar(me(c), id.parse(c.req.param("id")), i.versionId, c.get("ctx").tenantId));
  });

  // ---- PDF
  app.get("/:id/pdf", async (c) => { const a = await node(c); return c.json(await lookPdf(await pdf(a)).then((i) => ({ paginas: i.pageCount, campos: i.fields }), () => ({ paginas: 0, campos: [] }))); });
  app.post("/:id/pdf/separar", async (c) => { const a = await node(c), i = await read(c, z.strictObject({ paginas: z.string().max(300), nombre: nodeName.optional() })); return c.json(seen(c, await drive.save(me(c), { name: `${base(i.nombre ?? `${base(a.node.name)} (páginas ${i.paginas.replace(/[^\d,-]/g, "")})`)}.pdf`, parent: mine(a), bytes: await takePages(await pdf(a), i.paginas) })), 201); });
  app.post("/:id/pdf/proponer", async (c) => {
    const a = await paraLaia(c, await node(c)), i = await read(c, z.strictObject({ pedido: pedido.default("") })), p = await profiles.get(me(c));
    return c.json(await proposeFields(ask(c), (await lookPdf(await pdf(a))).fields, JSON.stringify({ nombre: await name(me(c)), correo: await address(me(c), c.get("ctx").tenantId), telefono: p.telefono, ciudad: p.ciudad, web: p.web, cargo: p.titular }), i.pedido));
  });
  app.post("/:id/pdf/rellenar", async (c) => { const a = await node(c), i = await read(c, z.strictObject({ valores: z.record(z.string().max(300), z.union([z.string().max(5000), z.boolean()])) })); return c.json(seen(c, await drive.save(me(c), { name: `${base(a.node.name)} (relleno).pdf`, parent: mine(a), bytes: await fillForm(await pdf(a), i.valores) })), 201); });
  return app;
}

export function profileRoutes({ profiles, auth, users, complete, isMember, address }: SpaceDeps) {
  const app = new Hono<Env>(); app.use("*", human);
  const me = (c: Context<Env>) => c.get("owner"), photo = (c: Context<Env>, img: string | null) => img ? plain(auth.sign(me(c), `/api/perfil/imagen/${img}`)) : null;
  const member = async (c: Context<Env>, who: string) => { const u = await isMember(who, c.get("ctx").tenantId) ? await users.getById(who) : null; if (!u) throw new AppError("Esa persona no está en tu empresa", 404); return u; };
  const card = async (c: Context<Env>, who: string) => { const [u, p] = await Promise.all([users.getById(who), profiles.get(who)]); return { id: who, nombre: u?.name ?? "Alguien", titular: p.titular, foto: photo(c, p.foto) }; };
  const page = async (c: Context<Env>, who: string) => { const u = await member(c, who), p = await profiles.get(who); return { ...p, nombre: u.name, direccion: await address(who, c.get("ctx").tenantId), foto: photo(c, p.foto), portada: photo(c, p.portada), mio: who === me(c) }; };
  const shown = async (c: Context<Env>, posts: Awaited<ReturnType<Profiles["posts"]>>["items"]) => {
    const who = new Map<string, Awaited<ReturnType<typeof card>>>(); for (const x of new Set(posts.flatMap((p) => [p.author, ...p.comments.map((k) => k.author)]))) who.set(x, await card(c, x));
    return posts.map((p) => ({ id: p.id, autor: who.get(p.author)!, texto: p.texto, foto: photo(c, p.foto), at: p.at, gusta: p.likes.length, meGusta: p.likes.includes(me(c)), mio: p.author === me(c), comentarios: p.comments.map((k) => ({ id: k.id, autor: who.get(k.author)!, texto: k.texto, at: k.at, mio: k.author === me(c) })) }));
  };
  app.get("/personas", async (c) => { const out = []; for (const u of await users.list()) if (u.active && await isMember(u.id, c.get("ctx").tenantId)) out.push(await card(c, u.id)); return c.json({ yo: me(c), items: out.sort((a, b) => a.nombre.localeCompare(b.nombre, "es")) }); });
  app.get("/imagen/:id", async (c) => { const i = await profiles.image(z.uuid().parse(c.req.param("id"))); return new Response(new Uint8Array(i.bytes), { headers: { "content-type": i.type, "cache-control": "private, max-age=800", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox" } }); });
  app.get("/muro", async (c) => { const q = z.object({ de: z.string().max(200).optional(), antes: z.iso.datetime().optional() }).safeParse(c.req.query()); if (!q.success) throw new AppError("Datos no válidos", 422); const found = await profiles.posts(q.data.de, q.data.antes); return c.json({ items: await shown(c, found.items), siguiente: found.next }); });
  app.post("/muro", async (c) => c.json((await shown(c, [await profiles.publish(me(c), await c.req.json().catch(() => null))]))[0], 201));
  app.post("/muro/pedir", async (c) => { const i = await read(c, z.strictObject({ pedido: pedido.min(1, "Dile qué quieres contar"), texto: z.string().max(5000).default("") })); return c.json(await draftPost({ complete, tenantId: c.get("ctx").tenantId, signal: c.req.raw.signal }, i.pedido, i.texto)); });
  app.put("/muro/:id/gusta", async (c) => c.json((await shown(c, [await profiles.like(me(c), id.parse(c.req.param("id")), (await read(c, z.strictObject({ gusta: z.boolean() }))).gusta)]))[0]));
  app.post("/muro/:id/comentarios", async (c) => c.json((await shown(c, [await profiles.comment(me(c), id.parse(c.req.param("id")), (await read(c, z.strictObject({ texto: z.string().trim().min(1, "Escribe algo").max(2000) }))).texto)]))[0], 201));
  app.delete("/muro/:id/comentarios/:comentario", async (c) => c.json((await shown(c, [await profiles.uncomment(me(c), id.parse(c.req.param("id")), c.req.param("comentario"))]))[0]));
  app.delete("/muro/:id", async (c) => { await profiles.remove(me(c), id.parse(c.req.param("id"))); return c.json({ ok: true }); });
  app.get("/", async (c) => c.json(await page(c, me(c))));
  app.patch("/", async (c) => { await profiles.edit(me(c), await c.req.json().catch(() => null)); return c.json(await page(c, me(c))); });
  app.get("/:id", async (c) => c.json(await page(c, c.req.param("id"))));
  return app;
}
