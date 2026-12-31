// Paquete C8 nativo de Agntia Damask: 4 capacidades de lectura y 2 de escritura
// de versiones sobre el gestor de archivos privado Damask. El host resuelve el
// vinculo por tenant (espacio de trabajo + usuario + credencial). El modelo
// nunca aporta espacio, usuario ni credencial.
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityExecutionResult, CapabilityPackage, CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";
import type { CapabilityRegistry } from "./registry.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";
import type { CapabilityPackagePin } from "./package-loader.ts";
import { installCapabilityPackages } from "./package-tools.ts";

export const DAMASK_PACKAGE = { packageName: "agntia-damask", version: "1.1.0", origin: "agntia-damask" } as const;
export const DAMASK_PACKAGE_NAME = DAMASK_PACKAGE.packageName;
export type DamaskFetch = (url: URL, init: RequestInit) => Promise<Response>;

/** Vinculo confiable del host para un tenant. `role` es el maximo autorizado
 * por configuracion: "viewer" solo lee; "editor" ademas escribe versiones. */
export interface DamaskBinding {
  workspaceId: string;
  serviceUserId: string;
  token: string;
  role: "viewer" | "editor";
}

export interface DamaskScanPort {
  /** Lee con modelo el texto de una imagen o un PDF. El host elige el perfil y la clave del tenant. */
  read(tenantId: string, bytes: Uint8Array, mimeType: string, signal: AbortSignal): Promise<{ text: string; model: string }>;
}

export interface DamaskHostPorts {
  baseUrl: string;
  bindings: Readonly<Record<string, DamaskBinding>>;
  fetchImpl?: DamaskFetch;
  /** Opcional: lectura de escaneos. Sin el, damask.asset.text falla cerrado sin red. */
  scan?: DamaskScanPort;
}

const MAX_INPUT_BYTES = 96 * 1024;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_UPLOAD_INPUT_BYTES = 12 * 1024 * 1024;
const MAX_THUMB_BYTES = 2 * 1024 * 1024;
const MAX_SCAN_BYTES = 15 * 1024 * 1024;
const MAX_SCAN_TEXT = 200_000;
const SCAN_MIME = /^(?:application\/pdf|image\/(?:png|jpeg|webp))$/;
const MAX_CONFIG_BYTES = 64 * 1024;
const READ_TIMEOUT_MS = 20_000;
const WRITE_TIMEOUT_MS = 60_000;
const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const MIME = /^[a-z0-9][a-z0-9.+-]{0,60}\/[a-z0-9][a-z0-9.+-]{0,80}$/i;
const BASE64 = /^[A-Za-z0-9+/]*={0,2}$/;

const nonempty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);
function fail(code: string): never { throw Error(code); }

/** Direcciones IPv4 privadas (RFC 1918), escritas como IP: un nombre podría apuntar fuera. */
export const redPrivada = (host: string): boolean => { const n = /^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(host), a = Number(n?.[1]), b = Number(n?.[2]); return Boolean(n) && (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)); };

function parseOrigin(baseUrl: string): URL {
  if (typeof baseUrl !== "string" || baseUrl.length > 500) fail("DAMASK_HOST_CONFIG_INVALID");
  let url: URL;
  try { url = new URL(baseUrl); } catch { return fail("DAMASK_HOST_CONFIG_INVALID"); }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash)
    fail("DAMASK_HOST_CONFIG_INVALID");
  // Sin cifrar, solo dentro de la propia máquina o de su red privada: nunca por internet.
  if (url.protocol === "http:" && !LOOPBACK.has(url.hostname) && !redPrivada(url.hostname)) fail("DAMASK_HOST_CONFIG_INVALID");
  return url;
}

function parseBindings(raw: unknown): ReadonlyMap<string, Readonly<DamaskBinding>> {
  if (!isObject(raw) || Object.getPrototypeOf(raw) !== Object.prototype) fail("DAMASK_HOST_CONFIG_INVALID");
  const entries = Object.entries(raw);
  if (!entries.length || entries.length > 500) fail("DAMASK_HOST_CONFIG_INVALID");
  const bindings = new Map<string, Readonly<DamaskBinding>>();
  for (const [tenantId, value] of entries) {
    if (!nonempty(tenantId) || tenantId.length > 200 || tenantId.includes("*") || tenantId.trim() !== tenantId)
      fail("DAMASK_HOST_CONFIG_INVALID");
    if (!isObject(value)) fail("DAMASK_HOST_CONFIG_INVALID");
    if (Object.keys(value).some(key => !["workspaceId", "serviceUserId", "token", "role"].includes(key)))
      fail("DAMASK_HOST_CONFIG_INVALID");
    const { workspaceId, serviceUserId, token, role } = value;
    if (typeof workspaceId !== "string" || !ID.test(workspaceId) ||
        typeof serviceUserId !== "string" || !ID.test(serviceUserId) ||
        typeof token !== "string" || token.length < 16 || token.length > 4096 ||
        (role !== "viewer" && role !== "editor"))
      fail("DAMASK_HOST_CONFIG_INVALID");
    bindings.set(tenantId, Object.freeze({ workspaceId, serviceUserId, token, role }));
  }
  return bindings;
}

/** Lee la configuracion confiable de entorno. Vacia significa "no configurado". */
export function resolveDamaskHostPortsFromEnv(env: Record<string, string | undefined> = process.env): DamaskHostPorts | undefined {
  const baseUrl = env.DAMASK_URL;
  const raw = env.DAMASK_CAPABILITY_BINDINGS_JSON;
  if (!nonempty(baseUrl) && !nonempty(raw)) return undefined;
  if (!nonempty(baseUrl) || !nonempty(raw) || raw.length > MAX_CONFIG_BYTES) fail("DAMASK_HOST_CONFIG_INVALID");
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return fail("DAMASK_HOST_CONFIG_INVALID"); }
  parseOrigin(baseUrl);
  parseBindings(parsed);
  return { baseUrl, bindings: parsed as Record<string, DamaskBinding> };
}

interface CapabilityDefinition {
  id: string;
  description: string;
  actionType: "Read" | "Write";
  risk: "low" | "medium";
  /** Solo escritura: exige vinculo con role "editor". */
  editor?: true;
  idempotency: "idempotent" | "at-most-once" | "at-least-once";
  inputs: Record<string, unknown>;
  outputs: Record<string, unknown>;
}

const CAPABILITIES: readonly CapabilityDefinition[] = [
  {
    id: "damask.asset.list", actionType: "Read", risk: "low", idempotency: "idempotent",
    description: "Lista los archivos (activos) del espacio de trabajo Damask vinculado al tenant.",
    inputs: { type: "object", additionalProperties: false, properties: {
      limit: { type: "integer", minimum: 1, maximum: 50 }, cursor: { type: "string", maxLength: 500 },
      q: { type: "string", maxLength: 200 }, projectId: { type: "string", maxLength: 100 },
      folderId: { type: "string", maxLength: 100 }, mime: { type: "string", maxLength: 100 },
      tags: { type: "array", maxItems: 20, items: { type: "string", maxLength: 100 } }, sort: { type: "string", maxLength: 40 },
    } },
    outputs: { type: "object", properties: { workspace_id: { type: "string" }, assets: { type: "array" }, next_cursor: { type: ["string", "null"] } } },
  },
  {
    id: "damask.asset.get", actionType: "Read", risk: "low", idempotency: "idempotent",
    description: "Lee la ficha de un archivo de Damask por su id.",
    inputs: { type: "object", required: ["assetId"], additionalProperties: false, properties: { assetId: { type: "string" } } },
    outputs: { type: "object", properties: { asset: { type: "object" } } },
  },
  {
    id: "damask.version.list", actionType: "Read", risk: "low", idempotency: "idempotent",
    description: "Lista las versiones guardadas de un archivo de Damask, de la mas nueva a la mas antigua.",
    inputs: { type: "object", required: ["assetId"], additionalProperties: false, properties: { assetId: { type: "string" } } },
    outputs: { type: "object", properties: { asset_id: { type: "string" }, versions: { type: "array" } } },
  },
  {
    id: "damask.thumbnail.get", actionType: "Read", risk: "low", idempotency: "idempotent",
    description: "Devuelve la miniatura JPEG de un archivo de Damask (o de una version concreta) en base64.",
    inputs: { type: "object", required: ["assetId"], additionalProperties: false, properties: {
      assetId: { type: "string" }, versionId: { type: "string" },
    } },
    outputs: { type: "object", properties: { asset_id: { type: "string" }, version_id: { type: ["string", "null"] }, content_type: { type: "string" }, size: { type: "integer" }, base64: { type: "string" } } },
  },
  {
    id: "damask.version.upload", actionType: "Write", risk: "medium", editor: true, idempotency: "at-most-once",
    description: "Guarda una version nueva de un archivo de Damask y la deja como actual; la anterior se conserva.",
    inputs: { type: "object", required: ["assetId", "filename", "content_base64"], additionalProperties: false, properties: {
      assetId: { type: "string" }, filename: { type: "string", maxLength: 255 },
      mimeType: { type: "string", maxLength: 140 }, content_base64: { type: "string", maxLength: MAX_UPLOAD_INPUT_BYTES },
      comment: { type: "string", maxLength: 500 },
    } },
    outputs: { type: "object", properties: { asset: { type: "object" }, version: { type: "object" } } },
  },
  {
    id: "damask.version.restore", actionType: "Write", risk: "medium", editor: true, idempotency: "at-least-once",
    description: "Restaura una version anterior de un archivo de Damask como version actual. No borra nada.",
    inputs: { type: "object", required: ["assetId", "versionId"], additionalProperties: false, properties: {
      assetId: { type: "string" }, versionId: { type: "string" },
    } },
    outputs: { type: "object", properties: { asset: { type: "object" }, version: { type: "object" } } },
  },
  {
    id: "damask.version.file", actionType: "Read", risk: "low", idempotency: "idempotent",
    description: "Descarga los bytes de una version concreta de un archivo de Damask en base64 (hasta 8 MB).",
    inputs: { type: "object", required: ["assetId", "versionId"], additionalProperties: false, properties: { assetId: { type: "string" }, versionId: { type: "string" } } },
    outputs: { type: "object", properties: { asset_id: { type: "string" }, version_id: { type: "string" }, content_type: { type: "string" }, size: { type: "integer" }, base64: { type: "string" } } },
  },
  {
    id: "damask.asset.create", actionType: "Write", risk: "medium", editor: true, idempotency: "at-most-once",
    description: "Da de alta un archivo nuevo en el espacio de trabajo Damask vinculado, con su primera version.",
    inputs: { type: "object", required: ["filename", "content_base64"], additionalProperties: false, properties: {
      filename: { type: "string", maxLength: 255 }, mimeType: { type: "string", maxLength: 140 },
      content_base64: { type: "string", maxLength: MAX_UPLOAD_INPUT_BYTES }, comment: { type: "string", maxLength: 500 },
    } },
    outputs: { type: "object", properties: { asset: { type: "object" }, version: { type: "object" } } },
  },
  {
    id: "damask.asset.text", actionType: "Read", risk: "medium", idempotency: "idempotent",
    description: "Lee el texto de un archivo de Damask; tambien sirve para PDF escaneados e imagenes.",
    inputs: { type: "object", required: ["assetId"], additionalProperties: false, properties: { assetId: { type: "string" } } },
    outputs: { type: "object", properties: { asset_id: { type: "string" }, mime_type: { type: "string" }, model: { type: "string" }, text: { type: "string" } } },
  },
];

const contracts = CAPABILITIES.map(def => capabilityContractSchema.parse({
  id: def.id, version: DAMASK_PACKAGE.version, name: def.id, description: def.description, kind: "tool",
  inputs: def.inputs, outputs: def.outputs, preconditions: def.editor ? ["damask_binding_editor"] : [],
  sideEffects: [{ kind: def.editor ? "write" : "read", target: "damask", reversible: true }],
  permissions: [], risk: def.risk, cost: {}, idempotency: def.idempotency, retryable: false,
  compensatable: false, requiresApproval: false, tags: ["damask", def.editor ? "write" : "read"],
  actionType: def.actionType, family: "DOCUMENTS",
}));

/** También la usa el puente de Drive (`espacio/damask-cliente.ts`): una sola comprobación de dirección y vínculo. */
export function normalizePorts(ports: DamaskHostPorts): {
  origin: URL; bindings: ReadonlyMap<string, Readonly<DamaskBinding>>; fetchImpl: DamaskFetch;
} {
  if (!ports || typeof ports !== "object") fail("DAMASK_HOST_CONFIG_INVALID");
  const origin = parseOrigin(ports.baseUrl);
  const bindings = parseBindings(ports.bindings);
  const fetchImpl: DamaskFetch = ports.fetchImpl ?? ((url, init) => fetch(url, init));
  return { origin, bindings, fetchImpl };
}

type Raw = Record<string, unknown>;

function idOf(value: unknown): string {
  if (typeof value !== "string" || !ID.test(value)) fail("DAMASK_INVALID_INPUT");
  return value;
}

function textOf(value: unknown, max: number, optional = true): string | undefined {
  if (value === undefined && optional) return undefined;
  if (typeof value !== "string" || !value.trim() || value.length > max) fail("DAMASK_INVALID_INPUT");
  return value;
}

type Prepared =
  | { kind: "list"; query: Array<[string, string]> }
  | { kind: "asset"; assetId: string; versionId?: string }
  | { kind: "versionFile"; assetId: string; versionId: string }
  | { kind: "upload"; assetId: string; filename: string; mimeType?: string; comment?: string; bytes: Buffer }
  | { kind: "create"; filename: string; mimeType?: string; comment?: string; bytes: Buffer }
  | { kind: "restore"; assetId: string; versionId: string };

function safeFilename(value: unknown): string {
  const filename = textOf(value, 255, false)!;
  if (/[\\/\u0000-\u001f\u007f]/.test(filename)) fail("DAMASK_INVALID_INPUT");
  return filename;
}

function decodeUploadBytes(encoded: unknown): Buffer {
  if (typeof encoded !== "string" || !encoded.length || encoded.length > MAX_UPLOAD_INPUT_BYTES || !BASE64.test(encoded))
    fail("DAMASK_INVALID_INPUT");
  const bytes = Buffer.from(encoded, "base64");
  if (bytes.length > MAX_UPLOAD_BYTES) fail("DAMASK_INPUT_TOO_LARGE");
  if (!bytes.length || bytes.toString("base64") !== encoded) fail("DAMASK_INVALID_INPUT");
  return bytes;
}

/** Valida toda la entrada antes de cualquier llamada de red. */
function prepareInput(id: string, raw: Raw): Prepared {
  if (id === "damask.asset.list") {
    const query: Array<[string, string]> = [];
    if (raw.limit !== undefined) {
      if (!Number.isSafeInteger(raw.limit) || (raw.limit as number) < 1 || (raw.limit as number) > 50)
        fail("DAMASK_INVALID_INPUT");
      query.push(["limit", String(raw.limit)]);
    }
    if (raw.cursor !== undefined) query.push(["cursor", textOf(raw.cursor, 500, false)!]);
    if (raw.q !== undefined) query.push(["q", textOf(raw.q, 200, false)!]);
    if (raw.projectId !== undefined) query.push(["project_id", idOf(raw.projectId)]);
    if (raw.folderId !== undefined) query.push(["folder_id", idOf(raw.folderId)]);
    if (raw.mime !== undefined) query.push(["mime", textOf(raw.mime, 100, false)!]);
    if (raw.sort !== undefined) query.push(["sort", textOf(raw.sort, 40, false)!]);
    if (raw.tags !== undefined) {
      if (!Array.isArray(raw.tags) || raw.tags.length > 20) fail("DAMASK_INVALID_INPUT");
      for (const tag of raw.tags) textOf(tag, 100, false);
      query.push(["tags", (raw.tags as string[]).join(",")]);
    }
    const qs = new URLSearchParams();
    for (const [key, value] of query) qs.append(key, value);
    return { kind: "list", query: [...qs.entries()] };
  }
  if (id === "damask.asset.get" || id === "damask.version.list" || id === "damask.asset.text")
    return { kind: "asset", assetId: idOf(raw.assetId) };
  if (id === "damask.thumbnail.get")
    return { kind: "asset", assetId: idOf(raw.assetId), ...(raw.versionId === undefined ? {} : { versionId: idOf(raw.versionId) }) };
  if (id === "damask.version.file")
    return { kind: "versionFile", assetId: idOf(raw.assetId), versionId: idOf(raw.versionId) };
  if (id === "damask.version.restore")
    return { kind: "restore", assetId: idOf(raw.assetId), versionId: idOf(raw.versionId) };
  if (id === "damask.version.upload") {
    const assetId = idOf(raw.assetId), filename = safeFilename(raw.filename);
    const mimeType = textOf(raw.mimeType, 140);
    if (mimeType !== undefined && !MIME.test(mimeType)) fail("DAMASK_INVALID_INPUT");
    const comment = textOf(raw.comment, 500);
    return { kind: "upload", assetId, filename, ...(mimeType === undefined ? {} : { mimeType }), ...(comment === undefined ? {} : { comment }), bytes: decodeUploadBytes(raw.content_base64) };
  }
  if (id === "damask.asset.create") {
    const filename = safeFilename(raw.filename);
    const mimeType = textOf(raw.mimeType, 140);
    if (mimeType !== undefined && !MIME.test(mimeType)) fail("DAMASK_INVALID_INPUT");
    const comment = textOf(raw.comment, 500);
    return { kind: "create", filename, ...(mimeType === undefined ? {} : { mimeType }), ...(comment === undefined ? {} : { comment }), bytes: decodeUploadBytes(raw.content_base64) };
  }
  return fail("DAMASK_CAPABILITY_UNKNOWN");
}

function safeAsset(raw: Raw, workspaceId: string) {
  if (raw.workspace_id !== undefined && raw.workspace_id !== workspaceId) fail("DAMASK_RESPONSE_SCOPE_DENIED");
  if (typeof raw.id !== "string" || !ID.test(raw.id) || typeof raw.original_filename !== "string") fail("DAMASK_RESPONSE_INVALID");
  const width = typeof raw.width === "number" ? raw.width : null, height = typeof raw.height === "number" ? raw.height : null;
  const tags = Array.isArray(raw.tags) ? raw.tags.filter((t): t is string => typeof t === "string").slice(0, 100) : [];
  return {
    id: raw.id, workspace_id: workspaceId,
    ...(typeof raw.project_id === "string" ? { project_id: raw.project_id } : {}),
    ...(typeof raw.folder_id === "string" ? { folder_id: raw.folder_id } : {}),
    original_filename: raw.original_filename,
    mime_type: typeof raw.mime_type === "string" ? raw.mime_type : "application/octet-stream",
    size: typeof raw.size === "number" && Number.isFinite(raw.size) ? raw.size : 0,
    width, height, tags,
    version_count: typeof raw.version_count === "number" ? raw.version_count : 0,
    variant_count: typeof raw.variant_count === "number" ? raw.variant_count : 0,
    created_at: typeof raw.created_at === "string" ? raw.created_at : "",
    updated_at: typeof raw.updated_at === "string" ? raw.updated_at : "",
  };
}

function safeVersion(raw: unknown) {
  if (!isObject(raw)) fail("DAMASK_RESPONSE_INVALID");
  if (typeof raw.id !== "string" || !ID.test(raw.id) || typeof raw.version_num !== "number") fail("DAMASK_RESPONSE_INVALID");
  return {
    id: raw.id, version_num: raw.version_num,
    mime_type: typeof raw.mime_type === "string" ? raw.mime_type : "application/octet-stream",
    size: typeof raw.size === "number" ? raw.size : 0,
    ...(typeof raw.comment === "string" ? { comment: raw.comment } : {}),
    ...(isObject(raw.created_by) && typeof raw.created_by.id === "string"
      ? { created_by: { id: raw.created_by.id, ...(typeof raw.created_by.name === "string" ? { name: raw.created_by.name } : {}) } } : {}),
    created_at: typeof raw.created_at === "string" ? raw.created_at : "",
    is_current: raw.is_current === true,
    variant_count: typeof raw.variant_count === "number" ? raw.variant_count : 0,
    thumbnail_available: typeof raw.thumbnail_url === "string" && raw.thumbnail_url.length > 0,
  };
}

/** Composicion pura; no instala, no concede permisos y no hace llamadas de red. */
export function createDamaskCapabilityPackage(ports: DamaskHostPorts): CapabilityPackage {
  const { origin, bindings, fetchImpl } = normalizePorts(ports);
  const manifest = {
    packageName: DAMASK_PACKAGE.packageName, version: DAMASK_PACKAGE.version,
    contractVersion: 1 as const, origin: DAMASK_PACKAGE.origin, capabilities: structuredClone(contracts),
  };
  const executors = Object.fromEntries(CAPABILITIES.map(def => [def.id, async (rawInput: unknown, ctx: CapabilityExecutionContext): Promise<CapabilityExecutionResult> => {
    if (!isObject(rawInput) || Object.getPrototypeOf(rawInput) !== Object.prototype) fail("DAMASK_INVALID_INPUT");
    for (const key of Reflect.ownKeys(rawInput))
      if (typeof key !== "string" || FORBIDDEN_KEYS.has(key)) fail("DAMASK_INVALID_INPUT");
    let body: string;
    try { body = JSON.stringify(rawInput); } catch { return fail("DAMASK_INVALID_INPUT"); }
    if (Buffer.byteLength(body, "utf8") > (def.id === "damask.version.upload" || def.id === "damask.asset.create" ? MAX_UPLOAD_INPUT_BYTES : MAX_INPUT_BYTES))
      fail("DAMASK_INPUT_TOO_LARGE");
    if (!ctx || !nonempty(ctx.tenantId) || !nonempty(ctx.actorId) ||
        !nonempty(ctx.idempotencyKey) || !(ctx.signal instanceof AbortSignal))
      fail("DAMASK_INVALID_CONTEXT");
    ctx.signal.throwIfAborted();
    const binding = bindings.get(ctx.tenantId);
    if (!binding) fail("DAMASK_WORKSPACE_BINDING_REQUIRED");
    const bound = binding!;
    if (def.editor && bound.role !== "editor") fail("DAMASK_WRITE_ROLE_REQUIRED");
    const plan = prepareInput(def.id, rawInput);
    const timeoutMs = def.editor ? WRITE_TIMEOUT_MS : READ_TIMEOUT_MS;
    const call = async (path: string, init: RequestInit): Promise<Response> => {
      const signal = AbortSignal.any([ctx.signal, AbortSignal.timeout(timeoutMs)]);
      signal.throwIfAborted();
      const response = await fetchImpl(new URL(path, origin), {
        ...init, redirect: "error", signal,
        headers: { Authorization: "Bearer " + bound.token, Accept: "application/json", ...(init.headers ?? {}) },
      });
      signal.throwIfAborted();
      if (!response.ok) fail("DAMASK_HTTP_" + response.status);
      return response;
    };
    const json = async (path: string, init: RequestInit): Promise<unknown> => {
      const response = await call(path, init);
      try { return await response.json(); } catch { return fail("DAMASK_RESPONSE_INVALID"); }
    };
    // La credencial debe ser del usuario y del espacio de trabajo fijados por el host.
    const me = await json("/api/v1/workspace/me", { method: "GET" });
    if (!isObject(me) || !isObject(me.workspace) || me.workspace.id !== bound.workspaceId ||
        !isObject(me.user) || me.user.id !== bound.serviceUserId ||
        !["owner", "editor", "viewer"].includes(String(me.role)))
      fail("DAMASK_CREDENTIAL_SCOPE_DENIED");
    const readAsset = async (assetId: string) => {
      const asset = await json("/api/v1/assets/" + encodeURIComponent(assetId), { method: "GET" });
      if (!isObject(asset)) fail("DAMASK_RESPONSE_INVALID");
      return safeAsset(asset, bound.workspaceId);
    };

    if (plan.kind === "list") {
      const query = new URLSearchParams(plan.query).toString();
      const list = await json("/api/v1/assets" + (query ? "?" + query : ""), { method: "GET" });
      if (!isObject(list) || !Array.isArray(list.assets)) fail("DAMASK_RESPONSE_INVALID");
      const assets = list.assets.map(item => isObject(item) ? safeAsset(item, bound.workspaceId) : fail("DAMASK_RESPONSE_INVALID"));
      const next = typeof list.next_cursor === "string" && list.next_cursor ? list.next_cursor : null;
      return { output: { workspace_id: bound.workspaceId, assets, next_cursor: next } };
    }

    if (plan.kind === "asset") {
      const asset = await readAsset(plan.assetId);
      if (def.id === "damask.asset.get") return { output: { asset } };
      if (def.id === "damask.version.list") {
        const versions = await json("/api/v1/assets/" + encodeURIComponent(plan.assetId) + "/versions", { method: "GET" });
        if (!Array.isArray(versions)) fail("DAMASK_RESPONSE_INVALID");
        return { output: { asset_id: asset.id, versions: versions.map(safeVersion) } };
      }
      if (def.id === "damask.asset.text") {
        const scan = ports.scan;
        if (!scan) fail("DAMASK_SCAN_READER_REQUIRED");
        const mime = String(asset.mime_type);
        if (!SCAN_MIME.test(mime)) fail("DAMASK_UNSUPPORTED_SCAN");
        const response = await call("/api/v1/assets/" + encodeURIComponent(asset.id) + "/file", { method: "GET", headers: { Accept: "application/pdf,image/*" } });
        const bytes = Buffer.from(await response.arrayBuffer());
        if (!bytes.length || bytes.length > MAX_SCAN_BYTES) fail("DAMASK_INPUT_TOO_LARGE");
        let read: { text: string; model: string };
        try { read = await scan!.read(ctx.tenantId, bytes, mime, ctx.signal); }
        catch { return fail("DAMASK_SCAN_READ_FAILED"); }
        if (!read || typeof read.text !== "string" || typeof read.model !== "string") fail("DAMASK_RESPONSE_INVALID");
        return { output: { asset_id: asset.id, mime_type: mime, model: read.model, text: read.text.slice(0, MAX_SCAN_TEXT) } };
      }
      const suffix = plan.versionId ? "/versions/" + encodeURIComponent(plan.versionId) + "/thumb" : "/thumb";
      const response = await call("/api/v1/assets/" + encodeURIComponent(plan.assetId) + suffix, { method: "GET", headers: { Accept: "image/jpeg" } });
      const contentType = (response.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
      if (!contentType.startsWith("image/")) fail("DAMASK_RESPONSE_INVALID");
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!bytes.length || bytes.length > MAX_THUMB_BYTES) fail("DAMASK_RESPONSE_INVALID");
      return { output: {
        asset_id: asset.id, version_id: plan.versionId ?? null, content_type: contentType,
        size: bytes.length, base64: bytes.toString("base64"),
      } };
    }

    if (plan.kind === "versionFile") {
      const asset = await readAsset(plan.assetId);
      const response = await call("/api/v1/assets/" + encodeURIComponent(asset.id) + "/versions/" + encodeURIComponent(plan.versionId) + "/file", { method: "GET", headers: { Accept: "*/*" } });
      const contentType = (response.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase() || "application/octet-stream";
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!bytes.length || bytes.length > MAX_UPLOAD_BYTES) fail("DAMASK_RESPONSE_INVALID");
      return { output: { asset_id: asset.id, version_id: plan.versionId, content_type: contentType, size: bytes.length, base64: bytes.toString("base64") } };
    }

    if (plan.kind === "create") {
      const form = new FormData();
      form.append("file", new Blob([new Uint8Array(plan.bytes)], { type: plan.mimeType ?? "application/octet-stream" }), plan.filename);
      if (plan.comment !== undefined) form.append("comment", plan.comment);
      const reply = await json("/api/v1/assets", { method: "POST", body: form });
      if (!isObject(reply)) fail("DAMASK_RESPONSE_INVALID");
      const asset = safeAsset(isObject(reply.asset) ? reply.asset : reply, bound.workspaceId);
      const version = isObject(reply.version) ? safeVersion(reply.version) : null;
      return { output: { asset, ...(version ? { version } : {}) }, outcome: "confirmed", externalRef: asset.id };
    }

    if (plan.kind === "upload") {
      const form = new FormData();
      form.append("file", new Blob([new Uint8Array(plan.bytes)], { type: plan.mimeType ?? "application/octet-stream" }), plan.filename);
      if (plan.comment !== undefined) form.append("comment", plan.comment);
      const reply = await json("/api/v1/assets/" + encodeURIComponent(plan.assetId) + "/versions", { method: "POST", body: form });
      if (!isObject(reply) || !isObject(reply.asset) || !isObject(reply.version)) fail("DAMASK_RESPONSE_INVALID");
      const asset = safeAsset(reply.asset, bound.workspaceId);
      const version = safeVersion(reply.version);
      return { output: { asset, version }, outcome: "confirmed", externalRef: version.id };
    }

    const reply = await json("/api/v1/assets/" + encodeURIComponent(plan.assetId) + "/versions/" + encodeURIComponent(plan.versionId) + "/restore", { method: "POST" });
    if (!isObject(reply) || !isObject(reply.asset) || !isObject(reply.version)) fail("DAMASK_RESPONSE_INVALID");
    const asset = safeAsset(reply.asset, bound.workspaceId);
    const version = safeVersion(reply.version);
    return { output: { asset, version }, outcome: "confirmed", externalRef: version.id };
  }]));
  return { manifest, executors };
}

/** Instalador nativo: solo acepta su propia identidad de pin y configuracion confiable. */
export async function installDamaskCapabilityPackage(
  target: { registry: CapabilityRegistry; executors: Map<string, ToolExecutor> },
  pin: CapabilityPackagePin,
  explicitPorts?: DamaskHostPorts,
): Promise<string[]> {
  if (pin.packageName !== DAMASK_PACKAGE.packageName || pin.version !== DAMASK_PACKAGE.version ||
      pin.origin !== DAMASK_PACKAGE.origin) fail("DAMASK_PIN_IDENTITY_MISMATCH");
  if (pin.artifactDigest !== undefined) fail("DAMASK_NATIVE_ARTIFACT_UNSUPPORTED");
  const ports = explicitPorts ?? resolveDamaskHostPortsFromEnv();
  if (!ports) fail("DAMASK_TRUSTED_HOST_PORTS_REQUIRED");
  const pkg = createDamaskCapabilityPackage(ports!);
  return installCapabilityPackages(target, [pin], [pkg]);
}
