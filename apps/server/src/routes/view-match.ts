// C09 - que vista registrada corresponde a un mensaje del chat. Contrato:
// viewMatchSchema en domain/circuito.ts. Montado en app.ts en /api/view-match.
// Solo identifica una vista del registro: no lee filas ni concede acceso.
import { Hono } from "hono";
import { circuitoPendiente } from "../circuito-pendiente.ts";
import type { WorkspaceModuleRegistry } from "../engine/workspaces/registry.ts";
import type { WorkspaceReadPort } from "../engine/workspaces/dispatcher.ts";

export function viewMatchRoutes(_registry: WorkspaceModuleRegistry, _authorizeRead: WorkspaceReadPort) {
  const app = new Hono();
  app.post("/", circuitoPendiente);
  return app;
}
