// MEDIATECA_V1 - biblioteca de medios de Conocimiento: vídeos, reels, fotos,
// marca (brand guide, logos), audio y documentos. Los bytes se guardan con el
// almacén de archivos existente (importación durable con huella); aquí solo vive
// la ficha de cada elemento: colección, título, descripción y etiquetas.
import { Hono } from "hono";
import { z } from "zod";
import type { Artifact } from "../../../packages/domain/src/index.ts";
import type { PolicyContext } from "./engine/authz/pdp.ts";
import type { AuthorityDecision } from "../../../packages/domain/src/operation-proposal.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { categoryFromMime, isDocument, type Files } from "./files.ts";
import { currentTenantScope } from "./tenant-scope.ts";

export const MEDIA_COLLECTIONS = ["videos", "reels", "fotos", "marca", "audio", "documentos", "otros"] as const;
export type MediaCollection = (typeof MEDIA_COLLECTIONS)[number];

export type KnowledgeProcessing = AuthorityDecision | { status: "requested" | "not_configured" | "dispatch_failed" | "too_long" };
/** Lo que ve la persona: lo aceptado acaba leído o fallido, y se deduce de la tarea y de la fuente, sin otro registro. */
export type KnowledgeProcessingView = KnowledgeProcessing | { status: "ready" | "silent" | "failed" };
export interface CapturePort {
  submit(ctx: PolicyContext, owner: string, artifact: Artifact): Promise<KnowledgeProcessing>;
  /** `available`: hay con qué leerlas. `can`: esta persona puede encenderlo. */
  state(ctx: PolicyContext, owner: string): Promise<{ available: boolean; active: boolean; can: boolean }>;
  set(ctx: PolicyContext, owner: string, active: boolean): Promise<void>;
}

export interface MediaItem {
  id: string;
  fileId: string;
  collection: MediaCollection;
  title: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  processing?: KnowledgeProcessing;
}


export function defaultCollection(mime: string): MediaCollection {
  const c = categoryFromMime(mime);
  if (c === "video") return "videos";
  if (c === "image") return "fotos";
  if (c === "audio") return "audio";
  if (c === "pdf" || c === "office" || c === "text") return "documentos";
  return "otros";
}

const cleanTags = (raw: unknown): string[] =>
  [...new Set(String(raw ?? "").split(/[,#\n]/).map(t => t.trim()).filter(Boolean).map(t => t.slice(0, 40)))].slice(0, 20);

const edit = z.object({
  collection: z.enum(MEDIA_COLLECTIONS).optional(),
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().max(4000).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
});

/** La ficha con la que un archivo ya guardado aparece en la mediateca. */
export function fichaDeMedio(artifact: Pick<Artifact, "id" | "name" | "mimeType">, data: { title?: unknown; description?: unknown; tags?: unknown; collection?: unknown } = {}): MediaItem {
  const requested = z.enum(MEDIA_COLLECTIONS).safeParse(data.collection), now = new Date().toISOString();
  return {
    id: artifact.id, fileId: artifact.id,
    collection: requested.success ? requested.data : defaultCollection(artifact.mimeType),
    title: String(data.title ?? "").trim().slice(0, 200) || artifact.name.replace(/\.[^.]+$/, ""),
    description: String(data.description ?? "").slice(0, 4000),
    tags: cleanTags(data.tags), createdAt: now, updatedAt: now,
  };
}
export const MEDIA_KIND = "media-items";

export function mediaRoutes(db: Store | TenantScopedStore, files: Files, capture?: CapturePort) {
  const app = new Hono<{ Variables: { owner: string; ctx?: PolicyContext } }>();
  const progress = async (owner: string, item: MediaItem): Promise<KnowledgeProcessingView> => {
    const state = item.processing!;
    if (state.status !== "accepted") return state;
    const source = await db.get<{ status: string }>(owner, "rag-sources", item.fileId);
    if (source) return { status: source.status === "indexed" ? "ready" : "silent" };
    const task = state.taskId ? await db.get<{ status: string }>(owner, "tasks", state.taskId) : null;
    // Hecha la lectura sin dejar texto, o cortada: en los dos casos no hay nada que leer.
    return task && ["succeeded", "failed", "cancelled"].includes(task.status) ? { status: "failed" } : state;
  };
  const view = async (owner: string, item: MediaItem, file: Artifact) => {
    const signed = files.signed(owner, file);
    // ARCHIVOS_LEGIBLES_V1 - si es un documento, dice si su texto quedó disponible para el equipo.
    const source = isDocument(file.mimeType) ? await db.get<{ status: string }>(owner, "rag-sources", item.fileId) : null;
    const readable = source ? source.status === "indexed" : undefined;
    const processing = item.processing && await progress(owner, item);
    return { ...(readable === undefined ? {} : { readable }), ...item, ...(processing ? { processing } : {}), name: file.name, mimeType: file.mimeType, size: file.size, url: signed.url };
  };

  app.get("/captura", async (c) => {
    const ctx = c.get("ctx");
    return c.json(ctx && capture ? await capture.state(ctx, c.get("owner")) : { available: false, active: false, can: false });
  });
  app.put("/captura", async (c) => {
    const ctx = c.get("ctx"), owner = c.get("owner"), { active } = z.strictObject({ active: z.boolean() }).parse(await c.req.json());
    if (!ctx || !capture || !(await capture.state(ctx, owner)).can) throw new AppError("Solo el propietario de la empresa puede cambiarlo", 403);
    await capture.set(ctx, owner, active);
    return c.json(await capture.state(ctx, owner));
  });

  app.get("/", async (c) => {
    const owner = c.get("owner");
    const collection = z.enum(MEDIA_COLLECTIONS).optional().parse(c.req.query("coleccion") || undefined);
    const items = (await db.list<MediaItem>(owner, MEDIA_KIND))
      .filter(i => !collection || i.collection === collection)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const out = [];
    for (const item of items) {
      const file = await files.get(owner, item.fileId).catch(() => undefined);
      if (file) out.push(await view(owner, item, file)); // sin archivo verificado, la ficha no se muestra
    }
    return c.json({ items: out });
  });

  app.post("/", async (c) => {
    const owner = c.get("owner");
    const tenantId = c.get("ctx")?.tenantId ?? currentTenantScope()?.tenantId;
    // IDENTIDAD_ESTRICTA_V1 - la mediateca no elige tenant por defecto.
    if (!tenantId) throw new AppError("NO_MEMBERSHIP: no se pudo resolver la empresa", 403);
    const data = await c.req.parseBody();
    const file = data.file;
    if (!(file instanceof File)) throw new AppError("Elige un archivo para subir", 422);
    const artifact = await files.import(owner, file.name, new Uint8Array(await file.arrayBuffer()), "Mediateca", tenantId);
    const item = fichaDeMedio(artifact, data);
    // Only the explicit camera send intent requests processing. Tags alone do
    // not authorize external disclosure (ordinary Mediateca imports stay local).
    const processKnowledge = data.processKnowledge === "true" && categoryFromMime(artifact.mimeType) === "video";
    if (processKnowledge) item.processing = { status: "requested" };
    await db.put(owner, MEDIA_KIND, item);
    if (processKnowledge) {
      const ctx = c.get("ctx");
      try {
        item.processing = ctx && capture ? await capture.submit(ctx, owner, artifact) : { status: "not_configured" };
      } catch {
        // The original already exists; never tell the client to re-upload.
        item.processing = { status: "dispatch_failed" };
      }
      const saved = await db.compareAndSwap<MediaItem>(owner, MEDIA_KIND, item.id, {processing: {status:"requested"}}, {processing: item.processing});
      const current = saved ?? await db.get<MediaItem>(owner, MEDIA_KIND, item.id);
      if (current) return c.json(await view(owner, current, artifact), 201);
    }
    return c.json(await view(owner, item, artifact), 201);
  });

  app.get("/:id", async (c) => {
    const owner = c.get("owner"), item = await db.get<MediaItem>(owner, MEDIA_KIND, c.req.param("id"));
    if (!item) throw new AppError("No encuentro ese elemento de la mediateca", 404);
    return c.json(await view(owner, item, await files.get(owner, item.fileId)));
  });

  // Recovery of a committed original after interrupted admission: same file
  // revision and same gate idempotency key, never a second binary upload.
  app.post("/:id/process", async (c) => {
    const owner = c.get("owner");
    const item = await db.get<MediaItem>(owner, MEDIA_KIND, c.req.param("id"));
    if (!item || !item.processing) throw new AppError("No hay una solicitud de procesamiento", 404);
    const artifact = await files.get(owner, item.fileId);
    if (categoryFromMime(artifact.mimeType) !== "video") throw new AppError("Original no válido", 422);
    if (["requested", "not_configured", "dispatch_failed"].includes(item.processing.status)) {
      const previous = item.processing;
      const ctx = c.get("ctx");
      try {
        item.processing = ctx && capture ? await capture.submit(ctx, owner, artifact) : { status: "not_configured" };
      } catch {
        item.processing = { status: "dispatch_failed" };
      }
      const saved = await db.compareAndSwap<MediaItem>(owner, MEDIA_KIND, item.id, {processing:previous}, {processing:item.processing});
      const current = saved ?? await db.get<MediaItem>(owner, MEDIA_KIND, item.id);
      if (current) return c.json(await view(owner, current, artifact));
    }
    return c.json(await view(owner, item, artifact));
  });

  app.patch("/:id", async (c) => {
    const owner = c.get("owner");
    const item = await db.get<MediaItem>(owner, MEDIA_KIND, c.req.param("id"));
    if (!item) throw new AppError("No encuentro ese elemento de la mediateca", 404);
    const patch = edit.parse(await c.req.json());
    const next = await db.compareAndSwap<MediaItem>(owner, MEDIA_KIND, item.id, {updatedAt:item.updatedAt}, {
      ...patch, tags: patch.tags ? cleanTags(patch.tags.join(",")) : item.tags, updatedAt: new Date().toISOString(),
    });
    if (!next) throw new AppError("La ficha ha cambiado; recarga la Mediateca", 409);
    const file = await files.get(owner, item.fileId);
    return c.json(await view(owner, next, file));
  });

  return app;
}

/** Rango pedido por el reproductor (cabecera Range) sobre un archivo de `size` bytes.
 *  undefined: sin rango válido, se sirve completo. "invalid": fuera de límites (416). */
export function byteRange(header: string | undefined, size: number): { start: number; end: number } | "invalid" | undefined {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!m || (!m[1] && !m[2])) return undefined;
  let start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  let end = m[1] && m[2] ? Number(m[2]) : size - 1;
  end = Math.min(end, size - 1);
  start = Math.max(0, start);
  if (start > end || start >= size) return "invalid";
  return { start, end };
}
