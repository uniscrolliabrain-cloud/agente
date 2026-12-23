// VISTAS_CHAT_V1 - lo que los profesionales han enseñado en una conversación, con datos de ahora.
import { Hono } from "hono";
import { AppError } from "../errors.ts";
import type { ViewDb } from "../engine/views/catalog.ts";
import { viewsOf, type AuthorizeRead } from "../engine/views/chat-views.ts";

export function chatViewsRoutes(db: ViewDb, authorize: AuthorizeRead) {
  const app = new Hono<{ Variables: { owner: string; ctx?: { tenantId: string } } }>();
  app.get("/", async (c) => {
    c.header("Cache-Control", "no-store");
    const threadId = c.req.query("conversacion"), tenantId = c.get("ctx")?.tenantId, owner = c.get("owner");
    if (!threadId) throw new AppError("Falta la conversación", 422);
    if (!tenantId || !owner) throw new AppError("Entra en tu empresa para verlo", 403);
    return c.json({ views: await viewsOf(db, { tenantId, owner }, authorize, threadId) });
  });
  return app;
}
