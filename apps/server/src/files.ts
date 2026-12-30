import { createHash, randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { mkdir, readFile, open, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import type { Artifact } from "../../../packages/domain/src/index.ts";
import { fillPdf, inspectPdf } from "../../../packages/integrations/src/pdf.ts";
import type { Auth } from "./auth.ts";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { currentTenantScope, runInTenantScope } from "./tenant-scope.ts";
import { readableText } from "./file-text.ts";
import { backgroundFailure } from "./log.ts";
import { RagService } from "./engine/rag.ts";

const MAX_BYTES = 10 * 1024 * 1024;
// MEDIATECA_V1 - vídeo y audio (reels, grabaciones) admiten más tamaño. Solo la ruta
// de la mediateca acepta cuerpos de ese tamaño; las demás siguen limitadas a 12 MB.
export const MEDIA_MAX_BYTES = (Number(process.env.AGNTIA_MEDIA_MAX_MB ?? "200") || 200) * 1024 * 1024;

type FileImportIntent = {
  id: string; tenantId: string; owner: string; artifact: Artifact; sha256: string;
};
const hashBytes = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
function fileSegment(value: string): string {
  if (!value || value === "." || value === ".." || /[\\/\u0000-\u0020\u007f:]/.test(value))
    throw new AppError("Invalid file storage segment", 422);
  return value;
}
const isMissing = (error: unknown) => error instanceof Error && "code" in error && error.code === "ENOENT";
async function durableFile(path: string, bytes: Uint8Array): Promise<void> {
  const handle = await open(path, "wx", 0o600);
  try { await handle.writeFile(bytes); await handle.sync(); }
  finally { await handle.close(); }
}
async function syncDirectory(path: string): Promise<void> {
  const handle = await open(path, "r");
  try { await handle.sync(); } finally { await handle.close(); }
}


/**
 * Extension → MIME. Conservative allowlist: solo tipos que un usuario humano
 * sube a un workspace. Nada de ejecutables, scripts, HTML con JS, ni binarios
 * opacos. Cada MIME aquí también tiene su extensión de almacenamiento.
 */
const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  heic: "image/heic",
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
  ogg: "audio/ogg",
  svg: "image/svg+xml",
  txt: "text/plain",
  // Source files are stored as inert text, never served as executable scripts.
  ts: "text/plain",
  tsx: "text/plain",
  js: "text/plain",
  jsx: "text/plain",
  mjs: "text/plain",
  cjs: "text/plain",
  py: "text/plain",
  css: "text/plain",
  html: "text/plain",
  sql: "text/plain",
  toml: "text/plain",
  rs: "text/plain",
  go: "text/plain",
  md: "text/markdown",
  csv: "text/csv",
  json: "application/json",
  yml: "text/yaml",
  yaml: "text/yaml",
  xml: "application/xml",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odt: "application/vnd.oasis.opendocument.text",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  zip: "application/zip",
};

function extensionOf(name: string): string {
  const idx = name.lastIndexOf(".");
  if (idx < 0) return "";
  return name.slice(idx + 1).toLowerCase();
}

function mimeFromName(name: string): string | null {
  return MIME_BY_EXT[extensionOf(name)] ?? null;
}

export function categoryFromMime(mime: string): "pdf" | "image" | "video" | "audio" | "text" | "office" | "archive" | "other" {
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("text/")) return "text";
  if (
    mime.startsWith("application/vnd.openxmlformats") ||
    mime === "application/msword" ||
    mime === "application/vnd.ms-excel" ||
    mime === "application/vnd.ms-powerpoint" ||
    mime.startsWith("application/vnd.oasis.opendocument")
  )
    return "office";
  if (mime === "application/zip") return "archive";
  return "other";
}

/** Formatos de los que se puede leer texto. */
export const isDocument = (mime: string) => ["pdf", "office", "text"].includes(categoryFromMime(mime));

export class Files {
  constructor(
    // FILES_TENANT_STORE_V1 — acepta Store o TenantScopedStore.
    // Ver: docs/audits/07-aislamiento-multi-tenant/miniaudit.md.
    private readonly db: Store | import("./db-tenant.ts").TenantScopedStore,
    private readonly config: Config,
    private readonly auth: Auth,
  ) {}

  private async storageTenant(owner: string, requested: string): Promise<string> {
    const scope = currentTenantScope();
    // "default" is the historical caller sentinel; never override a real scope.
    if (scope && requested !== "default" && requested !== scope.tenantId)
      throw new AppError("File tenant mismatch", 403);
    if (this.db instanceof TenantScopedStore) {
      const key = await this.db.storageOwnerKey(owner);
      const tenant = key.slice(0, key.indexOf(":"));
      if ((scope && tenant !== scope.tenantId) || (requested !== "default" && tenant !== requested))
        throw new AppError("File tenant mismatch", 403);
      return fileSegment(tenant);
    }
    return fileSegment(scope?.tenantId ?? requested);
  }

  private directory(tenantId: string): string {
    return join(this.config.dataDir, "tenants", fileSegment(tenantId), "files");
  }

  /** Publish metadata only after the final file is durable. The intent remains
   * on uncertain commit or filesystem failure; no automatic deletion of bytes.
   * Recovery is explicitly scoped and idempotent, not a global orphan sweep.
   */
  async reconcileImport(owner: string, id: string, tenantId = "default"): Promise<Artifact | null> {
    fileSegment(id);
    const tenant = await this.storageTenant(owner, tenantId);
    if (!currentTenantScope() && this.db instanceof TenantScopedStore)
      return runInTenantScope({tenantId: tenant, actorId: owner}, () => this.reconcileImport(owner, id, tenant));
    if (this.db.inTransaction) throw new AppError("File recovery requires independent commit", 409);
    const intent = await this.db.get<FileImportIntent>(owner, "file-import-intents", id);
    if (!intent) return this.db.get<Artifact>(owner, "files", id);
    if (intent.id !== id || intent.owner !== owner || intent.tenantId !== tenant ||
        intent.artifact.id !== id || !/^[a-f0-9]{64}$/.test(intent.sha256) ||
        (intent.artifact.contentSha256 !== undefined && intent.artifact.contentSha256 !== intent.sha256))
      throw new AppError("File import intent mismatch", 409);
    const directory = this.directory(tenant);
    const finalPath = join(directory, id + ".bin");
    const tmpPath = join(directory, "." + id + ".tmp");
    let bytes: Buffer;
    try { bytes = await readFile(finalPath); }
    catch (error) {
      if (!isMissing(error)) throw error;
      try { bytes = await readFile(tmpPath); }
      catch (missing) { if (isMissing(missing)) return null; throw missing; }
      if (hashBytes(bytes) !== intent.sha256 || bytes.length !== intent.artifact.size)
        throw new AppError("File import bytes mismatch", 409);
      // A concurrent recovery can have moved the same verified temporary file.
      try { await rename(tmpPath, finalPath); }
      catch (error) { if (!isMissing(error)) throw error; }
      bytes = await readFile(finalPath);
    }
    if (bytes.length !== intent.artifact.size || hashBytes(bytes) !== intent.sha256)
      throw new AppError("File import bytes mismatch", 409);
    await syncDirectory(directory);
    return this.db.transaction(async () => {
      const existing = await this.db.get<Artifact>(owner, "files", id);
      if (existing && !isDeepStrictEqual(existing, intent.artifact))
        throw new AppError("File import metadata conflict", 409);
      if (!existing) await this.db.put(owner, "files", intent.artifact);
      await this.db.remove(owner, "file-import-intents", id);
      return existing ?? intent.artifact;
    });
  }

  async import(
    owner: string,
    name: string,
    bytes: Uint8Array,
    source: string,
    // FILES_TENANT_STRICT_V2 - tenantId obligatorio, ANTES de parentId para
    // respetar "required parameter cannot follow an optional parameter".
    tenantId: string,
    parentId?: string,
  ): Promise<Artifact> {
    if (!currentTenantScope() && this.db instanceof TenantScopedStore) {
      const tenant = await this.storageTenant(owner, tenantId);
      return runInTenantScope({tenantId: tenant, actorId: owner}, () => this.import(owner, name, bytes, source, tenant, parentId));
    }
    if (bytes.length === 0) throw new AppError("Empty file", 422);
    const isMedia = /^(video|audio)\//.test(mimeFromName(name.split(/[\\/]/).at(-1) ?? "") ?? "");
    if (bytes.length > (isMedia ? MEDIA_MAX_BYTES : MAX_BYTES))
      throw new AppError(isMedia ? `Los vídeos y audios deben ocupar ${Math.round(MEDIA_MAX_BYTES / 1048576)} MB o menos` : "Files must be 10 MB or smaller", 413);
    // PARENT_OWNED — si hay parentId, debe existir y ser del mismo owner.
    if (parentId !== undefined) await this.get(owner, parentId);

    const safeName = Array.from(name.split(/[\\/]/).at(-1) ?? "document")
      .filter((c) => c.charCodeAt(0) >= 32 && c.charCodeAt(0) !== 127)
      .join("")
      .slice(0, 180);

    const mimeType = mimeFromName(safeName);
    if (!mimeType)
      throw new AppError(
        `Unsupported file type${extensionOf(safeName) ? ` (.${extensionOf(safeName)})` : ""}. Allowed: PDF, images, video, audio, text, Office docs, zip.`,
        422,
      );

    const category = categoryFromMime(mimeType);

    let pageCount = 0;
    let fields: Artifact["fields"] = [];
    if (category === "pdf") {
      const metadata = await inspectPdf(bytes);
      if (metadata.pageCount > 500) throw new AppError("PDFs must have 500 pages or fewer", 422);
      pageCount = metadata.pageCount;
      fields = metadata.fields;
    }

    const id = randomUUID();
    const artifact: Artifact = {
      contentSha256: hashBytes(bytes),
      id,
      name: safeName,
      mimeType,
      size: bytes.length,
      pageCount,
      fields,
      url: "",
      createdAt: new Date().toISOString(),
      source,
      parentId,
    };

    const tenantSegment = await this.storageTenant(owner, tenantId);
    const directory = this.directory(tenantSegment);
    // Persist recovery intent before touching disk. An enclosing transaction
    // could roll it back after file publication, so reject nested imports.
    if (this.db.inTransaction) throw new AppError("File import requires independent commit", 409);
    const intent: FileImportIntent = { id, tenantId: tenantSegment, owner, artifact, sha256: hashBytes(bytes) };
    if (!await this.db.insertIfAbsent(owner, "file-import-intents", intent))
      throw new AppError("File import ID collision", 409);
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const tmpPath = join(directory, `.${id}.tmp`);
    await durableFile(tmpPath, bytes);
    const published = await this.reconcileImport(owner, id, tenantSegment);
    if (!published) throw new AppError("File import pending recovery", 503);

    await this.index(owner, artifact, bytes);
    return this.signed(owner, artifact);
  }

  /** ARCHIVOS_LEGIBLES_V1 - registra el texto del documento como fuente con procedencia, o deja
   * constancia de que no se pudo leer. No rompe la subida: el original ya esta guardado. */
  private async index(owner: string, artifact: Artifact, bytes: Uint8Array): Promise<void> {
    if (!isDocument(artifact.mimeType)) return;
    const rag = new RagService(this.db), source = { sourceId: artifact.id, sourceName: artifact.name, kind: "upload" as const };
    try {
      const text = await readableText(artifact.mimeType, bytes);
      if (text) await rag.ingestSource(owner, source, text);
      else await rag.recordSourceFailure(owner, source, "Sin texto legible");
    } catch (error) { backgroundFailure("file indexing", error); }
  }
  /** Documentos guardados antes de que se leyera su formato. Uno por llamada; false si no queda. */
  async indexPending(owner: string, tenantId: string): Promise<boolean> {
    for (const file of await this.db.list<Artifact>(owner, "files", { limit: 5000 })) {
      if (!isDocument(file.mimeType) || await this.db.get(owner, "rag-sources", file.id)) continue;
      await this.index(owner, file, await this.bytes(owner, file.id, tenantId).catch(() => new Uint8Array()));
      return true;
    }
    return false;
  }

  signed(owner: string, file: Artifact): Artifact {
    return { ...file, url: this.auth.sign(owner, `/api/files/${file.id}/content`) };
  }

  async list(owner: string) {
    return (await this.db.list<Artifact>(owner, "files")).map((file) => this.signed(owner, file));
  }

  async get(owner: string, id: string) {
    const file = await this.db.get<Artifact>(owner, "files", id);
    if (!file) throw new AppError("File not found", 404);
    return file;
  }

  /** Reads the stored bytes. Tries .bin first (current format), falls back to .pdf (legacy). */
  async bytes(owner: string, id: string, tenantId: string = "default"): Promise<Buffer<ArrayBuffer>> {
    if (!currentTenantScope() && this.db instanceof TenantScopedStore) {
      const tenant = await this.storageTenant(owner, tenantId);
      return runInTenantScope({tenantId: tenant, actorId: owner}, () => this.bytes(owner, id, tenant));
    }
    await this.get(owner, id);
    // FILES_TENANT_SCOPE_V1 - evita leer del directorio legacy default cuando
    // la petición ya resolvió un tenant autenticado.
    fileSegment(id);
    const tenantSegment = await this.storageTenant(owner, tenantId);
    const directory = this.directory(tenantSegment);
    try {
      return await readFile(join(directory, `${id}.bin`));
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
      return readFile(join(directory, `${id}.pdf`));
    }
  }

  /** Borra los bytes para siempre. Solo si el archivo ya no está en la lista: antes pasa por la papelera. */
  async erase(owner: string, id: string, tenantId: string): Promise<void> {
    fileSegment(id);
    if (await this.db.get(owner, "files", id)) throw new AppError("El archivo sigue en uso", 409);
    const directory = this.directory(await this.storageTenant(owner, tenantId));
    for (const ext of ["bin", "pdf"]) await rm(join(directory, `${id}.${ext}`), { force: true });
  }

  async fill(owner: string, id: string, values: Record<string, string | boolean>) {
    const file = await this.get(owner, id);
    if (file.mimeType !== "application/pdf")
      throw new AppError("Only PDF forms can be filled", 422);
    // FIX_FILL_DEDUPE_V1 - parche contra duplicados por concurrencia. Antes,
    // dos requests simultaneos con el mismo fileId creaban dos artifacts
    // con el mismo parentId. Aqui buscamos uno existente por (parentId, source)
    // antes de crear. Es un parche: la solucion real requiere que import()
    // acepte un id deterministico. Con owners con >500 archivos el parche
    // puede no encontrar el existente; con owners normales, funciona.
    const candidates = await this.db.list<Artifact>(owner, "files", { limit: 500 });
    const source = `Filled from ${file.name}`;
    const existing = candidates.find((f) => f.parentId === id && f.source === source);
    if (existing) return this.signed(owner, existing);
    const bytes = await this.bytes(owner, id);
    const output = await fillPdf(bytes, values);
    return this.import(
      owner,
      `${file.name.replace(/\.pdf$/i, "")} — filled.pdf`,
      output,
      source,
      "default",
      id,
    );
  }
}