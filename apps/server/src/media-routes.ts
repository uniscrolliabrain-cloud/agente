// MEDIATECA_V1 - biblioteca de medios de Conocimiento: vídeos, reels, fotos,
// marca (brand guide, logos), audio y documentos. Los bytes se guardan con el
// almacén de archivos existente (importación durable con huella); aquí solo vive
// la ficha de cada elemento: colección, título, descripción y etiquetas.
import { Hono } from "hono";
import { z } from "zod";
import type { Artifact } from "../../../packages/domain/src/index.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { categoryFromMime, isDocument, type Files } from "./files.ts";

export const MEDIA_COLLECTIONS = ["videos", "reels", "fotos", "marca", "audio", "documentos", "otros"] as const;
export type MediaCollection = (typeof MEDIA_COLLECTIONS)[number];

export interface MediaItem {
  id: string;
  fileId: string;
  collection: MediaCollection;
  title: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

const KIND = "media-items";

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

export function mediaRoutes(db: Store | TenantScopedStore, files: Files) {
  const app = new Hono<{ Variables: { owner: string } }>();
  const view = async (owner: string, item: MediaItem, file: Artifact) => {
    const signed = files.signed(owner, file);
    // ARCHIVOS_LEGIBLES_V1 - si es un documento, dice si su texto quedó disponible para el equipo.
    const source = isDocument(file.mimeType) ? await db.get<{ status: string }>(owner, "rag-sources", item.fileId) : null;
    const readable = source ? source.status === "indexed" : undefined;
    return { ...(readable === undefined ? {} : { readable }), ...item, name: file.name, mimeType: file.mimeType, size: file.size, url: signed.url };
  };

  app.get("/", async (c) => {
    const owner = c.get("owner");
    const collection = z.enum(MEDIA_COLLECTIONS).optional().parse(c.req.query("coleccion") || undefined);
    const items = (await db.list<MediaItem>(owner, KIND))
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
    const data = await c.req.parseBody();
    const file = data.file;
    if (!(file instanceof File)) throw new AppError("Elige un archivo para subir", 422);
    const artifact = await files.import(owner, file.name, new Uint8Array(await file.arrayBuffer()), "Mediateca", "default"); // FALLBACK_TENANT_V1
    const requested = z.enum(MEDIA_COLLECTIONS).safeParse(data.collection);
    const now = new Date().toISOString();
    const item: MediaItem = {
      id: artifact.id,
      fileId: artifact.id,
      collection: requested.success ? requested.data : defaultCollection(artifact.mimeType),
      title: String(data.title ?? "").trim().slice(0, 200) || artifact.name.replace(/\.[^.]+$/, ""),
      description: String(data.description ?? "").slice(0, 4000),
      tags: cleanTags(data.tags),
      createdAt: now,
      updatedAt: now,
    };
    await db.put(owner, KIND, item);
    return c.json(await view(owner, item, artifact), 201);
  });

  app.patch("/:id", async (c) => {
    const owner = c.get("owner");
    const item = await db.get<MediaItem>(owner, KIND, c.req.param("id"));
    if (!item) throw new AppError("No encuentro ese elemento de la mediateca", 404);
    const patch = edit.parse(await c.req.json());
    const next: MediaItem = { ...item, ...patch, tags: patch.tags ? cleanTags(patch.tags.join(",")) : item.tags, updatedAt: new Date().toISOString() };
    await db.put(owner, KIND, next);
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
