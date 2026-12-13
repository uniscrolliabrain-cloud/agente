// KERNEL_LIFECYCLE_V1 — contrato de ciclo de vida del kernel.
//
// El Kernel no tenía init/close/health. Sin ellos:
//   - Si el store falla, nadie lo sabe hasta que una operación revienta.
//   - /health-deep no puede consultar el kernel.
//   - Los tests no pueden cerrar limpiamente.
//
// Ver: auditoría profunda 09 (más allá del miniaudit).

import type { Kernel } from "./kernel.ts";

export type KernelHealth = "healthy" | "degraded" | "unavailable";

export interface KernelLifecycleReport {
  health: KernelHealth;
  /** Puede escribir con evidencia: store, resolvers y cadena de auditoria sanos. */
  writeReady: boolean;
  checks: {
    storeReachable: boolean;
    /** True only when the nonempty requested set was fully verified and valid. */
    auditChainValid: boolean;
    /** B01 R05: separate verification coverage from observed invalid chains. */
    auditChainCoverage: "not_verified" | "partial" | "complete";
    auditChainRequestedCount: number;
    auditChainOmittedCount: number;
    /** Tenants cuya cadena se verifico; vacio significa que no se verifico ninguna. */
    auditChainTenants: string[];
    auditChainInvalidTenants: string[];
    tenantsResolverReady: boolean;
    configResolverReady: boolean;
  };
  notes: string[];
}

export interface KernelHealthOptions {
  /** Tenants cuya cadena de auditoria se verifica (acotado a 20). */
  auditTenants?: readonly string[];
}

const MAX_AUDIT_TENANTS = 20;

/**
 * Verifica que el kernel puede ejecutar sus 4 operaciones básicas.
 * Devuelve "unavailable" si el store no responde, "degraded" si el
 * audit chain está roto pero el store responde.
 */
export async function checkKernelHealth(
  kernel: Kernel,
  options: KernelHealthOptions = {},
): Promise<KernelLifecycleReport> {
  const notes: string[] = [];
  let storeReachable = false;
  // KERNEL_AUDIT_COVERAGE_V1 (B01 R05): never infer positive evidence
  // from an empty or truncated verification set.
  let auditChainValid = false;
  const requestedTenants = [...new Set(options.auditTenants ?? [])];
  const auditChainTenants = requestedTenants.slice(0, MAX_AUDIT_TENANTS);
  const auditChainInvalidTenants: string[] = [];
  let checkedCount = 0;
  let auditChainCoverage: KernelLifecycleReport["checks"]["auditChainCoverage"] = "not_verified";
  let tenantsResolverReady = false;
  let configResolverReady = false;

  try {
    // KERNEL_HEALTH_CTX_V2 - el health check usa systemContext(): desde que
    // actorId es obligatorio en KernelContext, construir el objeto a mano hacia
    // que el parse fallara SIEMPRE y el arranque reportera "unavailable" en
    // todos los despliegues, tapando el estado real del store.
    const { systemContext } = await import("./context/kernel-context.ts");
    const ctx = systemContext("health", "health-check", `health:${Date.now()}`);
    try {
      await kernel.deps.tenants.resolve(ctx.owner);
      tenantsResolverReady = true;
    } catch (error) {
      notes.push(`tenants: ${error instanceof Error ? error.message : "unknown"}`);
    }
    try {
      await kernel.config(ctx);
      configResolverReady = true;
    } catch (error) {
      notes.push(`config: ${error instanceof Error ? error.message : "unknown"}`);
    }
    try {
      // Probe the actual store port; the Kernel facade may return [] without I/O.
      await kernel.deps.store.listTurns(ctx.tenantId, 1);
      storeReachable = true;
    } catch (error) {
      notes.push(`store: ${error instanceof Error ? error.message : "unknown"}`);
    }
    // KERNEL_HEALTH_AUDIT_CHAIN_V2 - antes se verificaba el tenant fijo
    // "health" (vacio, luego valido por definicion) y el resultado no entraba
    // en `health`. Ahora se verifican los tenants indicados y una cadena rota
    // degrada el kernel. Campaign core-20, 01 PS-07.
    for (const tenantId of auditChainTenants) {
      const valid = await kernel.deps.audit.verify(tenantId).catch(() => false);
      if (!valid) auditChainInvalidTenants.push(tenantId);
      checkedCount += 1;
    }
    auditChainCoverage = checkedCount === 0 ? "not_verified"
      : checkedCount === requestedTenants.length ? "complete" : "partial";
    auditChainValid = auditChainCoverage === "complete" && auditChainInvalidTenants.length === 0;
    if (!auditChainTenants.length) notes.push("audit chain: ningun tenant indicado para verificar");
    if (auditChainCoverage === "partial")
      notes.push(`audit chain: cobertura parcial (${checkedCount}/${requestedTenants.length})`);
    if (auditChainInvalidTenants.length)
      notes.push(`audit chain invalida: ${auditChainInvalidTenants.join(",")}`);
  } catch (error) {
    notes.push(`import: ${error instanceof Error ? error.message : "unknown"}`);
  }

  const health: KernelHealth = !storeReachable
    ? "unavailable"
    : !tenantsResolverReady || !configResolverReady || !auditChainValid
      ? "degraded"
      : "healthy";

  return {
    health,
    writeReady: health === "healthy",
    checks: {
      storeReachable,
      auditChainValid,
      auditChainCoverage,
      auditChainRequestedCount: requestedTenants.length,
      auditChainOmittedCount: requestedTenants.length - checkedCount,
      auditChainTenants,
      auditChainInvalidTenants,
      tenantsResolverReady,
      configResolverReady,
    },
    notes,
  };
}

/**
 * init() se llama al arrancar el proceso. Es síncrono y barato:
 * solo verifica que el kernel responde. Si falla, el caller decide
 * si abortar el arranque o continuar en modo degradado.
 */
export async function initKernel(kernel: Kernel, options: KernelHealthOptions = {}): Promise<KernelLifecycleReport> {
  return checkKernelHealth(kernel, options);
}

/**
 * close() se llama en shutdown. El kernel no tiene conexiones propias
 * (usa el Store compartido), así que solo deja constancia.
 */
export function closeKernel(): void {
  // No-op: el kernel comparte el Store con el resto del sistema.
  // Existe para que el caller pueda tener una API uniforme.
}
