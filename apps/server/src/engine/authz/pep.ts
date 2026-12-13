// POLICY_ENFORCEMENT_POINT_V2 - adjunta al request el PolicyContext del
// principal ya resuelto. Debe montarse DESPUES del middleware que construye
// `ctx` (app.ts): antes de el no existe principal y el contexto quedaba null.
// No es la unica defensa: rutas y servicios deciden con tenantAccess/PDP.
import type { Context, Next } from "hono";
import type { PolicyDecisionPoint, PolicyContext } from "./pdp.ts";

export interface AuthzMiddlewareOptions {
  /** Rutas que por diseno se atienden sin principal (login, logout, OAuth). */
  isPublicPath?: (path: string) => boolean;
}

export function authzMiddleware(pdp: PolicyDecisionPoint, options: AuthzMiddlewareOptions = {}) {
  return async (c: Context, next: Next) => {
    const ctx = c.get("ctx");
    if (!ctx?.actor) {
      // PEP_FAIL_CLOSED_V1 - una ruta protegida sin principal no llega al handler.
      if (!options.isPublicPath?.(c.req.path)) {
        return c.json({ error: "Authorization context unavailable", code: "AUTHZ_CONTEXT_UNAVAILABLE" }, 503);
      }
      c.set("authz", { pdp, ctx: null });
      await next();
      return;
    }
    const policyCtx: PolicyContext = {
      tenantId: ctx.tenantId,
      actor: ctx.actor,
      ...(ctx.sessionId ? { sessionId: ctx.sessionId } : {}),
      ...(ctx.requestId ? { requestId: ctx.requestId } : {}),
    };
    const verified = await pdp.currentContext(policyCtx);
    if (!verified) return c.json({ error: "Authorization principal denied", code: "AUTHZ_PRINCIPAL_DENIED" }, 403);
    c.set("authz", { pdp, ctx: verified });
    await next();
  };
}
