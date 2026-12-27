// Paquete C8 nativo de Agntia Gestoria: 167 capacidades de lectura y calculo.
// El host resuelve el vinculo por tenant (empresa + credencial viewer de una
// sola empresa). El modelo nunca aporta empresa, tenant ni credencial.
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";
import type { CapabilityRegistry } from "./registry.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";
import type { CapabilityPackagePin } from "./package-loader.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import { GESTORIA_CAPABILITIES, GESTORIA_CATALOG_DIGEST, GESTORIA_PACKAGE } from "./gestoria-catalog.generated.ts";

export const GESTORIA_PACKAGE_NAME = GESTORIA_PACKAGE.packageName;
export type GestoriaFetch = (url: URL, init: RequestInit) => Promise<Response>;

export interface GestoriaBinding {
  companyId: string;
  serviceActorId: string;
  token: string;
}

/** Configuracion confiable del host; nunca llega desde una peticion ni del modelo. */
export interface GestoriaHostPorts {
  baseUrl: string;
  bindings: Readonly<Record<string, GestoriaBinding>>;
  fetchImpl?: GestoriaFetch;
}

const MAX_INPUT_BYTES = 96 * 1024;
const MAX_CONFIG_BYTES = 64 * 1024;
const COMPANY_ID = /^[a-f0-9]{32}$/;
const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const nonempty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);
function fail(code: string): never { throw Error(code); }

function parseOrigin(baseUrl: string): URL {
  if (typeof baseUrl !== "string" || baseUrl.length > 500) fail("GESTORIA_HOST_CONFIG_INVALID");
  let url: URL;
  try { url = new URL(baseUrl); } catch { return fail("GESTORIA_HOST_CONFIG_INVALID"); }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash)
    fail("GESTORIA_HOST_CONFIG_INVALID");
  if (url.protocol === "http:" && !LOOPBACK.has(url.hostname)) fail("GESTORIA_HOST_CONFIG_INVALID");
  return url;
}

function parseBindings(raw: unknown): ReadonlyMap<string, Readonly<GestoriaBinding>> {
  if (!isObject(raw) || Object.getPrototypeOf(raw) !== Object.prototype) fail("GESTORIA_HOST_CONFIG_INVALID");
  const entries = Object.entries(raw);
  if (!entries.length || entries.length > 500) fail("GESTORIA_HOST_CONFIG_INVALID");
  const bindings = new Map<string, Readonly<GestoriaBinding>>();
  for (const [tenantId, value] of entries) {
    if (!nonempty(tenantId) || tenantId.length > 200 || tenantId.includes("*") || tenantId.trim() !== tenantId)
      fail("GESTORIA_HOST_CONFIG_INVALID");
    if (!isObject(value)) fail("GESTORIA_HOST_CONFIG_INVALID");
    if (Object.keys(value).some(key => !["companyId", "serviceActorId", "token"].includes(key)))
      fail("GESTORIA_HOST_CONFIG_INVALID");
    const { companyId, serviceActorId, token } = value;
    if (typeof companyId !== "string" || !COMPANY_ID.test(companyId) ||
        !nonempty(serviceActorId) || serviceActorId.length > 200 ||
        typeof token !== "string" || token.length < 16 || token.length > 4096)
      fail("GESTORIA_HOST_CONFIG_INVALID");
    bindings.set(tenantId, Object.freeze({ companyId, serviceActorId, token }));
  }
  return bindings;
}

/** Lee la configuracion confiable de entorno. Vacia significa "no configurado". */
export function resolveGestoriaHostPortsFromEnv(env: Record<string, string | undefined> = process.env): GestoriaHostPorts | undefined {
  const baseUrl = env.GESTORIA_URL;
  const raw = env.GESTORIA_CAPABILITY_BINDINGS_JSON;
  if (!nonempty(baseUrl) && !nonempty(raw)) return undefined;
  if (!nonempty(baseUrl) || !nonempty(raw) || raw.length > MAX_CONFIG_BYTES) fail("GESTORIA_HOST_CONFIG_INVALID");
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return fail("GESTORIA_HOST_CONFIG_INVALID"); }
  parseOrigin(baseUrl);
  parseBindings(parsed);
  return { baseUrl, bindings: parsed as Record<string, GestoriaBinding> };
}

function normalizePorts(ports: GestoriaHostPorts): {
  origin: URL; bindings: ReadonlyMap<string, Readonly<GestoriaBinding>>; fetchImpl: GestoriaFetch;
} {
  if (!ports || typeof ports !== "object") fail("GESTORIA_HOST_CONFIG_INVALID");
  const origin = parseOrigin(ports.baseUrl);
  const bindings = parseBindings(ports.bindings);
  const fetchImpl: GestoriaFetch = ports.fetchImpl ?? ((url, init) => fetch(url, init));
  return { origin, bindings, fetchImpl };
}

/** Composicion pura; no instala, no concede permisos y no hace llamadas de red. */
export function createGestoriaCapabilityPackage(ports: GestoriaHostPorts): CapabilityPackage {
  const { origin, bindings, fetchImpl } = normalizePorts(ports);
  const capabilities = GESTORIA_CAPABILITIES.map(contract => capabilityContractSchema.parse(contract));
  const manifest = {
    packageName: GESTORIA_PACKAGE.packageName, version: GESTORIA_PACKAGE.version,
    contractVersion: 1 as const, origin: GESTORIA_PACKAGE.origin, capabilities,
  };
  const executors = Object.fromEntries(capabilities.map(contract => [contract.id, async (rawInput: unknown, ctx: CapabilityExecutionContext) => {
    if (!isObject(rawInput) || Object.getPrototypeOf(rawInput) !== Object.prototype) fail("GESTORIA_INVALID_INPUT");
    for (const key of Reflect.ownKeys(rawInput))
      if (typeof key !== "string" || FORBIDDEN_KEYS.has(key)) fail("GESTORIA_INVALID_INPUT");
    let body: string;
    try { body = JSON.stringify(rawInput); } catch { return fail("GESTORIA_INVALID_INPUT"); }
    if (Buffer.byteLength(body, "utf8") > MAX_INPUT_BYTES) fail("GESTORIA_INPUT_TOO_LARGE");
    if (!ctx || !nonempty(ctx.tenantId) || !nonempty(ctx.actorId) ||
        !nonempty(ctx.idempotencyKey) || !(ctx.signal instanceof AbortSignal))
      fail("GESTORIA_INVALID_CONTEXT");
    ctx.signal.throwIfAborted();
    const binding = bindings.get(ctx.tenantId);
    if (!binding) fail("GESTORIA_COMPANY_BINDING_REQUIRED");
    const bound = binding!;
    const signal = AbortSignal.any([ctx.signal, AbortSignal.timeout(30000)]);
    const call = async (path: string, init: RequestInit): Promise<unknown> => {
      signal.throwIfAborted();
      const response = await fetchImpl(new URL(path, origin), {
        ...init, redirect: "error", signal,
        headers: { Authorization: "Bearer " + bound.token, Accept: "application/json", ...(init.headers ?? {}) },
      });
      if (!response.ok) fail("GESTORIA_HTTP_" + response.status);
      return response.json();
    };
    const status = await call("/api/status", { method: "GET" });
    const actor = isObject(status) && isObject(status.actor) ? status.actor : undefined;
    if (!actor || actor.id !== bound.serviceActorId || actor.role !== "viewer" ||
        !Array.isArray(actor.companies) || actor.companies.length !== 1 ||
        actor.companies[0] !== bound.companyId) fail("GESTORIA_CREDENTIAL_SCOPE_DENIED");
    const output = await call(
      "/api/companies/" + bound.companyId + "/capabilities/" + contract.id + "/run",
      { method: "POST", headers: { "Content-Type": "application/json" }, body },
    );
    if (!isObject(output) || output.company_id !== bound.companyId ||
        output.capability_id !== contract.id || output.status !== "ok" || !isObject(output.result))
      fail("GESTORIA_RESPONSE_SCOPE_DENIED");
    const flags = output.flags;
    if (!isObject(flags) || flags.official_filing !== false || flags.invoice_issuance !== false ||
        flags.journal_posting !== false || flags.firmado !== false ||
        flags.external_side_effects !== false || flags.persisted !== false)
      fail("GESTORIA_EFFECT_DENIED");
    signal.throwIfAborted();
    return { output };
  }]));
  return { manifest, executors };
}

/** Instalador nativo: solo acepta su propia identidad de pin y configuracion confiable. */
export async function installGestoriaCapabilityPackage(
  target: { registry: CapabilityRegistry; executors: Map<string, ToolExecutor> },
  pin: CapabilityPackagePin,
  explicitPorts?: GestoriaHostPorts,
): Promise<string[]> {
  if (pin.packageName !== GESTORIA_PACKAGE.packageName || pin.version !== GESTORIA_PACKAGE.version ||
      pin.origin !== GESTORIA_PACKAGE.origin) fail("GESTORIA_PIN_IDENTITY_MISMATCH");
  if (pin.artifactDigest !== undefined) fail("GESTORIA_NATIVE_ARTIFACT_UNSUPPORTED");
  const ports = explicitPorts ?? resolveGestoriaHostPortsFromEnv();
  if (!ports) fail("GESTORIA_TRUSTED_HOST_PORTS_REQUIRED");
  const pkg = createGestoriaCapabilityPackage(ports!);
  return installCapabilityPackages(target, [pin], [pkg]);
}

export { GESTORIA_CATALOG_DIGEST };
