// BILLING_ROUTES_V1 - Stripe webhook con verificacion de firma.

import { createHmac, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import type { Store } from "./db.ts";
import { AppError } from "./errors.ts";
import { currentTenantScope } from "./tenant-scope.ts";
import { backgroundFailure } from "./log.ts";

export const stripeCustomerBindingSchema = z.strictObject({
  id: z.string().regex(/^cus_[A-Za-z0-9]+$/), tenantId: z.string().min(1), owner: z.string().min(1),
});
export async function assertStripeCustomerBinding(db: Pick<Store, "get">, owner: string, customerId: string) {
  const scope = currentTenantScope();
  if (!scope || scope.actorId !== owner || !/^cus_[A-Za-z0-9]+$/.test(customerId)) throw new AppError("BILLING_CUSTOMER_SCOPE_DENIED", 403);
  const binding = stripeCustomerBindingSchema.safeParse(await db.get("system", "stripe-customer-bindings", customerId));
  if (!binding.success || binding.data.id !== customerId || binding.data.tenantId !== scope.tenantId || binding.data.owner !== owner)
    throw new AppError("BILLING_CUSTOMER_SCOPE_DENIED", 403);
  return binding.data;
}

const stripeEventSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  data: z.object({ object: z.record(z.string(), z.unknown()) }),
});

/** Stripe signs with HMAC and sends no session: mounted before user authentication. */
export function billingWebhookRoutes(db: Pick<Store, "insertIfAbsent">) {
  const app = new Hono();

  // POST /api/billing/webhook - recibe eventos de Stripe.
  // BILLING_WEBHOOK_HMAC_V1
  app.post("/webhook", async (c) => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) throw new AppError("STRIPE_WEBHOOK_SECRET no configurado", 503);
    const signature = c.req.header("stripe-signature");
    if (!signature) throw new AppError("Missing Stripe-Signature", 401);

    const raw = await c.req.text();
    // Verificacion simplificada: el header contiene t=...,v1=...
    const parts = signature.split(",").map(p => p.trim().split("="));
    const timestamps = parts.filter(p => p[0] === "t").map(p => p[1]);
    const signatures = parts.filter(p => p[0] === "v1").map(p => p[1]);
    const timestamp = timestamps[0];
    if (timestamps.length !== 1 || !timestamp || !/^\d+$/.test(timestamp) || !signatures.length)
      throw new AppError("Malformed signature", 401);
    if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) throw new AppError("Stripe signature expired", 401);

    const payload = `${timestamp}.${raw}`;
    const expected = createHmac("sha256", secret).update(payload).digest("hex");
    if (!signatures.some(provided => typeof provided === "string" && /^[a-f0-9]{64}$/.test(provided) &&
      timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(provided, "hex")))) {
      throw new AppError("Signature mismatch", 403);
    }

    let parsed: z.infer<typeof stripeEventSchema>;
    try {
      parsed = stripeEventSchema.parse(JSON.parse(raw));
    } catch {
      throw new AppError("Invalid event payload", 400);
    }

    // Dedupe por event.id.
    const inserted = await db.insertIfAbsent("system", "stripe-events", {
      id: parsed.id,
      type: parsed.type,
      receivedAt: new Date().toISOString(),
      data: parsed.data.object,
    });

    return c.json({ ok: true, deduped: !inserted });
  });
  return app;
}

export function billingRoutes(db: Store) {
  const app = new Hono<{ Variables: { owner: string } }>();

  // GET /api/billing/invoices?customerId=cus_...
  app.get("/invoices", async (c) => {
    const customerId = c.req.query("customerId");
    if (!customerId) throw new AppError("customerId required", 422);
    await assertStripeCustomerBinding(db, c.get("owner"), customerId);
    const events = await db
      .list<{ type: string; data: Record<string, unknown> }>("system", "stripe-events");
    const invoices = events
      .filter((e) => e.type === "invoice.paid" || e.type === "invoice.payment_failed")
      .map((e) => e.data)
      .filter((i) => i.customer === customerId);
    void backgroundFailure; // usado solo si falla mas arriba
    return c.json({ invoices });
  });

  return app;
}