// CAPABILITY_REGISTRY_V1 - registro de capacidades del sistema.

import { capabilityContractSchema, type CapabilityContract } from "../../../../../packages/domain/src/capability.ts";

/** One configuration decision for both discovery and dispatch. */
export function capabilityScopeMode(env: Readonly<Record<string,string|undefined>> = process.env): "published" | "tenant" | "legacy" {
  if(env.VIVA_DOMAIN_PUBLICATION_REQUIRED!==undefined&&!["","true","false"].includes(env.VIVA_DOMAIN_PUBLICATION_REQUIRED))throw Error("CAPABILITY_PUBLICATION_FLAG_INVALID");
  if(env.TENANT_CAPABILITY_BUNDLES!==undefined&&!["","required","legacy","optional"].includes(env.TENANT_CAPABILITY_BUNDLES))throw Error("CAPABILITY_BUNDLE_FLAG_INVALID");
  return env.VIVA_DOMAIN_PUBLICATION_REQUIRED === "true" ? "published" :
    env.TENANT_CAPABILITY_BUNDLES === "required" ? "tenant" : "legacy";
}

export function dispatchCapabilityProvider(mode: ReturnType<typeof capabilityScopeMode>, provider: CapabilityProvider): CapabilityProvider | undefined {
  return mode === "legacy" ? undefined : provider;
}

export function capabilityRunnerProfile(mode:ReturnType<typeof capabilityScopeMode>,env:Readonly<Record<string,string|undefined>>=process.env){
  const profile=env.CAPABILITY_RUNNER_PROFILE;
  if(profile!==undefined&&profile!==""&&profile!=="legacy_v1"&&profile!=="governed_v2")throw Error("CAPABILITY_RUNNER_PROFILE_INVALID");
  if(mode!=="legacy"&&profile==="legacy_v1")throw Error("CAPABILITY_GOVERNED_PROFILE_REQUIRED");
  return mode!=="legacy"||profile==="governed_v2"?"governed_v2" as const:"legacy_v1" as const;
}

export interface CapabilityProvider {
  list(tenantId: string): Promise<CapabilityContract[]>;
  get(tenantId: string, id: string): Promise<CapabilityContract | undefined>;
  getFresh?(tenantId: string, id: string): Promise<CapabilityContract | undefined>;
  resolveBundle?(tenantId: string, fresh?: boolean): Promise<{ capabilities: CapabilityContract[]; version: number; publicationDigest?: string }>;
}

export class CapabilityRegistry {
  private readonly capabilities = new Map<string, CapabilityContract>();

  // CAPABILITY_REGISTRY_STRICT_V1 - el contrato se normaliza al registrarse
  // (C03) y un ID ya registrado con otro contrato es una colision (C02): antes
  // Map.set sobrescribia en silencio y la capacidad anterior desaparecia antes
  // de cualquier validacion de bundle. Re-registrar el mismo contrato es inocuo.
  register(capability: CapabilityContract): void {
    const parsed = capabilityContractSchema.parse(capability);
    const existing = this.capabilities.get(parsed.id);
    if (existing) {
      if (stableJson(existing) === stableJson(parsed)) return;
      throw new Error(`CAPABILITY_ID_COLLISION: ${parsed.id}`);
    }
    this.capabilities.set(parsed.id, parsed);
  }

  /** Validate and clone the whole new batch before publishing any contract.
   * Synchronous composition boundary: no observer can see a half batch. */
  registerNewBatch(batch: readonly CapabilityContract[]): void {
    const staged = new Map<string, CapabilityContract>();
    for (const raw of batch) {
      const parsed = capabilityContractSchema.parse(raw);
      if (this.capabilities.has(parsed.id) || staged.has(parsed.id))
        throw Error("PACKAGE_CAPABILITY_COLLISION: " + parsed.id);
      staged.set(parsed.id, structuredClone(parsed));
    }
    for (const [id, contract] of staged) this.capabilities.set(id, contract);
  }

  async get(id: string): Promise<CapabilityContract | undefined> {
    const contract = this.capabilities.get(id);
    // CAPABILITY_REGISTRY_INTEGRITY_V1 (AG3 MT01 PS1): discovery must not mutate authority metadata.
    return contract === undefined ? undefined : structuredClone(contract);
  }

  async list(filter?: { kind?: string; tag?: string; risk?: string }): Promise<CapabilityContract[]> {
    let all = [...this.capabilities.values()];
    if (filter?.kind) all = all.filter((c) => c.kind === filter.kind);
    if (filter?.tag) all = all.filter((c) => c.tags.includes(filter.tag!));
    if (filter?.risk) all = all.filter((c) => c.risk === filter.risk);
    return structuredClone(all);
  }
}
// TENANT_SCOPED_CAPABILITY_REGISTRY_V1 - registry por tenant con cache TTL.
// Ver: docs/audits/09-kernel-cognitivo/09z-fundamentos.md
export interface CapabilityBundleResolver {
  resolve(tenantId: string): Promise<{
    capabilities: CapabilityContract[];
    version: number;
    publicationDigest?: string;
  }>;
}

export class TenantScopedCapabilityRegistry {
  private readonly cache = new Map<string, { at: number; value: CapabilityContract[]; version: number; publicationDigest?: string }>();
  private readonly ttlMs: number;

  constructor(
    private readonly resolver: CapabilityBundleResolver,
    ttlMs = 5 * 60 * 1000,
  ) {
    this.ttlMs = ttlMs;
  }

  async resolveBundle(tenantId: string, fresh = false): Promise<{ capabilities: CapabilityContract[]; version: number; publicationDigest?: string }> {
    const cached = this.cache.get(tenantId);
    if (!fresh && cached && Date.now() - cached.at < this.ttlMs) return { capabilities: structuredClone(cached.value), version: cached.version, ...(cached.publicationDigest ? {publicationDigest:cached.publicationDigest} : {}) };
    const resolved = await this.resolver.resolve(tenantId);
    if (!Number.isSafeInteger(resolved.version) || resolved.version < 1) throw Error("CAPABILITY_BUNDLE_VERSION_INVALID");
    const ids = new Set<string>();
    for (const capability of resolved.capabilities) {
      if (ids.has(capability.id)) throw Error("CAPABILITY_BUNDLE_DUPLICATE");
      ids.add(capability.id);
    }
    if (resolved.publicationDigest !== undefined && !/^[a-f0-9]{64}$/.test(resolved.publicationDigest))
      throw Error("CAPABILITY_BUNDLE_DIGEST_INVALID");
    const binding = resolved.publicationDigest ? {publicationDigest:resolved.publicationDigest} : {};
    if (this.ttlMs > 0) this.cache.set(tenantId, { at: Date.now(), value: structuredClone(resolved.capabilities), version: resolved.version, ...binding });
    return { capabilities: structuredClone(resolved.capabilities), version: resolved.version, ...binding };
  }

  async list(tenantId: string): Promise<CapabilityContract[]> {
    return (await this.resolveBundle(tenantId)).capabilities;
  }

  async get(tenantId: string, id: string): Promise<CapabilityContract | undefined> {
    const all = await this.list(tenantId);
    return all.find((c) => c.id === id);
  }

  async getFresh(tenantId: string, id: string): Promise<CapabilityContract | undefined> {
    return (await this.resolveBundle(tenantId, true)).capabilities.find(c => c.id === id);
  }

  invalidate(tenantId: string): void {
    this.cache.delete(tenantId);
  }

  clear(): void {
    this.cache.clear();
  }
}
function stableJson(value: unknown): string {
  return JSON.stringify(value, (_key, inner) =>
    inner && typeof inner === "object" && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)))
      : inner);
}
