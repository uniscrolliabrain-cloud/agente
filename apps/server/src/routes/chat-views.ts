// VISTAS_CHAT_V1 - lo que los profesionales han enseñado en una conversación, con datos de ahora.
import { Hono } from "hono";
import type { Recibo } from "../../../../packages/domain/src/recibo.ts";
import { AppError } from "../errors.ts";
import type { CreacionServida } from "../crear-tools.ts";
import type { ViewDb } from "../engine/views/catalog.ts";
import { viewsOf, type AuthorizeRead } from "../engine/views/chat-views.ts";
import { openWaiting, stillTrue, waitingCards } from "../engine/views/waiting-cards.ts";

export function chatViewsRoutes(db: ViewDb, authorize: AuthorizeRead, creaciones?: (scope: { tenantId: string; actorId: string }, threadId: string) => Promise<CreacionServida[]>,
  recibos?: (scope: { tenantId: string; owner: string }, threadId: string) => Promise<{ recibos: Recibo[]; desde: string | null }>) {
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();
  const scopeOf = (tenantId: string | undefined, owner: string) => {
    if (!tenantId || !owner) throw new AppError("Entra en tu empresa para verlo", 403);
    return { tenantId, owner };
  };
  app.use("*", async (c, next) => { c.header("Cache-Control", "no-store"); await next(); });
  app.get("/", async (c) => {
    const threadId = c.req.query("conversacion");
    if (!threadId) throw new AppError("Falta la conversación", 422);
    const scope = scopeOf(c.get("ctx")?.tenantId, c.get("owner"));
    // Lo de la espera viaja ya aquí, antes de que haga falta: al esperar solo se comprueba.
    const [views, waiting, hechas, dejados] = await Promise.all([viewsOf(db, scope, authorize, threadId), authorize(scope).then((ok) => (ok ? waitingCards(db, scope) : [])), creaciones?.({ tenantId: scope.tenantId, actorId: scope.owner }, threadId) ?? [], recibos?.(scope, threadId)]);
    return c.json({ views, ...(hechas.length ? { creaciones: hechas } : {}), ...(dejados ? { recibos: dejados.recibos, recibos_desde: dejados.desde } : {}), waiting: waiting.map(({ id, version, kind, people, lead, title, detail }) => ({ id, version, people, lead, title, detail, ...(kind === "aprobar" ? { yours: true } : {}) })) });
  });
  app.get("/espera/:id", async (c) => {
    const card = await stillTrue(db, scopeOf(c.get("ctx")?.tenantId, c.get("owner")), authorize, c.req.param("id"), c.req.query("version") ?? "");
    return c.json({ vigente: card !== null });
  });
  app.get("/espera/:id/vista", async (c) => {
    const view = await openWaiting(db, scopeOf(c.get("ctx")?.tenantId, c.get("owner")), authorize, c.req.param("id"), c.req.query("version") ?? "");
    if (!view) throw new AppError("Esto ya ha cambiado", 404);
    return c.json({ view });
  });
  return app;
}
