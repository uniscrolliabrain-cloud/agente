// CAPABILITY_REGISTRY_V1 - registro de capacidades del sistema.

import type { CapabilityContract } from "../../../../../packages/domain/src/capability.ts";

export interface CapabilityProvider {
  list(tenantId: string): Promise<CapabilityContract[]>;
  get(tenantId: string, id: string): Promise<CapabilityContract | undefined>;
  getFresh?(tenantId: string, id: string): Promise<CapabilityContract | undefined>;
}

export class CapabilityRegistry {
  private readonly capabilities = new Map<string, CapabilityContract>();

  register(capability: CapabilityContract): void {
    this.capabilities.set(capability.id, capability);
  }

  async get(id: string): Promise<CapabilityContract | undefined> {
    return this.capabilities.get(id);
  }

  async list(filter?: { kind?: string; tag?: string; risk?: string }): Promise<CapabilityContract[]> {
    let all = [...this.capabilities.values()];
    if (filter?.kind) all = all.filter((c) => c.kind === filter.kind);
    if (filter?.tag) all = all.filter((c) => c.tags.includes(filter.tag!));
    if (filter?.risk) all = all.filter((c) => c.risk === filter.risk);
    return all;
  }
}
// TENANT_SCOPED_CAPABILITY_REGISTRY_V1 - registry por tenant con cache TTL.
// Ver: docs/audits/09-kernel-cognitivo/09z-fundamentos.md
export interface CapabilityBundleResolver {
  resolve(tenantId: string): Promise<{
    capabilities: CapabilityContract[];
    version: number;
  }>;
}

export class TenantScopedCapabilityRegistry {
  private readonly cache = new Map<string, { at: number; value: CapabilityContract[]; version: number }>();
  private readonly ttlMs: number;

  constructor(
    private readonly resolver: CapabilityBundleResolver,
    ttlMs = 5 * 60 * 1000,
  ) {
    this.ttlMs = ttlMs;
  }

  async resolveBundle(tenantId: string, fresh = false): Promise<{ capabilities: CapabilityContract[]; version: number }> {
    const cached = this.cache.get(tenantId);
    if (!fresh && cached && Date.now() - cached.at < this.ttlMs) return { capabilities: structuredClone(cached.value), version: cached.version };
    const resolved = await this.resolver.resolve(tenantId);
    if (!Number.isSafeInteger(resolved.version) || resolved.version < 1) throw Error("CAPABILITY_BUNDLE_VERSION_INVALID");
    const ids = new Set<string>();
    for (const capability of resolved.capabilities) {
      if (ids.has(capability.id)) throw Error("CAPABILITY_BUNDLE_DUPLICATE");
      ids.add(capability.id);
    }
    this.cache.set(tenantId, { at: Date.now(), value: structuredClone(resolved.capabilities), version: resolved.version });
    return { capabilities: structuredClone(resolved.capabilities), version: resolved.version };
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