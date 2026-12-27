// Entrega avisos genéricos a navegadores que se suscribieron con una sesión vigente.
import { AsyncResource } from "node:async_hooks";
import { z } from "zod";
import webPush from "web-push";
import { AppError } from "./errors.ts";
import type { Store } from "./db.ts";
import { withTenantRls } from "./db-rls.ts";
import { backgroundFailure } from "./log.ts";
import { readNotificationPrefs } from "./notification-preferences-store.ts";

export function isBrowserPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || url.port || url.username || url.password || url.hash) return false;
    const host = url.hostname;
    if (host === "fcm.googleapis.com") return /^\/fcm\/send\/[A-Za-z0-9_:.-]+$/.test(url.pathname);
    if (host === "updates.push.services.mozilla.com") return /^\/wpush\/v[12]\/[A-Za-z0-9_.-]+={0,2}$/.test(url.pathname);
    if (host === "web.push.apple.com" || /^[a-z0-9-]+\.push\.apple\.com$/.test(host))
      return /^\/[A-Za-z0-9_/-]+$/.test(url.pathname);
    if (/^[a-z0-9-]+\.notify\.windows\.com$/.test(host)) return url.pathname === "/w" || url.pathname === "/w/";
    return false;
  } catch { return false; }
}

const key = (bytes: number) => z.string().regex(/^[A-Za-z0-9_-]+$/)
  .refine(value => Buffer.from(value, "base64url").length === bytes);
export const pushSubscriptionSchema = z.strictObject({
  endpoint: z.string().max(2048).refine(isBrowserPushEndpoint),
  keys: z.strictObject({ p256dh: key(65), auth: key(16) }),
});
type Subscription = z.infer<typeof pushSubscriptionSchema>;
type Session = { owner: string; expiresAt: number; tenantId?: string };
type Row = { id: string; subscription: Subscription };
export type BrowserNotice = { tenantId: string; owner: string; type: string };
const KIND = "browser-push-subscription";

export class BrowserPush {
  private readonly delivery = new AsyncResource("BrowserPushDelivery");
  private inFlight = 0;

  constructor(
    private readonly db: Store,
    readonly publicKey: string,
    private readonly canReceive: (owner: string, tenantId: string) => Promise<boolean>,
    private readonly transport: (subscription: Subscription) => Promise<unknown>,
  ) {}

  async enabled(owner: string, tenantId: string, sessionId: string): Promise<boolean> {
    return Boolean(await withTenantRls(this.db, tenantId,
      () => this.db.get<Row>(`${tenantId}:${owner}`, KIND, sessionId)));
  }

  async change(owner: string, tenantId: string, sessionId: string, subscription: Subscription | null): Promise<void> {
    await withTenantRls(this.db, tenantId, async () => {
      const partition = `${tenantId}:${owner}`;
      if (subscription) await this.db.put(partition, KIND, { id: sessionId, subscription: pushSubscriptionSchema.parse(subscription) });
      else await this.db.remove(partition, KIND, sessionId);
    });
  }

  /** Los avisos ya viven en la bandeja. Si el push falla, el aviso sigue ahí. */
  schedule = (notice: BrowserNotice): void => {
    if (this.inFlight >= 16) return;
    this.inFlight++;
    this.delivery.runInAsyncScope(() => void this.deliver(notice).catch(() =>
      backgroundFailure("aviso de navegador", new Error("BROWSER_NOTICE_FAILED")),
    ).finally(() => { this.inFlight--; }));
  };

  async deliver({ owner, tenantId, type }: BrowserNotice): Promise<void> {
    if (!await this.canReceive(owner, tenantId)) return;
    const prefs = await readNotificationPrefs(this.db, owner, tenantId);
    if (prefs.disabled.includes("browser") || prefs.disabled.includes(type)) return;
    const rows = await withTenantRls(this.db, tenantId, () =>
      this.db.list<Row>(`${tenantId}:${owner}`, KIND, { limit: 8 }));
    for (const row of rows) {
      if (!/^[0-9a-f]{64}$/.test(row.id)) continue;
      const session = await this.db.withRecordsTenant("system", () => this.db.get<Session>("system", "sessions", row.id));
      if (!session || session.owner !== owner || !Number.isFinite(session.expiresAt) ||
          session.expiresAt <= Date.now() || (session.tenantId && session.tenantId !== tenantId)) continue;
      const subscription = pushSubscriptionSchema.safeParse(row.subscription);
      if (!subscription.success || !await this.canReceive(owner, tenantId)) continue;
      await this.transport(subscription.data).catch(() =>
        backgroundFailure("proveedor de avisos", new Error("BROWSER_NOTICE_REJECTED")),
      );
    }
  }
}

export function configuredBrowserPush(db: Store, canReceive: (owner: string, tenantId: string) => Promise<boolean>) {
  const subject = process.env.WEB_PUSH_VAPID_SUBJECT?.trim();
  const publicKey = process.env.WEB_PUSH_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.WEB_PUSH_VAPID_PRIVATE_KEY?.trim();
  if (!subject || !publicKey || !privateKey) return undefined;
  try {
    const vapidDetails = { subject, publicKey, privateKey };
    webPush.setVapidDetails(subject, publicKey, privateKey);
    return new BrowserPush(db, publicKey, canReceive,
      subscription => webPush.sendNotification(subscription, "aviso", { vapidDetails, TTL: 60, timeout: 5000, topic: "agntia_aviso" }));
  } catch {
    backgroundFailure("configuración de avisos", new AppError("Configuración VAPID inválida", 503));
    return undefined;
  }
}
