// Guarda las preferencias de avisos y el consentimiento de este navegador por empresa.
import { createHash } from "node:crypto";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { Store } from "./db.ts";
import { withTenantRls } from "./db-rls.ts";
import { pushSubscriptionSchema, type BrowserPush } from "./browser-push.ts";
import { DEFAULT_TENANT_ID } from "./kernel/tenancy/default-resolver.ts";
import { NOTIFICATION_PREFS, readNotificationPrefs } from "./notification-preferences-store.ts";
import type { AuthzDeps } from "./engine/authz/pdp.ts";

const prefsSchema = z.object({
  disabled: z.array(z.string().max(80)).max(50).default([]),
});
type Context = { owner: string; ctx?: { tenantId: string; actor: { kind: string } } };

export function notificationPrefsRoutes(
  db: Store,
  tenantService?: { tenantIdFor: (owner: string) => Promise<string> },
  _authz?: AuthzDeps,
  push?: BrowserPush,
) {
  const app = new Hono<{ Variables: Context }>();
  app.use("*", async (c, next) => {
    c.header("Cache-Control", "no-store");
    await next();
  });
  const tenantIdFor = async (owner: string, ctx?: Context["ctx"]) =>
    ctx?.tenantId ?? await tenantService?.tenantIdFor(owner) ?? DEFAULT_TENANT_ID;

  app.get("/prefs", async c => c.json(await readNotificationPrefs(db, c.get("owner"),
    await tenantIdFor(c.get("owner"), c.get("ctx")))));
  app.put("/prefs", async c => {
    const owner = c.get("owner");
    const tenantId = await tenantIdFor(owner, c.get("ctx"));
    const body = prefsSchema.parse(await c.req.json());
    await withTenantRls(db, tenantId, () => db.put(`${tenantId}:${owner}`, NOTIFICATION_PREFS, { id: tenantId, ...body }));
    return c.json({ ok: true, prefs: body });
  });

  if (push) {
    const sessionId = (auth: string | undefined) => auth?.startsWith("Bearer ")
      ? createHash("sha256").update(auth.slice(7)).digest("hex") : null;
    app.get("/browser", async c => {
      const ctx = c.get("ctx"), id = sessionId(c.req.header("authorization"));
      if (!id || ctx?.actor.kind !== "human") return c.notFound();
      return c.json({
        publicKey: push.publicKey,
        enabled: await push.enabled(c.get("owner"), ctx.tenantId, id),
      });
    });
    app.put("/browser", bodyLimit({ maxSize: 4096 }), async c => {
      const ctx = c.get("ctx"), id = sessionId(c.req.header("authorization"));
      if (!id || ctx?.actor.kind !== "human") return c.notFound();
      const subscription = pushSubscriptionSchema.nullable().parse(await c.req.json());
      await push.change(c.get("owner"), ctx.tenantId, id, subscription);
      return c.json({ enabled: subscription !== null });
    });
  }
  return app;
}
