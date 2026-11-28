import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { ZodError } from "zod";
import { currentTenantScope } from "../tenant-scope.ts";
import type { bindObserver } from "../engine/observer/runtime-binding.ts";

/** Mount only behind the existing authenticated /api middleware. */
export function observerRoutes(observer: ReturnType<typeof bindObserver>) {
  const app = new Hono();
  app.post("/ask", bodyLimit({ maxSize: 24000 }), async c => {
    c.header("Cache-Control", "no-store");
    if (!currentTenantScope()) return c.json({ error: "OBSERVER_SCOPE_DENIED" }, 403);
    let input: unknown;
    try { input = await c.req.json(); }
    catch { return c.json({ error: "OBSERVER_QUERY_INVALID" }, 400); }
    try {
      const result = await observer.ask(input, c.req.raw.signal);
      return c.json(result);
    } catch (error) {
      if (error instanceof ZodError) return c.json({ error: "OBSERVER_VALIDATION_FAILED" }, 400);
      const code = error instanceof Error ? error.message : "";
      if (["DENIED","OBSERVER_SCOPE_DENIED","OBSERVER_EGRESS_DENIED","OBSERVER_POLICY_CHANGED"].includes(code))
        return c.json({ error: "OBSERVER_DENIED" }, 403);
      if (code === "OBSERVER_EVIDENCE_UNAVAILABLE") return c.json({ error: code }, 404);
      if (["LANE_SATURATED","LANE_BUDGET_EXHAUSTED"].includes(code))
        return c.json({ error: "OBSERVER_LIMIT" }, 429);
      return c.json({ error: "OBSERVER_UNAVAILABLE" }, 503);
    }
  });
  return app;
}
