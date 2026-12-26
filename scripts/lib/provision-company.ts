// Registra una empresa y vincula su propietario existente en una sola transacción.
import { DEFAULT_TENANT_ID } from "../../apps/server/src/kernel/tenancy/default-resolver.ts";
import type { Config } from "../../apps/server/src/config.ts";
import type { Store } from "../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { GuardrailService } from "../../apps/server/src/engine/guardrails/service.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { UserService } from "../../apps/server/src/users.ts";

export async function provisionCompany(db: Store, config: Config, input: {
  tenantId: string;
  ownerEmail: string;
  displayName?: string;
  costEurPerDay?: number;
}) {
  const { tenantId, ownerEmail, displayName, costEurPerDay } = input;
  if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(tenantId) || [DEFAULT_TENANT_ID, "system"].includes(tenantId)) {
    throw Error("Identificador de empresa inválido.");
  }
  if (costEurPerDay !== undefined && (!Number.isFinite(costEurPerDay) || costEurPerDay <= 0)) {
    throw Error("El presupuesto diario debe ser un importe positivo.");
  }
  const tenants = new TenantService(db, config);
  if (!tenants.allowsTenant(tenantId)) throw Error("La instalación tiene una empresa fija.");
  const owner = await new UserService(db).getByEmail(ownerEmail.trim().toLowerCase());
  if (!owner?.active) throw Error("El propietario debe existir y estar activo.");
  const scoped = new TenantScopedStore(db, async () => tenantId);
  return runInTenantScope({ tenantId, actorId: owner.id }, () => scoped.transaction(async () => {
    if ((await tenants.tenantState(tenantId)).deleted) throw Error("La empresa está dada de baja.");
    const registered = await db.insertIfAbsent("system", "tenant-membership", {
      id: tenantId, tenantId, displayName: displayName?.trim() || tenantId,
      createdAt: new Date().toISOString(), createdBy: owner.id,
    });
    const membership = await tenants.addMembership(owner.id, tenantId, "owner");
    if (membership.role !== "owner") throw Error("La pertenencia existente no es de propietario.");
    const prior = await db.get(owner.id, "tenant-membership", "default");
    if (!prior) await tenants.setMembership(owner.id, tenantId);
    if (costEurPerDay !== undefined) {
      const guardrails = new GuardrailService(scoped);
      await guardrails.setQuota(tenantId, { ...await guardrails.quotaFor(tenantId), costEurPerDay });
    }
    return { tenantId, created: registered !== null };
  }));
}
