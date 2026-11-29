import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import { digest } from "../cognition/v2/storage.ts";
import type { ObserverEgressPolicy } from "./admission.ts";

type Request = Parameters<ObserverEgressPolicy["admit"]>[0];
type Consent = { id: string; tenantId: string; actorId: string; policyRevision: string;
  provider: "google"; purpose: "observer" | "observer-semantic"; enabled: boolean; expiresAt: string };

export function createObserverEgressPolicy(db: Store,
  authorize: (request: Request) => Promise<void>, purpose: Consent["purpose"] = "observer"): ObserverEgressPolicy {
  async function current(request: Request, store: Store = db) {
    await authorize(request);
    const id = digest(purpose === "observer" ? [request.tenantId, request.actorId] : [request.tenantId, request.actorId, purpose]);
    const consent = await store.get<Consent>(request.tenantId, "observer-egress-consent", id);
    if (!consent || consent.id !== id || consent.tenantId !== request.tenantId ||
        consent.actorId !== request.actorId || consent.policyRevision !== request.policyRevision ||
        consent.provider !== "google" || consent.purpose !== purpose || consent.enabled !== true ||
        !Number.isFinite(Date.parse(consent.expiresAt)) || Date.parse(consent.expiresAt) <= Date.now())
      throw Error("OBSERVER_EGRESS_DENIED");
    return consent;
  }
  return {
    async assertCurrent(request) { await current(request); },
    async admit(request) {
      const id = randomUUID();
      await db.transaction(async tx => {
        const consent = await current(request, tx);
        const record = { id, tenantId: request.tenantId, actorId: request.actorId,
          policyRevision: request.policyRevision, payloadDigest: request.payloadDigest,
          consentDigest: digest(consent), purpose, provider: "google", state: "admitted",
          createdAt: new Date().toISOString() };
        if (!await tx.insertIfAbsent(request.tenantId, "observer-egress-admission", record))
          throw Error("OBSERVER_ADMISSION_CONFLICT");
      });
      return async state => {
        const saved = await db.compareAndSwap(request.tenantId, "observer-egress-admission", id,
          { state: "admitted", payloadDigest: request.payloadDigest },
          { state, finishedAt: new Date().toISOString() });
        if (!saved && state === "provider_completed") throw Error("OBSERVER_ADMISSION_NOT_ACTIVE");
      };
    },
  };
}
