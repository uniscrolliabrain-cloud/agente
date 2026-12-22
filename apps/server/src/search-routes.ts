// BUSCADOR_V1 - búsqueda en el patrimonio de información (repos y chats).
// Solo responde si existe el índice local que crea `pnpm buscador:rastrear` en la
// máquina del responsable; sin índice, la ruta informa y no devuelve nada.
// Los chats indexados solo se devuelven a su dueño (sesión autenticada).
import { Hono } from "hono";
import { z } from "zod";
import { LiveSearchIndex } from "./engine/search/store.ts";

export function searchRoutes(live = new LiveSearchIndex()) {
  const app = new Hono<{ Variables: { owner: string } }>();
  app.get("/", (c) => {
    const owner = c.get("owner");
    if (!owner) return c.json({ error: "Sesión no verificada" }, 401);
    const q = z.string().trim().min(1).max(300).parse(c.req.query("q"));
    const limit = z.coerce.number().int().min(1).max(50).default(10).parse(c.req.query("limite") ?? undefined);
    const project = c.req.query("proyecto")?.trim() || undefined;
    const kind = z.enum(["archivo", "chat", "medio"]).optional().parse(c.req.query("tipo") || undefined);
    const current = live.current();
    if (!current) return c.json({ results: [], indexed: false, message: "El buscador aún no tiene índice." });
    const t0 = performance.now();
    const results = current.index.search(q, { limit, project, kind, owner });
    return c.json({ results, indexed: true, builtAt: current.builtAt, documents: current.index.size, ms: Math.round(performance.now() - t0) });
  });
  return app;
}
