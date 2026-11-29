import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import { sopStepSchema } from "../../../../../packages/domain/src/sop.ts";
import type { CapabilityProvider } from "../capabilities/registry.ts";

/** A discovery projection, never an execution grant or a registration API. */
export class PatternCatalog {
  constructor(private readonly provider: CapabilityProvider) {}
  async list(tenantId: string) {
    if (!tenantId.trim()) throw Error("PATTERN_TENANT_REQUIRED");
    const contracts = (await this.provider.list(tenantId)).map(raw => capabilityContractSchema.parse(raw));
    const ids = new Set<string>();
    for (const contract of contracts) {
      if (ids.has(contract.id)) throw Error("PATTERN_DUPLICATE_CAPABILITY");
      ids.add(contract.id);
    }
    return contracts.sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0).map(contract => ({
      capabilityId: contract.id, version: contract.version, name: contract.name,
      kind: contract.kind, inputs: structuredClone(contract.inputs), outputs: structuredClone(contract.outputs),
      risk: contract.risk, sideEffects: structuredClone(contract.sideEffects),
      permissions: [...contract.permissions], requiresApproval: contract.requiresApproval,
      preconditions: [...contract.preconditions], idempotency: contract.idempotency,
      retryable: contract.retryable, compensatable: contract.compensatable,
      compensationId: contract.compensationId,
      sopCompatible: sopStepSchema.shape.tool.safeParse(contract.id).success,
      authority: "none" as const,
    }));
  }
}
