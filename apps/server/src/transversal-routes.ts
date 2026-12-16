// TRANSVERSAL_V3 - lo que le llega a una persona aunque haya cambiado de interlocutor:
// resultados de encargos y mensajes de su equipo. Siempre para la sesión autenticada.
import { Hono } from "hono";
import { AppError } from "./errors.ts";
import { currentTenantScope } from "./tenant-scope.ts";
import type { CognitionV2Runtime } from "./engine/cognition/v2/runtime.ts";

export function transversalRoutes(cognition: CognitionV2Runtime) {
  const app = new Hono();
  const session = async () => {
    const scope = currentTenantScope(), transversal = cognition.transversal;
    if (!scope) throw new AppError("Session required", 401);
    if (!transversal?.enabledFor(scope.tenantId)) throw new AppError("La comunicación transversal no está activa en esta empresa", 404, { code: "TRANSVERSAL_DISABLED" });
    const identity = await cognition.identity(scope.tenantId, scope.actorId, scope.actorId, "chat")
      .catch(() => { throw new AppError("No tienes acceso a esta empresa", 403, { code: "IDENTITY_REVOKED" }); });
    return { ports: transversal.ports, identity };
  };
  app.use("*", async (c, next) => { c.header("Cache-Control", "no-store"); await next(); });
  app.get("/inbox", async (c) => {
    const { ports, identity } = await session();
    const entries = await ports.directory.list(identity);
    const name = (ref: { kind: string; personaId?: string; actorId?: string }) => entries.find(e => JSON.stringify(e.ref) === JSON.stringify(ref))?.display.displayName ?? null;
    const deliveries = (await ports.deliveries.unread(identity, 20)).map(d => ({ ...d, sourceName: name(d.source) }));
    const messages = (await ports.humans.inbox(identity, 50)).filter(m => !m.readAt).map(m => ({ ...m, fromName: name({ kind: "human", actorId: m.fromActorId }) }));
    return c.json({ deliveries, messages });
  });
  app.get("/threads/:id/errands", async (c) => {
    const { ports, identity } = await session();
    return c.json({ errands: await ports.errands.listForThread(identity, c.req.param("id")) });
  });
  app.post("/deliveries/:id/read", async (c) => {
    const { ports, identity } = await session();
    if (!await ports.deliveries.markRead(identity, c.req.param("id"))) throw new AppError("Entrega no encontrada", 404);
    return c.json({ ok: true });
  });
  app.post("/messages/:id/read", async (c) => {
    const { ports, identity } = await session();
    const message = await ports.humans.markRead(identity, c.req.param("id"));
    if (!message) throw new AppError("Mensaje no encontrado", 404);
    return c.json({ ok: true, readAt: message.readAt });
  });
  return app;
}
