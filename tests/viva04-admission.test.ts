import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { digest, installCognitionV2 } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { createObserverAdmission } from "../apps/server/src/engine/observer/admission.ts";
import { createObserverEgressPolicy, observerConsentId } from "../apps/server/src/engine/observer/egress-policy.ts";

test("Observer accounts for successful, cancelled and revoked dispatches without storing content", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const scope = { tenantId: "tenant", actorId: "actor", policyRevision: "policy",
      corpus: { threadId: "thread", runId: "run", inputEventId: "event" } };
    const consent = { ...scope, id: observerConsentId(scope, "observer"), provider: "google", purpose: "observer",
      generation: "00000000-0000-4000-8000-000000000001", enabled: true,
      expiresAt: new Date(Date.now() + 60_000).toISOString() };
    const request = { ...scope, payloadDigest: digest("synthetic"), consentDigest: digest(consent) };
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

test("P03 Observer completion is downgraded if the final disclosure fence fails", async () => {
 const db=await createStore();
 try{
  await installCognitionV2(db);
  const scope={tenantId:"tenant",actorId:"actor",policyRevision:"policy",corpus:{threadId:"thread",runId:"run",inputEventId:"event"}};
  const consent={...scope,id:observerConsentId(scope,"observer"),provider:"google",purpose:"observer",generation:"00000000-0000-4000-8000-000000000001",enabled:true,expiresAt:new Date(Date.now()+60000).toISOString()};
  await db.put(scope.tenantId,"observer-egress-consent",consent);
  const request={...scope,payloadDigest:digest("fixture"),consentDigest:digest(consent)};
  const base=createObserverEgressPolicy(db,async()=>{});
  const admission=createObserverAdmission(db,{
   assertCurrent:base.assertCurrent,
   admit:async req=>{
    const finalize=await base.admit(req);
    return async state=>{
     await finalize(state);
     if(state==="provider_completed")await db.put(scope.tenantId,"observer-egress-consent",{...consent,enabled:false});
    };
   }
  },{capacity:1,dailyLimit:10});
  await assert.rejects(admission.run(request,async()=>"private fixture",new AbortController().signal),/OBSERVER_EGRESS_DENIED/);
  const records=await db.list<{state:string}>(scope.tenantId,"observer-egress-admission");
  assert.deepEqual(records.map(r=>r.state),["response_withheld"]);
  assert.ok(!JSON.stringify(records).includes("private fixture"));
 }finally{await db.close();}
});
