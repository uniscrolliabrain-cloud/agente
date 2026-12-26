// COMPOSIO_READ_V1 - integracion minima de lectura de Composio (GitHub primero).
// Descubre con GET /api/v3.1/tools, selecciona solo la allowlist fija de
// lecturas GitHub y ejecuta con POST /api/v3.1/tools/execute/{slug}. Registra
// contratos y executors en el registro y mapa existentes, con el mismo
// packageExecutorTool y el mismo CapabilityRunner. Sin credenciales no registra
// nada y nunca simula una ejecucion.
import { createHash } from "node:crypto";
import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityExecutor, CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import { packageExecutorTool } from "./package-tools.ts";
import type { CapabilityRegistry } from "./registry.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";

const page = z.number().int().min(1).max(1000).describe("Pagina de resultados.");
const perPage = z.number().int().min(1).max(100).describe("Elementos por pagina (maximo 100).");

/** Fixed server-side allowlist: only read-only GitHub tools. */
export const COMPOSIO_GITHUB_READ_TOOLS = {
  GITHUB_LIST_REPOSITORIES_FOR_THE_AUTHENTICATED_USER: {
    description: "Lista los repositorios de GitHub del usuario autenticado en la conexion. Solo lectura.",
    schema: z.strictObject({
      page: page.optional(),
      per_page: perPage.optional(),
      sort: z.enum(["created", "updated", "pushed", "full_name"]).optional(),
      direction: z.enum(["asc", "desc"]).optional(),
      type: z.enum(["all", "owner", "public", "private", "member"]).optional(),
      since: z.string().max(80).optional().describe("Fecha ISO 8601 minima de actualizacion."),
      before: z.string().max(80).optional().describe("Fecha ISO 8601 maxima de actualizacion."),
    }),
  },
  GITHUB_GET_A_REPOSITORY: {
    description: "Obtiene los detalles de un repositorio de GitHub accesible. Solo lectura.",
    schema: z.strictObject({
      owner: z.string().trim().min(1).max(100).describe("Propietario del repositorio."),
      repo: z.string().trim().min(1).max(100).describe("Nombre del repositorio sin .git."),
    }),
  },
  GITHUB_GET_REPOSITORY_CONTENT: {
    description: "Lee un archivo o lista un directorio de un repositorio de GitHub. Solo lectura.",
    schema: z.strictObject({
      owner: z.string().trim().min(1).max(100).describe("Propietario del repositorio."),
      repo: z.string().trim().min(1).max(100).describe("Nombre del repositorio sin .git."),
      path: z.string().max(4096).describe("Ruta del archivo o directorio; cadena vacia para la raiz."),
      ref: z.string().max(200).optional().describe("Rama, etiqueta o commit opcional."),
    }),
  },
} as const;

export type ComposioGithubReadSlug = keyof typeof COMPOSIO_GITHUB_READ_TOOLS;
const ALLOWED = new Set<string>(Object.keys(COMPOSIO_GITHUB_READ_TOOLS));

export interface ComposioToolInfo {
  slug: string;
  name?: string;
  description?: string;
  input_parameters?: unknown;
  is_deprecated?: boolean;
  toolkit?: { slug?: string };
}

export interface ComposioReadClient {
  apiKey: string;
  baseUrl: string;
}

export type ComposioFetch = typeof fetch;

function baseUrlOf(client: ComposioReadClient): string {
  const url = client.baseUrl.replace(/\/+$/, "");
  if (!/^https?:\/\/[^/]+/i.test(url)) throw Error("COMPOSIO_BASE_URL_INVALID");
  return url;
}

function isDiscoveredReadTool(item: unknown): item is ComposioToolInfo {
  if (!item || typeof item !== "object") return false;
  const candidate = item as ComposioToolInfo;
  return typeof candidate.slug === "string" && ALLOWED.has(candidate.slug) && candidate.is_deprecated !== true &&
    (!candidate.toolkit || candidate.toolkit.slug === undefined || candidate.toolkit.slug === "github");
}

/** Discover available tools from Composio and keep only allowlisted GitHub reads. */
export async function discoverComposioReadTools(client: ComposioReadClient, fetchImpl: ComposioFetch = fetch): Promise<ComposioToolInfo[]> {
  const url = new URL("/api/v3.1/tools", baseUrlOf(client));
  url.searchParams.set("tool_slugs", [...ALLOWED].join(","));
  url.searchParams.set("toolkit_versions", "latest");
  const response = await fetchImpl(url, {
    method: "GET", headers: { "x-api-key": client.apiKey, accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("COMPOSIO_DISCOVERY_FAILED");
  let body: unknown;
  try { body = await response.json(); } catch { throw Error("COMPOSIO_DISCOVERY_FAILED"); }
  const items = body && typeof body === "object" && Array.isArray((body as { items?: unknown }).items) ? (body as { items: unknown[] }).items : null;
  if (!items) throw Error("COMPOSIO_DISCOVERY_FAILED");
  const seen = new Set<string>();
  return items.filter(isDiscoveredReadTool).filter(item => {
    if (seen.has(item.slug)) return false;
    seen.add(item.slug);
    return true;
  });
}

export function composioUserId(tenantId: string, actorId: string): string {
  return "agntia-" + createHash("sha256").update(`${tenantId}\u0000${actorId}`).digest("hex").slice(0, 32);
}

/** Execute one allowlisted read tool for the server-bound tenant/actor identity. */
export async function executeComposioRead(
  client: ComposioReadClient,
  input: { slug: ComposioGithubReadSlug; arguments: Record<string, unknown>; userId: string;
    connectedAccountId?: string; signal: AbortSignal; fetchImpl?: ComposioFetch },
): Promise<unknown> {
  if (!ALLOWED.has(input.slug)) throw Error("COMPOSIO_TOOL_NOT_ALLOWED");
  if (!input.userId.trim()) throw Error("COMPOSIO_USER_REQUIRED");
  input.signal.throwIfAborted();
  const fetchImpl = input.fetchImpl ?? fetch;
  const response = await fetchImpl(`${baseUrlOf(client)}/api/v3.1/tools/execute/${encodeURIComponent(input.slug)}`, {
    method: "POST",
    headers: { "x-api-key": client.apiKey, accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      user_id: input.userId, arguments: input.arguments, version: "latest",
      ...(input.connectedAccountId ? { connected_account_id: input.connectedAccountId } : {}),
    }),
    signal: input.signal,
  });
  if (!response.ok) throw Error(`COMPOSIO_HTTP_${response.status}`);
  let body: unknown;
  try { body = await response.json(); } catch { throw Error("COMPOSIO_RESPONSE_INVALID"); }
  if (!body || typeof body !== "object") throw Error("COMPOSIO_RESPONSE_INVALID");
  const result = body as { successful?: unknown; error?: unknown; data?: unknown };
  if (result.successful !== true || (result.error !== null && result.error !== undefined)) throw Error("COMPOSIO_TOOL_FAILED");
  if (result.data === undefined) throw Error("COMPOSIO_RESPONSE_INVALID");
  return result.data;
}

function buildPackage(client: ComposioReadClient, slugs: ComposioGithubReadSlug[], options: { connectedAccountId?: string; fetchImpl?: ComposioFetch }): CapabilityPackage {
  const executors: Record<string, CapabilityExecutor> = {};
  const capabilities = slugs.map(slug => {
    const definition = COMPOSIO_GITHUB_READ_TOOLS[slug];
    const contract = capabilityContractSchema.parse({
      id: slug, version: "1.0.0", name: slug, description: definition.description, kind: "tool",
      inputs: { schema: z.toJSONSchema(definition.schema) },
      risk: "low", sideEffects: [{ kind: "read", target: "github", reversible: true }],
      idempotency: "idempotent", retryable: false, requiresApproval: false, tags: ["connector", "composio", "github"],
    });
    executors[slug] = async (raw, ctx) => {
      const parsed = definition.schema.safeParse(raw);
      if (!parsed.success) throw Error("COMPOSIO_INPUT_INVALID");
      ctx.signal.throwIfAborted();
      const data = await executeComposioRead(client, {
        slug, arguments: parsed.data as Record<string, unknown>,
        userId: composioUserId(ctx.tenantId, ctx.actorId), signal: ctx.signal,
        ...(options.connectedAccountId ? { connectedAccountId: options.connectedAccountId } : {}),
        ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
      });
      let serialized: string;
      try { serialized = JSON.stringify({ data }); } catch { throw Error("COMPOSIO_RESPONSE_INVALID"); }
      if (serialized === undefined || Buffer.byteLength(serialized, "utf8") > 256 * 1024) throw Error("COMPOSIO_RESULT_TOO_LARGE");
      return { outcome: "confirmed", output: JSON.parse(serialized).data };
    };
    return contract;
  });
  return {
    manifest: { packageName: "@agntia/composio-read", version: "1.0.0", contractVersion: 1, origin: "connector:composio", capabilities },
    executors,
  };
}

/**
 * Env-driven trusted composition. Without COMPOSIO_API_KEY nothing is registered.
 * Discovery failure leaves the tools absent (fail-closed) and never fakes success.
 */
export async function installComposioReadTools(
  target: { registry: CapabilityRegistry; executors: Map<string, ToolExecutor> },
  options: { env?: NodeJS.ProcessEnv; fetchImpl?: ComposioFetch; log?: (message: string) => void } = {},
): Promise<string[]> {
  const env = options.env ?? process.env;
  const apiKey = env.COMPOSIO_API_KEY?.trim();
  if (!apiKey) return [];
  if (env.COMPOSIO_CONNECTED_ACCOUNT_ID !== undefined && !env.COMPOSIO_CONNECTED_ACCOUNT_ID.trim()) return [];
  const client: ComposioReadClient = { apiKey, baseUrl: env.COMPOSIO_BASE_URL?.trim() || "https://backend.composio.dev" };
  baseUrlOf(client);
  const fetchImpl = options.fetchImpl ?? fetch;
  let discovered: ComposioToolInfo[];
  try {
    discovered = await discoverComposioReadTools(client, fetchImpl);
  } catch {
    options.log?.("[composio] catalogo de lectura no disponible; no se registran herramientas");
    return [];
  }
  const slugs = discovered.map(item => item.slug).filter((slug): slug is ComposioGithubReadSlug => ALLOWED.has(slug));
  if (!slugs.length) {
    options.log?.("[composio] sin herramientas de lectura GitHub en el catalogo remoto");
    return [];
  }
  const connectedAccountId = env.COMPOSIO_CONNECTED_ACCOUNT_ID?.trim() || undefined;
  const pkg = buildPackage(client, slugs, { ...(connectedAccountId ? { connectedAccountId } : {}), ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}) });
  const contracts = pkg.manifest.capabilities;
  for (const contract of contracts) {
    if (target.executors.has(contract.id)) throw Error("COMPOSIO_EXECUTOR_COLLISION");
  }
  target.registry.registerNewBatch(contracts);
  const registered: string[] = [];
  for (const contract of contracts) {
    const executor = pkg.executors[contract.id];
    if (!executor) throw Error("COMPOSIO_EXECUTOR_INVALID");
    target.executors.set(contract.id, packageExecutorTool(executor, contract));
    registered.push(contract.id);
  }
  return registered.sort();
}
