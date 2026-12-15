import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { ActionProposal } from "../../../packages/domain/src/index.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { currentTenantScope, runInTenantScope } from "./tenant-scope.ts";

const routeKind = "resend-delivery-route";
const eventKind = "resend-delivery-event";
const deliveryEvent = z.object({
  type: z.enum(["email.delivered", "email.bounced", "email.delivery_delayed", "email.failed", "email.suppressed"]),
  created_at: z.iso.datetime({ offset: true }),
  data: z.object({
    email_id: z.string().min(1).max(200),
    to: z.array(z.email()).max(50),
    tags: z.object({ agntia_tenant: z.string().regex(/^[A-Za-z0-9_-]{1,256}$/), agntia_dispatch: z.hash("sha256") }),
  }),
});
type RoutesStore = Pick<TenantScopedStore, "get" | "insertIfAbsent">;
type DeliveryRoute = { id: string; owner: string; actionId: string; hash: string };

export async function bindResendDelivery(db: RoutesStore, owner: string, action: { id: string; hash: string }, dispatchKey: string) {
  const tenantId = currentTenantScope()?.tenantId;
  if (!tenantId) throw new AppError("Resend delivery requires tenant scope", 403);
  const tenantTag = Buffer.from(tenantId).toString("base64url");
  if (tenantTag.length > 256) throw new AppError("Resend tenant tag exceeds the provider limit", 422);
  const route: DeliveryRoute = { id: dispatchKey, owner, actionId: action.id, hash: action.hash };
  const bound = await db.insertIfAbsent(tenantId, routeKind, route) ?? await db.get<DeliveryRoute>(tenantId, routeKind, dispatchKey);
  if (!bound || bound.owner !== owner || bound.actionId !== action.id || bound.hash !== action.hash)
    throw new AppError("Resend delivery route conflict", 409);
  return [{ name: "agntia_tenant", value: tenantTag }, { name: "agntia_dispatch", value: dispatchKey }];
}

export function resendDeliveryRoutes(db: RoutesStore, signingSecret?: string) {
  const app = new Hono();
  const encoded = signingSecret?.trim().match(/^whsec_([A-Za-z0-9+/]+={0,2})$/)?.[1];
  const secret = encoded ? Buffer.from(encoded, "base64") : undefined;
  app.post("/webhook", bodyLimit({ maxSize: 64 * 1024 }), async (c) => {
    if (!secret?.length) throw new AppError("Resend webhook is unavailable", 503);
    const eventId = c.req.header("svix-id") ?? "";
    const timestamp = c.req.header("svix-timestamp") ?? "";
    const signatures = c.req.header("svix-signature") ?? "";
    if (!/^[\w-]{1,200}$/.test(eventId) || !/^\d{10}$/.test(timestamp) ||
        Math.abs(Date.now() / 1000 - Number(timestamp)) > 300)
      throw new AppError("Invalid Resend webhook signature", 401);
    const body = Buffer.from(await c.req.arrayBuffer());
    const digest = createHmac("sha256", secret).update(`${eventId}.${timestamp}.`).update(body).digest();
    const valid = signatures.split(/\s+/).some((entry) => {
      const encodedSignature = /^v1,([A-Za-z0-9+/]+={0,2})$/.exec(entry)?.[1];
      if (!encodedSignature) return false;
      const signature = Buffer.from(encodedSignature, "base64");
      return signature.length === digest.length && timingSafeEqual(digest, signature);
    });
    if (!valid) throw new AppError("Invalid Resend webhook signature", 401);

    const result = deliveryEvent.safeParse(JSON.parse(body.toString("utf8")));
    if (!result.success) return c.body(null, 204);
    const event = result.data;
    const tenantId = Buffer.from(event.data.tags.agntia_tenant, "base64url").toString("utf8");
    if (!tenantId || tenantId === "system" || /[:\u0000-\u0020\u007f]/.test(tenantId) ||
        Buffer.from(tenantId).toString("base64url") !== event.data.tags.agntia_tenant)
      return c.body(null, 204);
    await runInTenantScope({ tenantId, actorId: "resend-webhook" }, async () => {
      const route = await db.get<DeliveryRoute>(tenantId, routeKind, event.data.tags.agntia_dispatch);
      if (!route) return;
      const action = await db.get<ActionProposal>(route.owner, "actions", route.actionId);
      if (!action || action.hash !== route.hash || action.kind !== "email.send" || action.provider !== "resend") return;
      if (action.status === "executing" || action.status === "outcome_unknown")
        throw new AppError("Resend dispatch is awaiting reconciliation", 503);
      const receipt = action.effectReceipt;
      if (receipt?.mode !== "live" || receipt.evidence.family !== "resend" ||
          receipt.evidence.messageId !== event.data.email_id) return;
      const id = createHash("sha256").update(JSON.stringify([route.actionId, eventId])).digest("hex");
      await db.insertIfAbsent(route.owner, eventKind, {
        id, actionId: route.actionId, messageId: event.data.email_id,
        state: event.type, occurredAt: event.created_at, recipients: event.data.to,
      });
    });
    return c.body(null, 204);
  });
  return app;
}
