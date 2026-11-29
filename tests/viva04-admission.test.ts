import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { digest, installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { createObserverAdmission } from "../apps/server/src/engine/observer/admission.ts";
import { createObserverEgressPolicy } from "../apps/server/src/engine/observer/egress-policy.ts";

test("Observer accounts for successful, cancelled and revoked dispatches without storing content", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const request = { tenantId: "tenant", actorId: "actor", policyRevision: "policy", payloadDigest: digest("synthetic") };
    const consent = { id: digest([request.tenantId, request.actorId]), tenantId: request.tenantId, actorId: request.actorId,
      policyRevision: request.policyRevision, provider: "google", purpose: "observer",
      enabled: true, expiresAt: new Date(Date.now() + 60_000).toISOString() };
    const putConsent = (enabled: boolean) => db.put(request.tenantId, "observer-egress-consent", { ...consent, enabled });
    const admission = createObserverAdmission(db, createObserverEgressPolicy(db, async () => {}), { capacity: 2, dailyLimit: 10 });
    const active = new AbortController();
    await assert.rejects(admission.run(request, async () => assert.fail("unexpected dispatch"), active.signal), /OBSERVER_EGRESS_DENIED/);
    await putConsent(true);
    assert.equal(await admission.run(request, async () => "private synthetic answer", active.signal), "private synthetic answer");
    await assert.rejects(admission.run(request, async () => {
      await putConsent(false);
      return "withheld answer";
    }, active.signal), /OBSERVER_EGRESS_DENIED/);
    await putConsent(true);
    const cancelled = new AbortController();
    let release!: () => void;
    let started!: () => void;
    const dispatched = new Promise<void>(resolve => { started = resolve; });
    const pending = admission.run(request, async () => {
      started();
      await new Promise<void>(resolve => { release = resolve; });
      return "late answer";
    }, cancelled.signal);
    try {
      await dispatched;
      cancelled.abort();
      await assert.rejects(pending, /INFERENCE_CANCELLED/);
      const records = await db.list<{ state: string; finishedAt: string }>(request.tenantId, "observer-egress-admission");
      assert.deepEqual(records.map(record => record.state).sort(), ["outcome_unknown", "provider_completed", "response_withheld"]);
      assert.ok(records.every(record => Number.isFinite(Date.parse(record.finishedAt))));
      assert.ok(!JSON.stringify(records).includes("answer"));
    } finally {
      release?.();
    }
  } finally {
    await db.close();
  }
});
