// C12 - capacidades instaladas y publicadas de la empresa activa. Contrato:
// tenantCapabilitiesSchema en domain/circuito.ts. Montado en /api/tenant-capabilities.
import { Hono } from "hono";
import type { InstalledCapabilityEvidence } from "./capability-installations.ts";
import { circuitoPendiente } from "./circuito-pendiente.ts";
import type { AgentService } from "./engine/service.ts";
import type { TenantService } from "./engine/tenant.ts";

export interface TenantCapabilityDeps {
  agent: AgentService; tenants: TenantService;
  /** Recibo unico de instalacion; no se vuelve a instalar nada para leerlo. */
  installed: readonly InstalledCapabilityEvidence[];
}
export function tenantCapabilityRoutes(_deps: TenantCapabilityDeps) {
  const app = new Hono();
  app.get("/", circuitoPendiente);
  return app;
}
