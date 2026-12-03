// CAPABILITY_V1 - capacidad ejecutable del sistema (tool, skill, SOP).

import { z } from "zod";
// CAPABILITY_ACTION_TYPE_V1 - actionType y family opcionales.
// TODO: migrar todas las capacidades de bootstrap.ts a declarar estos campos.
import { actionTypeSchema } from "./actions.ts";
import { taxonomyFamilySchema } from "./taxonomy.ts";

export const capabilityRiskSchema = z.enum(["low", "medium", "high", "critical"]);

export const capabilitySideEffectSchema = z.object({
  kind: z.enum(["read", "write", "external_write", "notification"]),
  target: z.string().min(1).max(200),
  reversible: z.boolean(),
  description: z.string().max(500).optional(),
});

export const capabilityCostSchema = z.object({
  timeMs: z.number().int().nonnegative().optional(),
  tokens: z.number().int().nonnegative().optional(),
  currencyEur: z.number().nonnegative().optional(),
});

export const capabilityContractSchema = z.object({
  id: z.string().min(1).max(200),
  version: z.string().min(1).max(50).default("1.0.0"),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).default(""),
  kind: z.enum(["tool", "skill", "sop", "composite"]),
  inputs: z.record(z.string(), z.unknown()).default({}),
  outputs: z.record(z.string(), z.unknown()).default({}),
  preconditions: z.array(z.string().max(500)).max(50).default([]),
  sideEffects: z.array(capabilitySideEffectSchema).max(50).default([]),
  permissions: z.array(z.string().max(200)).max(50).default([]),
  risk: capabilityRiskSchema.default("low"),
  cost: capabilityCostSchema.default({}),
  idempotency: z.enum(["idempotent", "at-most-once", "at-least-once"]).default("idempotent"),
  retryable: z.boolean().default(false),
  compensatable: z.boolean().default(false),
  compensationId: z.string().max(200).optional(),
  requiresApproval: z.boolean().default(false),
  tags: z.array(z.string().max(100)).max(50).default([]),
  // CAPABILITY_ACTION_TYPE_V1 - opcional con default para no romper
  // las capacidades existentes. Se migran en bloque 24.
  actionType: actionTypeSchema.optional(),
  family: taxonomyFamilySchema.optional(),
});

export type CapabilityRisk = z.infer<typeof capabilityRiskSchema>;
export type CapabilitySideEffect = z.infer<typeof capabilitySideEffectSchema>;
export type CapabilityCost = z.infer<typeof capabilityCostSchema>;
export type CapabilityContract = z.infer<typeof capabilityContractSchema>;

/** Tenant selection of registered contracts, not execution authority. */
export const tenantCapabilityBundleSchema = z.strictObject({
  id: z.literal("active"),
  tenantId: z.string().min(1).max(200),
  version: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  capabilityIds: z.array(z.string().min(1).max(200)).max(10000)
    .refine(ids => new Set(ids).size === ids.length, "Duplicate capability IDs"),
});
export type TenantCapabilityBundle = z.infer<typeof tenantCapabilityBundleSchema>;

export function resolveTenantCapabilityBundle(input: unknown, tenantId: string,
  registered: readonly CapabilityContract[]) {
  const bundle = tenantCapabilityBundleSchema.parse(input);
  if (bundle.tenantId !== tenantId) throw Error("TENANT_CAPABILITY_BUNDLE_INVALID");
  const byId = new Map(registered.map(contract => [contract.id, contract]));
  if (byId.size !== registered.length) throw Error("TENANT_CAPABILITY_REGISTRY_DUPLICATE");
  return { version: bundle.version, capabilities: bundle.capabilityIds.map(id => {
    const contract = byId.get(id);
    if (!contract) throw Error("TENANT_CAPABILITY_UNKNOWN");
    return structuredClone(contract);
  }) };
}
