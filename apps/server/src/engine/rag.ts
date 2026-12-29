// RAG_MAX_BM25_PREPASS_V2 - maxBm25 en primera pasada, no durante el recorrido.
// R4d_APPLIED
// R12_APPLIED

import { memoriaCerrada } from "../espacio/permisos.ts";
import { createHash, randomUUID } from "node:crypto";
import type { Store } from "../db.ts";
import { TenantScopedStore } from "../db-tenant.ts";
import { FOLDED_SQL, stem, terms, words as searchWords } from "./search/analyzer.ts";
import { AppError } from "../errors.ts";
import { currentTenantScope, runInTenantScope } from "../tenant-scope.ts";
import { backgroundFailure } from "../log.ts";
import { embed, embeddingId, embeddingsConfigured } from "./embeddings.ts";

const CHUNK_SIZE = Number(process.env.RAG_CHUNK_SIZE ?? "900");
const CHUNK_OVERLAP = Number(process.env.RAG_CHUNK_OVERLAP ?? "120"); // FIX_12_6_CHUNK_CONFIG_V1
/** Dimension de text-embedding-004. Fija el cast a vector() de la ruta pgvector. */
// VECTOR_DIM_CONFIG ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â dim de text-embedding-004. Configurable via env para migrar de modelo
// sin tocar codigo.
const VECTOR_DIMENSIONS = Number(process.env.RAG_VECTOR_DIMENSIONS ?? "768") || 768;
/** Peticiones de embedding simultaneas durante la ingesta. */
export const RAG_INGEST_CONCURRENCY = 4;
/** Techo de chunks por fuente, para que un fichero enorme no dispare la ingesta sin fin. */
export const RAG_MAX_CHUNKS_PER_SOURCE = Number(process.env.RAG_MAX_CHUNKS_PER_SOURCE ?? "1000") || 1000; // FIX_12_12_MAX_CHUNKS_V1
/** Paginas de busqueda: acota la memoria a SEARCH_PAGE_SIZE filas en vez de todo el indice. */
const SEARCH_PAGE_SIZE = Number(process.env.RAG_SEARCH_PAGE_SIZE ?? "100") || 100; // FIX_12_7_SEARCH_PAGE_V1

export interface RagChunk {
  id: string;
  sourceId: string;
  sourceName: string;
  chunkIndex: number;
  generation?: string;
  text: string;
  embedding: number[] | null;
  /** Con qué modelo y medida se hizo el vector. */
  model?: string;
  createdAt: string;
}

export interface RagHit extends RagChunk {
  score: number;
  /** RAG_VERIFIED_CITATION_V1 - el chunk pertenece a una fuente vigente. */
  verified?: boolean;
  /** Revision de la fuente en el momento de la cita, si esta registrada. */
  revision?: string;
}

/**
 * RAG_SOURCE_REGISTRY_V1 (campana 12) - una fuente indexada es un registro:
 * de que conexion viene, que revision se indexo y si el ultimo intento fallo.
 * Antes solo habia chunks sueltos, asi que ni el panel ni la cita podian
 * distinguir "documento vigente" de "restos de una version anterior".
 */
export interface RagSourceRecord {
  id: string;
  sourceId: string;
  sourceName: string;
  contentDigest?: string;
  generation?: string;
  kind: "upload" | "drive";
  connectionId?: string;
  revision?: string;
  /** `closed`: la persona no deja que sus agentes lo recuerden (PERMISOS_AGENTES_V1). Se conserva, pero no se cita. */
  status: "indexed" | "failed" | "closed";
  chunks: number;
  embedded: number;
  attempts: number;
  indexedAt?: string;
  updatedAt: string;
  error?: string;
}

/** Procedencia minima con la que se selecciona una fuente para indexar. */
export interface RagSourceInput {
  sourceId: string;
  sourceName: string;
  kind: "upload" | "drive";
  connectionId?: string;
  revision?: string;
}

// RAG_CHUNK_PROGRESS_V1 (core-11 PS-01, A02): invalid config cannot stall the splitter.
export function chunkText(text: string, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP): string[] {
  if (!Number.isSafeInteger(chunkSize) || chunkSize <= 0 || !Number.isSafeInteger(overlap) || overlap < 0 || overlap >= chunkSize)
    throw Error("RAG_CHUNK_CONFIG_INVALID");
  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!normalized) return [];
  // RAG_POR_APARTADOS_V1 - cada trozo lleva el título de su apartado y, si es una tabla, su cabecera: suelto se sigue entendiendo.
  const chunks: string[] = [];
  let heading = "", buffer = "";
  const room = () => Math.max(1, chunkSize - (heading ? heading.length + 2 : 0));
  const push = (body: string) => { if (body.trim()) chunks.push((heading && !body.startsWith(heading) ? `${heading}\n\n${body.trim()}` : body.trim())); };
  const flush = () => { push(buffer); buffer = ""; };
  for (const para of normalized.split(/\n{2,}/)) {
    const [first = "", ...rest] = para.split("\n");
    const title = /^#{1,6}\s+\S/.test(first) && first.length <= Math.min(160, chunkSize / 3) ? first : undefined;
    if (title) { flush(); heading = title; }
    const body = title ? rest.join("\n").trim() : para;
    if (!body) { buffer = title ?? buffer; continue; }
    const candidate = buffer && buffer !== heading ? `${buffer}\n\n${body}` : body;
    if (candidate.length <= room()) { buffer = candidate; continue; }
    if (buffer !== heading) flush();
    buffer = "";
    if (body.length <= room()) { buffer = body; continue; }
    const lines = body.split("\n");
    if (lines.length > 2 && lines.every((l) => l.includes("|")) && lines.every((l) => l.length <= room() / 3)) {
      const head = /^[\s|:-]+$/.test(lines[1]!) ? lines.slice(0, 2) : lines.slice(0, 1);
      let part = [...head];
      for (const line of lines.slice(head.length)) {
        if ([...part, line].join("\n").length > room()) { push(part.join("\n")); part = [...head]; }
        part.push(line);
      }
      buffer = part.join("\n");
      continue;
    }
    // Parrafo muy largo: cortamos por tamano con solapamiento.
    let start = 0;
    const size = Math.max(overlap + 1, room());
    while (start < body.length) {
      const end = Math.min(start + size, body.length);
      push(body.slice(start, end));
      if (end >= body.length) break;
      start = end - overlap;
    }
  }
  flush();
  return chunks.filter((c) => c.length > 30);
}

function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/** Inserta un hit en una lista acotada y ordenada por score descendente. */
/**
 * BM25 simplificado: term frequency normalizada por longitud del documento. No usa IDF
 * (no mantenemos el corpus completo aqui). Suficiente como senal de keyword para
 * combinar con el coseno.
 */
/** Cada palabra y su raíz: «devoluciones» encuentra «devolución». */
const roots = (text: string): string[] => searchWords(text).flatMap((w) => { const r = stem(w); return r === w ? [w] : [w, r]; });
function bm25Score(queryWords: string[], text: string): number {
  if (!queryWords.length) return 0;
  const words = roots(text);
  if (!words.length) return 0;
  const tf = new Map<string, number>();
  for (const w of words) tf.set(w, (tf.get(w) ?? 0) + 1);
  const k1 = 1.2,
    b = 0.75,
    avgLen = 200;
  const norm = 1 - b + b * (words.length / avgLen);
  let score = 0;
  for (const q of queryWords) {
    const f = tf.get(q) ?? 0;
    if (f > 0) score += (f * (k1 + 1)) / (f + k1 * norm);
  }
  return score;
}

// FIX_12_1_IDF_REAL_V1 - IDF real sobre el corpus de la pagina.
export function computeIdf(queryWords: string[], docs: string[]): Map<string, number> {
  const idf = new Map<string, number>();
  const total = docs.length || 1;
  for (const q of queryWords) {
    let df = 0;
    for (const doc of docs) {
      const words = roots(doc);
      if (words.includes(q)) df += 1;
    }
    // IDF suavizado: log((N + 1) / (df + 1)) + 1
    idf.set(q, Math.log((total + 1) / (df + 1)) + 1);
  }
  return idf;
}

export function bm25WithIdf(
  queryWords: string[],
  text: string,
  idf: Map<string, number>,
): number {
  if (!queryWords.length) return 0;
  const words = roots(text);
  if (!words.length) return 0;
  const tf = new Map<string, number>();
  for (const w of words) tf.set(w, (tf.get(w) ?? 0) + 1);
  const k1 = 1.2,
    b = 0.75,
    avgLen = 200;
  const norm = 1 - b + b * (words.length / avgLen);
  let score = 0;
  for (const q of queryWords) {
    const f = tf.get(q) ?? 0;
    if (f > 0) {
      const idfQ = idf.get(q) ?? 1;
      score += (idfQ * f * (k1 + 1)) / (f + k1 * norm);
    }
  }
  return score;
}
/** RAG_HIBRIDA_V1 - una sola regla para juntar significado y palabras, en V1 y en Cognition V2. */
export const hybridScore = (cosine: number, words: number) => 0.7 * cosine + 0.3 * words;
/** Por debajo, el parecido no dice nada: medido con gemini-embedding-001, lo relacionado pasa de 0,69 y lo ajeno no llega a 0,57. */
export const MEANING_FLOOR = 0.62;
function keepTop(top: RagHit[], hit: RagHit, limit: number): void {
  if (top.length >= limit && hit.score <= top[top.length - 1].score) return;
  top.push(hit);
  top.sort((a, b) => b.score - a.score);
  if (top.length > limit) top.length = limit;
}

/**
 * Embebe varios textos con concurrencia acotada. La ingesta era un bucle serial: cada
 * chunk es una llamada HTTP a la API de embeddings, asi que un .txt de 500 KB (~600 chunks)
 * bloqueaba la subida durante minutos. El techo evita lanzar 600 peticiones a la vez.
 */
export async function embedTexts(
  texts: string[],
  concurrency = RAG_INGEST_CONCURRENCY,
  // RAG_TENANT_EMBEDDINGS_KEY_V1 - key del tenant; la ingesta ya la resolvia
  // pero embedTexts la descartaba y usaba la global.
  apiKey?: string,
): Promise<(number[] | null)[]> {
  const vectors: (number[] | null)[] = new Array(texts.length).fill(null);
  let cursor = 0;
  const workers = Array.from(
    { length: Math.max(1, Math.min(concurrency, texts.length)) },
    async () => {
      for (;;) {
        const index = cursor++;
        if (index >= texts.length) return;
        vectors[index] = await embed(texts[index], apiKey);
      }
    },
  );
  await Promise.all(workers);
  return vectors;
}

let warned = false;
const HAS_VECTOR = "COALESCE(jsonb_typeof(data->'embedding')='array',false)";
/** The native column: only a vector of the current model and size; anything else leaves it empty. $3 is the model. */
const NATIVE_VECTOR = `CASE WHEN data->>'model'=$3 AND jsonb_typeof(data->'embedding')='array' AND jsonb_array_length(data->'embedding')=${VECTOR_DIMENSIONS} THEN (data->>'embedding')::vector END`;
/** A chunk that belongs to the version in force of its source, or to an upload from before sources were registered. */
const CURRENT_CHUNK = `(EXISTS (SELECT 1 FROM records s WHERE s.owner=c.owner AND s.kind='rag-sources'
              AND s.id=c.data->>'sourceId' AND s.data->>'status'='indexed'
              AND s.data->>'indexedAt'=c.data->>'createdAt'
              AND (s.data->>'generation') IS NOT DISTINCT FROM (c.data->>'generation')
              AND (c.data->>'chunkIndex')::integer BETWEEN 0 AND (s.data->>'chunks')::integer-1)
              OR (c.data->>'sourceId' NOT LIKE 'drive:%' AND c.data->>'sourceId' NOT LIKE 'professional:%' AND NOT EXISTS
                (SELECT 1 FROM records s WHERE s.owner=c.owner AND s.kind='rag-sources' AND s.id=c.data->>'sourceId')))`;
export class RagService {
  // RAG_TENANT_STORE_V1 ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â acepta Store o TenantScopedStore explÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â­citamente.
  // Ver: docs/audits/07-aislamiento-multi-tenant/miniaudit.md.
  // RAG_TENANT_EMBEDDINGS_V1 - resuelve TenantConfig.embeddings.apiKey por tenant.
  constructor(
    private readonly db: Store | TenantScopedStore,
    private readonly tenantService?: { tenantIdFor(owner: string): Promise<string> },
    private readonly configResolver?: { resolve(tenantId: string): Promise<{ embeddings?: { apiKey?: string } }> },
  ) {}

  // RAG_TENANT_EMBEDDINGS_V1 - helper: key del tenant o undefined.
  private async apiKeyFor(owner: string): Promise<string | undefined> {
    if (!this.tenantService || !this.configResolver) return undefined;
    try {
      const tenantId = await this.tenantService.tenantIdFor(owner);
      const cfg = await this.configResolver.resolve(tenantId);
      const key = cfg.embeddings?.apiKey?.trim();
      return key || undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * RAG_HIBRIDA_V1 - candidatos en SQL: los más parecidos por significado (índice HNSW de la columna) y los que más palabras
   * comparten. Sin extensión devuelve null y el llamante recorre los trozos en JS; se avisa una vez.
   */
  private async candidates(owner: string, queryVec: number[] | null, queryWords: string[], limit: number,
    options: { sourceIds?: readonly string[]; professionalPins?: readonly string[] }): Promise<{ chunk: RagChunk; cosineScore: number }[] | null> {
    if (!this.db.pgvectorReady) {
      if (this.db.backend === "postgres" && embeddingsConfigured() && !warned) { warned = true; console.warn("[rag] La base de datos no tiene la columna de vectores: se buscan los documentos recorriéndolos."); }
      return null;
    }
    if (queryVec && queryVec.length !== VECTOR_DIMENSIONS) return null;
    // RAG_VECTOR_SCOPE_V1 (core-11 PS-02, A24/A25): same key as CRUD, before LIMIT.
    const base = [await this.physical(owner), limit, options.sourceIds ?? null, options.professionalPins ?? []];
    const where = `c.owner=$1 AND c.kind='rag-chunks' AND ($3::text[] IS NULL OR c.data->>'sourceId'=ANY($3))
      AND (c.data->>'sourceId' NOT LIKE 'professional:%' OR c.data->>'sourceId'=ANY($4::text[])) AND ${CURRENT_CHUNK}`;
    const distance = `CASE WHEN c.embedding IS NULL OR c.data->>'model' IS DISTINCT FROM $6 THEN NULL ELSE c.embedding <=> $5::vector END`;
    try {
      const vector = queryVec ? JSON.stringify(queryVec) : null, found = new Map<string, { chunk: RagChunk; cosineScore: number }>();
      const add = (rows: { data: RagChunk; distance: number | null }[]) => { for (const r of rows) found.set(r.data.id, { chunk: r.data, cosineScore: r.distance === null ? 0 : 1 - Number(r.distance) }); };
      if (vector) await this.db.transaction(async () => {
        // The index knows nothing about owners: keep scanning until enough of theirs appear.
        await this.db.rawQuery("SET LOCAL hnsw.iterative_scan = strict_order");
        add(await this.db.rawQuery(`SELECT data - 'embedding' AS data, c.embedding <=> $5::vector AS distance FROM records c WHERE ${where} AND c.embedding IS NOT NULL AND c.data->>'model'=$6
          ORDER BY c.embedding <=> $5::vector LIMIT $2`, [...base, vector, embeddingId()]));
      });
      if (queryWords.length) add(await this.db.rawQuery(`SELECT data, distance FROM (SELECT c.data - 'embedding' AS data, ${distance} AS distance,
          (SELECT count(*) FROM unnest($7::text[]) w WHERE ${FOLDED_SQL("c.data->>'text'")} ~ ('\\m'||w)) AS hits FROM records c WHERE ${where}) x WHERE hits>0 ORDER BY hits DESC, data->>'id' LIMIT $2`, [...base, vector, embeddingId(), queryWords]));
      return [...found.values()];
    } catch (error) {
      backgroundFailure("rag vector search", error);
      return null;
    }
  }

  private async physical(owner: string) { return this.db instanceof TenantScopedStore ? this.db.storageOwnerKey(owner) : owner; }

  /**
   * RAG_REPARA_V1 - lo que quedó a medias se completa por tandas y se puede cortar en cualquier momento: vectores que faltan en la
   * columna, trozos que se quedaron sin vector y trozos hechos con otro modelo. Devuelve true mientras avance.
   */
  async repair(owner: string, batch = 20): Promise<boolean> {
    const physical = await this.physical(owner), model = embeddingId();
    if (this.db.pgvectorReady) {
      const copied = await this.db.rawQuery(`UPDATE records SET embedding=${NATIVE_VECTOR} WHERE owner=$1 AND kind='rag-chunks' AND id IN (
        SELECT id FROM records WHERE owner=$1 AND kind='rag-chunks' AND embedding IS NULL AND data->>'model'=$3 AND ${HAS_VECTOR} LIMIT $2) RETURNING id`, [physical, batch * 10, model]);
      if (copied.length) return true;
    }
    if (!embeddingsConfigured()) return false;
    const rows = await this.db.rawQuery<{ id: string; text: string; generation: string | null }>(`SELECT id,data->>'text' AS text,data->>'generation' AS generation FROM records
      WHERE owner=$1 AND kind='rag-chunks' AND data->>'sourceId' NOT LIKE 'professional:%' AND (NOT ${HAS_VECTOR} OR data->>'model' IS DISTINCT FROM $2) ORDER BY id LIMIT $3`, [physical, model, batch]);
    if (!rows.length) return false;
    const vectors = await embedTexts(rows.map((r) => r.text), undefined, await this.apiKeyFor(owner));
    let done = 0;
    for (const [i, row] of rows.entries()) {
      const vector = vectors[i];
      if (!vector) continue;
      const saved = await this.db.rawQuery<{ source: string }>(`UPDATE records SET data=data||jsonb_build_object('embedding',$3::jsonb,'model',$4::text)${this.db.pgvectorReady && vector.length === VECTOR_DIMENSIONS ? ",embedding=($3::text)::vector" : ""}
        WHERE owner=$1 AND kind='rag-chunks' AND id=$2 AND data->>'generation' IS NOT DISTINCT FROM $5 RETURNING data->>'sourceId' AS source`, [physical, row.id, JSON.stringify(vector), model, row.generation]);
      done += saved.length;
      if (saved[0]) await this.db.rawQuery(`UPDATE records SET data=jsonb_set(data,'{embedded}',(SELECT to_jsonb(count(*)::int) FROM records c WHERE c.owner=$1 AND c.kind='rag-chunks' AND c.data->>'sourceId'=$2 AND jsonb_typeof(c.data->'embedding')='array'))
        WHERE owner=$1 AND kind='rag-sources' AND id=$2`, [physical, saved[0].source]);
    }
    return done > 0;
  }

  private async sourceTransaction<T>(owner:string,sourceId:string,fn:()=>Promise<T>):Promise<T>{
    const scoped=this.db instanceof TenantScopedStore;
    const physical=scoped?await this.db.storageOwnerKey(owner):owner;
    const tenant=scoped?physical.slice(0,physical.indexOf(":")):currentTenantScope()?.tenantId??owner;
    const work=()=>this.db.transaction(async()=>{
      await this.db.nextSequence(tenant,"rag-source:"+createHash("sha256").update(JSON.stringify([physical,sourceId])).digest("hex"));
      return fn();
    });
    return scoped&&!currentTenantScope()?runInTenantScope({tenantId:tenant,actorId:owner},work):work();
  }

  async ingestText(
    owner: string,
    sourceId: string,
    sourceName: string,
    text: string,
    maxChunks = RAG_MAX_CHUNKS_PER_SOURCE,
  ) {
    if (sourceId.startsWith("professional:")) throw new AppError("Fuente reservada al corpus profesional", 403);
    const record = await this.ingestSource(
      owner,
      { sourceId, sourceName, kind: "upload" },
      text,
      maxChunks,
    );
    return { chunks: record.chunks, embedded: record.embedded };
  }

  /**
   * RAG_SELECT_TO_INDEX_V1 (campana 12) - ingesta con procedencia: fuente,
   * conexion y revision quedan registradas junto a los chunks.
   */
  async ingestSource(
    owner: string,
    source: RagSourceInput,
    text: string,
    maxChunks = RAG_MAX_CHUNKS_PER_SOURCE,
  ): Promise<RagSourceRecord> {
    // Un documento admitido pero corto no llega al minimo de chunkText y antes
    // se descartaba en silencio (0 chunks, ningun error): se guarda entero.
    if (!Number.isSafeInteger(maxChunks) || maxChunks < 1) throw Error("RAG_MAX_CHUNKS_INVALID");
    const normalized = text.trim();
    const chunked = chunkText(text);
    const all =
      chunked.length > 0 ? chunked : normalized ? [normalized.slice(0, CHUNK_SIZE)] : [];
    if (all.length === 0) throw new AppError("La fuente no tiene texto indexable", 422);
    const chunks = all.slice(0, maxChunks);
    const attempt=randomUUID();
    await this.sourceTransaction(owner,source.sourceId,async()=>{
      await this.db.put(owner,"rag-ingest-fences",{id:source.sourceId,attempt});
    });
    const apiKey = await this.apiKeyFor(owner);
    const vectors = await embedTexts(chunks, undefined, apiKey);
    return this.sourceTransaction(owner,source.sourceId,async () => {
    const fence=await this.db.get<{id:string;attempt:string}>(owner,"rag-ingest-fences",source.sourceId);
    if(fence?.attempt!==attempt)throw Error("RAG_INGEST_SUPERSEDED");
    let embedded = 0;
    const now = new Date().toISOString();
    for (let i = 0; i < chunks.length; i += 1) {
      const vec = vectors[i];
      if (vec) embedded += 1;
      const chunk: RagChunk = {
        id: `${source.sourceId}-${i}`,
        sourceId: source.sourceId,
        sourceName: source.sourceName,
        chunkIndex: i,
        generation: attempt,
        text: chunks[i],
        embedding: vec,
        ...(vec ? { model: embeddingId() } : {}),
        createdAt: now,
      };
      await this.db.put(owner, "rag-chunks", chunk);
    }
    // RAG_VECTOR_NATIVO_V1 - la columna es la que tiene índice. Se escribe a la vez que el trozo y nunca queda la de una versión anterior.
    if (this.db.pgvectorReady) await this.db.rawQuery(`UPDATE records SET embedding=${NATIVE_VECTOR} WHERE owner=$1 AND kind='rag-chunks' AND data->>'sourceId'=$2`, [await this.physical(owner), source.sourceId, embeddingId()]);
    // RAG_REINDEX_REPLACES_V1 - la revision nueva sustituye a la anterior: los
    // chunks sobrantes de una version mas larga no se quedan citandose.
    await this.pruneChunks(owner, source.sourceId, chunks.length);
    const previous = await this.db.get<RagSourceRecord>(owner, "rag-sources", source.sourceId);
    const record: RagSourceRecord = {
      id: source.sourceId,
      sourceId: source.sourceId,
      sourceName: source.sourceName,
      kind: source.kind,
      ...(source.connectionId ? { connectionId: source.connectionId } : {}),
      ...(source.revision ? { revision: source.revision } : {}),
      status: await memoriaCerrada(this.db, owner, source.sourceId) ? "closed" : "indexed",
      chunks: chunks.length,
      embedded,
      attempts: (previous?.attempts ?? 0) + 1,
      indexedAt: now,
      generation: attempt,
      contentDigest: createHash("sha256").update(normalized).digest("hex"),
      updatedAt: now,
    };
    await this.db.put(owner, "rag-sources", record);
    return record;
    });
  }

  /** Quita los chunks de la revision anterior que la nueva ya no tiene. */
  private async pruneChunks(owner: string, sourceId: string, keep: number) {
    const storageOwner = this.db instanceof TenantScopedStore ? await this.db.storageOwnerKey(owner) : owner;
    await this.db.rawQuery("DELETE FROM records WHERE owner=$1 AND kind=\'rag-chunks\' AND data->>\'sourceId\'=$2 AND (data->>\'chunkIndex\')::integer >= $3", [storageOwner,sourceId,keep]);
  }

  /**
   * RAG_INDEX_FAILURE_V1 (campana 12) - el intento fallido queda observable
   * (estado, error y numero de intentos) y la fuente deja de citarse: no se
   * sirve la revision vieja como si fuera la actual.
   */
  async recordSourceFailure(
    owner: string,
    source: RagSourceInput,
    error: string,
  ): Promise<RagSourceRecord> {
    return this.sourceTransaction(owner,source.sourceId,async () => {
    await this.db.remove(owner,"rag-ingest-fences",source.sourceId);
    const previous = await this.db.get<RagSourceRecord>(owner, "rag-sources", source.sourceId);
    const now = new Date().toISOString();
    const record: RagSourceRecord = {
      id: source.sourceId,
      sourceId: source.sourceId,
      sourceName: source.sourceName || previous?.sourceName || source.sourceId,
      kind: source.kind,
      ...(source.connectionId || previous?.connectionId
        ? { connectionId: source.connectionId ?? previous?.connectionId }
        : {}),
      ...(source.revision || previous?.revision
        ? { revision: source.revision ?? previous?.revision }
        : {}),
      status: "failed",
      chunks: previous?.chunks ?? 0,
      embedded: previous?.embedded ?? 0,
      attempts: (previous?.attempts ?? 0) + 1,
      ...(previous?.indexedAt ? { indexedAt: previous.indexedAt } : {}),
      ...(previous?.generation ? {generation:previous.generation} : {}),
      updatedAt: now,
      error: error.slice(0, 500),
    };
    await this.db.put(owner, "rag-sources", record);
    return record;
    });
  }

  /** Registro de una fuente indexada, si existe. */
  async source(owner: string, sourceId: string) {
    return this.db.get<RagSourceRecord>(owner, "rag-sources", sourceId);
  }

  /** PREPARED_KNOWLEDGE_V1 - un fragmento solo si pertenece a la version vigente de su fuente. */
  async chunk(owner: string, source: RagSourceRecord, index: number): Promise<RagHit | null> {
    const row = await this.db.get<RagChunk>(owner, "rag-chunks", `${source.id}-${index}`);
    const cite = row && row.sourceId === source.id && row.chunkIndex === index ? this.citeable(row, new Map([[source.id, source]])) : null;
    return row && cite?.verified ? { ...row, score: 0, ...cite } : null;
  }

  /** PERMISOS_AGENTES_V1 - tras cambiar los permisos, cierra o vuelve a abrir cada fuente. Lo cerrado deja de citarse en el acto. */
  async revisaCierres(owner: string): Promise<void> {
    for (const s of await this.sources(owner)) {
      if (s.status === "failed" || /^(?:professional|drive):/.test(s.id)) continue;
      const status = await memoriaCerrada(this.db, owner, s.id) ? "closed" : "indexed";
      if (status !== s.status) await this.db.compareAndSwap(owner, "rag-sources", s.id, { status: s.status }, { status, updatedAt: new Date().toISOString() });
    }
  }

  /** Fuentes indexadas, la mas reciente primero. */
  async sources(owner: string) {
    const all = await this.db.list<RagSourceRecord>(owner, "rag-sources", { limit: 20000 });
    return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async removeSource(owner: string, sourceId: string) {
    await this.sourceTransaction(owner,sourceId,async () => {
      await this.db.remove(owner,"rag-ingest-fences",sourceId);
      await this.pruneChunks(owner, sourceId, 0);
      await this.db.remove(owner, "rag-sources", sourceId);
    });
  }

  /**
   * RAG_VERIFIED_CITATION_V1 (campana 12) - solo se citan fuentes registradas y
   * vigentes. Un chunk de Drive sin registro, con la ultima ingesta fallida o
   * revocado no se devuelve. Los chunks heredados de subidas, que nunca
   * escribieron registro, se siguen citando (compatibilidad).
   */
  private citeable(chunk: RagChunk, registry: Map<string, RagSourceRecord>): { verified: false; revision?: undefined } | { verified: true; revision?: string } | null {
    const record = registry.get(chunk.sourceId);
    if (!record)
      return (chunk.sourceId.startsWith("drive:") || chunk.sourceId.startsWith("professional:")) ? null : { verified: false as const };
    return record.status === "indexed" && record.indexedAt === chunk.createdAt && record.generation === chunk.generation && chunk.chunkIndex >= 0 && chunk.chunkIndex < record.chunks
      ? { verified: true as const, ...(record.revision ? { revision: record.revision } : {}) }
      : null;
  }

  private async rank(
    owner: string,
    query: string,
    limit: number,
    options: { sourceId?: string; sourceIds?: readonly string[]; professionalPins?: readonly string[] },
  ): Promise<{ hits: RagHit[]; degraded: boolean }> {
    if (!Number.isSafeInteger(limit) || limit < 1) throw Error("RAG_SEARCH_LIMIT_INVALID");
    if(options.sourceIds && (options.sourceIds.length>100 || options.sourceIds.some(id=>!id||id.length>200)))throw Error("RAG_SOURCE_FILTER_INVALID");
    if(options.sourceIds?.length===0)return {hits:[],degraded:false};
    // Reserved professional sources are never visible to ordinary search,
    // even when an explicit sourceId/sourceIds filter is supplied.
    const allowsSource=(id:string)=>!id.startsWith("professional:") || Boolean(options.professionalPins?.includes(id));
    const apiKey = await this.apiKeyFor(owner);
    const queryVec = await embed(query, apiKey);
    const degraded = !queryVec;
    // Lookup each candidate source directly; a registry cap must not turn
    // missing/failed registered documents into legacy hits.
    const registry = new Map<string,RagSourceRecord>();
    const checked = new Set<string>();
    const citation = async (chunk:RagChunk) => {
      if(!allowsSource(chunk.sourceId)) return null;
      if(!checked.has(chunk.sourceId)){
        const source=await this.source(owner,chunk.sourceId);
        if(source)registry.set(chunk.sourceId,source);
        checked.add(chunk.sourceId);
      }
      return this.citeable(chunk,registry);
    };
    const revalidate = async (hits:RagHit[]) => {
      const current:RagHit[]=[];
      for(const hit of hits){
        if(!allowsSource(hit.sourceId))continue;
        const source=await this.source(owner,hit.sourceId);
        const live=await this.db.get<RagChunk>(owner,"rag-chunks",hit.id);
        if(!live||live.sourceId!==hit.sourceId||live.createdAt!==hit.createdAt||live.generation!==hit.generation||live.text!==hit.text)continue;
        const cite=this.citeable(live,new Map(source?[[source.id,source]]:[]));
        const revision = cite?.verified ? cite.revision : undefined;
        if (cite && cite.verified === hit.verified && revision === hit.revision) current.push(hit);
      }
      return current;
    };
    // BUSCADOR_V1 - palabras Unicode sin tildes: antes \W partía "información" en dos.
    const queryWords = [...new Set(terms(query))].filter((w) => w.length > 2 || /\d/.test(w));
    if (!queryVec && !queryWords.length) return { hits: [], degraded };
    // Fallback (PGlite o Postgres sin pgvector): coseno + BM25 recorriendo por keyset.
    const top: RagHit[] = [];
    const filter = options.sourceId ? [options.sourceId] : options.sourceIds;
    const rows = await this.candidates(owner, queryVec, queryWords, Math.max(40, limit * 8), { ...(filter ? { sourceIds: filter } : {}), ...(options.professionalPins ? { professionalPins: options.professionalPins } : {}) });
    let cursorUpdatedAt: string | undefined;
    let cursorId: string | undefined;
    type Candidate = { hit: RagHit; cosineScore: number; bm25: number };
    const candidates: Candidate[] = [];
    for (const { chunk, cosineScore } of rows ?? []) {
      const cite = await citation(chunk);
      if (cite) candidates.push({ hit: { ...chunk, embedding: null, score: 0, ...cite }, cosineScore, bm25: 0 });
    }
    while (!rows) {
      const page = await this.db.listPaged<RagChunk>(owner, "rag-chunks", {
        limit: SEARCH_PAGE_SIZE,
        cursorUpdatedAt,
        cursorId,
      });
      if (page.length === 0) break;
      for (const { data: chunk, updatedAt } of page) {
        // R12 ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â si se filtra por sourceId, se descartan los chunks que no son de esa fuente.
        if (!allowsSource(chunk.sourceId)) continue;
        if (options.sourceId && chunk.sourceId !== options.sourceId) continue;
        if (options.sourceIds && !options.sourceIds.includes(chunk.sourceId)) continue;
        const cite = await citation(chunk);
        if (!cite) continue;
        const cosineScore =
          queryVec && Array.isArray(chunk.embedding) && chunk.embedding.length === queryVec.length && (!chunk.model || chunk.model === embeddingId())
            ? cosine(queryVec, chunk.embedding)
            : 0;
        const bm25 = queryWords.length ? bm25Score(queryWords, chunk.text) : 0;
        if (cosineScore <= 0 && bm25 <= 0) continue;
        candidates.push({ hit: { ...chunk, score: 0, ...cite }, cosineScore, bm25 });
      }
      const last = page[page.length - 1];
      cursorUpdatedAt = last.updatedAt;
      cursorId = last.data.id;
      if (page.length < SEARCH_PAGE_SIZE) break;
    }
    // FIX_12_1_IDF_REAL_V1 - aplicar IDF sobre el corpus de candidatos.
    const corpus = candidates.map((c) => c.hit.text);
    const idf = computeIdf(queryWords, corpus);
    let maxBm25WithIdf = 0;
    for (const c of candidates) {
      c.bm25 = bm25WithIdf(queryWords, c.hit.text, idf);
      if (c.bm25 > maxBm25WithIdf) maxBm25WithIdf = c.bm25;
    }
    // RAG_SIN_REPETIR_V1 - el mismo párrafo en dos documentos gasta un sitio, no dos.
    const said = new Map<string, RagHit>();
    for (const c of candidates) {
      const hit = { ...c.hit, score: hybridScore(c.cosineScore, maxBm25WithIdf > 0 ? c.bm25 / maxBm25WithIdf : 0) }, key = searchWords(hit.text).join(" "), same = said.get(key);
      if (!same || hit.score > same.score) said.set(key, hit);
    }
    for (const hit of said.values()) keepTop(top, hit, limit);
    const current=await revalidate(top);
    return { hits: current, degraded: degraded||current.length!==top.length };
  }

  /** Compatibilidad: los llamadores que solo quieren los hits. */
  async search(
    owner: string,
    query: string,
    limit = 5,
    options: { sourceId?: string } = {},
  ): Promise<RagHit[]> {
    return (await this.rank(owner, query, limit, options)).hits;
  }

  /**
   * RAG_SEARCH_REPORT_V1 (campana 12) - distingue "sin coincidencias" de
   * "busqueda degradada" (no se pudo calcular el vector y solo hubo palabras
   * clave). Antes ambos casos llegaban como la misma lista vacia.
   */
  async searchReport(owner: string, query: string, limit = 5, options: {sourceIds?:readonly string[]} = {}) {
    const { hits, degraded } = await this.rank(owner, query, limit, options);
    return { hits, degraded, status: hits.length > 0 ? ("ok" as const) : ("no_match" as const) };
  }
  /** RAG_HIBRIDA_V1 - qué trozos se parecen por significado a la pregunta. Solo una pista para ordenar: quien los sirve comprueba el permiso. */
  async meaning(owner: string, query: string, limit: number, timeoutMs: number): Promise<{ sourceId: string; text: string; score: number }[]> {
    if (!this.db.pgvectorReady) return [];
    const vector = await embed(query, await this.apiKeyFor(owner), timeoutMs);
    const rows = vector ? await this.candidates(owner, vector, [], limit, {}) : null;
    return (rows ?? []).filter((r) => r.cosineScore >= MEANING_FLOOR).map((r) => ({ sourceId: r.chunk.sourceId, text: r.chunk.text, score: r.cosineScore }));
  }
  /** Internal retrieval seam; caller must resolve and revalidate authorized
   * publication pins. Never expose this method as a generic HTTP search. */
  async searchProfessionalReport(owner:string,query:string,limit:number,sourceIds:readonly string[]) {
    if(sourceIds.some(id=>!id.startsWith("professional:"))) throw Error("RAG_PROFESSIONAL_SOURCE_NAMESPACE");
    const {hits,degraded}=await this.rank(owner,query,limit,{sourceIds,professionalPins:sourceIds});
    return {hits,degraded,status:hits.length?("ok" as const):("no_match" as const)};
  }
  async stats(owner: string) {
    // R4d ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â tope 20000; contador aproximado. Si se supera, el conteo no es exacto
    // pero el endpoint no bloquea. Se puede paginar cuando haga falta.
    const all = await this.db.list<RagChunk>(owner, "rag-chunks", { limit: 20000 });
    const sources = new Set(all.map((c) => c.sourceId));
    return { chunks: all.length, sources: sources.size };
  }
}


// FIX_RAG_DEAD_CODE_V1 - eliminados computeIdf, bm25WithIdf, computeAvgLen,
// contentHash y shouldIngest. Estaban exportados pero nadie los importaba:
// search usa un bm25Score interno sin IDF. Si se quieren usar, hay que
// reescribir search para consumirlos. Mientras tanto, fuera para no confundir.