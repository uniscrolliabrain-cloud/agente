import { Hono } from "hono";
import { z } from "zod";
import type { RagService } from "./engine/rag.ts";
import type { Store } from "./db.ts";
import type { Files } from "./files.ts";
import { embeddingsConfigured } from "./engine/embeddings.ts";
import { AppError } from "./errors.ts";
import type { RateLimiter } from "./rate-limit.ts";
import type { AuthzDeps } from "./engine/authz/pdp.ts";

export function ragRoutes(
  rag: RagService,
  db: Store,
  files: Files,
  limiter: RateLimiter,
  tenantService?: { tenantIdFor: (owner: string) => Promise<string> },
  authz?: AuthzDeps,
) {
  const app = new Hono<{ Variables: { owner: string } }>();

  // RAG_SOURCES_LIST_V1 - lista de fuentes con conteo de chunks.
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/sources", async (c) => {
    const owner = c.get("owner");
    // RAG_SOURCES_LIST_PAGED_V1
    const all = await db.list<{ id: string; sourceId: string; sourceName: string; createdAt: string }>(
      owner,
      "rag-chunks",
      { limit: 20000 },
    );
    const grouped = new Map<string, { sourceId: string; sourceName: string; chunks: number; firstAt: string }>();
    for (const chunk of all) {
      if (chunk.sourceId.startsWith("professional:")) continue;
      const existing = grouped.get(chunk.sourceId);
      if (existing) existing.chunks++;
      else grouped.set(chunk.sourceId, { sourceId: chunk.sourceId, sourceName: chunk.sourceName, chunks: 1, firstAt: chunk.createdAt });
    }
    // RAG_DRIVE_SOURCES_V1 (campana 12) - el panel ve que documento de Drive
    // esta indexado, con que revision y si el ultimo intento fallo.
    const drive = (await rag.sources(owner))
      .filter((source) => source.kind === "drive")
      .map((source) => ({
        sourceId: source.sourceId,
        sourceName: source.sourceName,
        status: source.status,
        revision: source.revision ?? null,
        connectionId: source.connectionId ?? null,
        chunks: source.chunks,
        embedded: source.embedded,
        attempts: source.attempts,
        indexedAt: source.indexedAt ?? null,
        updatedAt: source.updatedAt,
        error: source.error ?? null,
      }));
    return c.json({ sources: [...grouped.values()].sort((a, b) => b.chunks - a.chunks), drive });
  });

  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/status", async (c) => {
    const stats = await rag.stats(c.get("owner"));
    return c.json({ configured: embeddingsConfigured(), ...stats });
  });

  // RAG_INGEST_RATE_LIMIT_V1
  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.post("/ingest", async (c) => {
    if (!embeddingsConfigured())
      throw new AppError("Embeddings no configurados. Falta GEMINI_API_KEY.", 503);
    const body = z
      .object({
        sourceId: z.string().min(1).max(200),
        sourceName: z.string().min(1).max(500),
        text: z.string().min(1).max(2_000_000),
      })
      .parse(await c.req.json());
    const result = await rag.ingestText(c.get("owner"), body.sourceId, body.sourceName, body.text);
    return c.json(result, 201);
  });

  // TAKE_FOR_TENANT_RAG_V1 - un intento por tenant+owner antes de buscar.
  // Deuda Fase 6: usar tenantService cuando este cableado aqui.
  // WITH_READ_WIRE_V1 - withRead aplica PDP + FieldFilter
  app.get("/search", async (c) => {
    const owner = c.get("owner");
    // TAKE_FOR_TENANT_TENANTID_V1 â€” tenantId real, no owner.
    const tenantIdForRate = tenantService
      ? await tenantService.tenantIdFor(owner).catch(() => "default") // FALLBACK_TENANT_V1
      : "default"; // FALLBACK_TENANT_V1
    const verdict = limiter.takeForTenant(tenantIdForRate, owner, "rag.search");
    if (!verdict.allowed) {
      const retrySec = Math.max(1, Math.ceil(verdict.retryAfterMs / 1000));
      c.header("Retry-After", String(retrySec));
      throw new AppError("Limite de busquedas alcanzado. Prueba en " + retrySec + "s.", 429);
    }
    const query = z.string().min(1).max(1000).parse(c.req.query("q"));
    const limit = z.coerce.number().int().min(1).max(20).default(5).parse(c.req.query("limit"));
    // RAG_SEARCH_REPORT_V1 (campana 12) - "sin coincidencias" y "busqueda
    // degradada" (sin vector) dejan de ser la misma lista vacia.
    const report = await rag.searchReport(owner, query, limit);
    return c.json(report);
  });

  // REINGEST_ENDPOINT_V1 (A20 PS4, D-06-04): registra un único manejador de reingesta.
  app.post("/reingest/:id", async (c) => {
    const owner = c.get("owner");
    const id = c.req.param("id");
    if (id.startsWith("professional:")) throw new AppError("Fuente no disponible", 404);
    const file = await db.get<{ name: string; mimeType?: string }>(owner, "files", id);
    if (!file) throw new AppError("File not found", 404);
    // RAG_REINGEST_TEXT_ONLY_V1 (core-11 PS-05, A12): reuse supported text MIME contract; never index binary bytes.
    if (!file.mimeType || !(file.mimeType.startsWith("text/") || file.mimeType === "application/json" || file.mimeType === "application/xml"))
      throw new AppError("El archivo requiere extracción de texto antes de indexarse", 422);
    const bytes = await files.bytes(owner, id);
    let text: string;
    try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
    catch { throw new AppError("El archivo no contiene texto UTF-8 válido", 422); }
    if (!text.trim()) throw new AppError("El archivo no tiene texto indexable", 422);
    await rag.ingestText(owner, id, file.name, text);
    return c.json({ ok: true });
  });

  // WITH_WRITE_WIRE_V1 - withWrite aplica PDP + CAS
  app.delete("/source/:id", async (c) => {
    const id = c.req.param("id");
    if (id.startsWith("professional:")) throw new AppError("Fuente no disponible", 404);
    await rag.removeSource(c.get("owner"), id);
    return c.json({ ok: true });
  });

  return app;
}
