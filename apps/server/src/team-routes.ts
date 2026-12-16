// C04 - equipo real de la empresa activa. Contrato: teamViewSchema en
// domain/circuito.ts. Montado en app.ts en /api/team.
import { Hono } from "hono";
import { circuitoPendiente } from "./circuito-pendiente.ts";
import type { PersonaRegistry } from "./engine/agents/personas/registry.ts";
import type { AuthzDeps } from "./engine/authz/pdp.ts";
import type { TenantService } from "./engine/tenant.ts";
import type { WorkspaceReadPort } from "./engine/workspaces/dispatcher.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { UserService } from "./users.ts";

export interface TeamDeps {
  db: TenantScopedStore; users: UserService; tenants: TenantService;
  personas: PersonaRegistry; authz: AuthzDeps; authorizeRead: WorkspaceReadPort;
}
export function teamRoutes(_deps: TeamDeps) {
  const app = new Hono();
  app.get("/", circuitoPendiente);
  return app;
}
