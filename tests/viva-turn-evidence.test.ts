import assert from "node:assert/strict";
import { test } from "node:test";
import { businessEffectState } from "../apps/server/src/engine/cognition/v2/business-receipts.ts";
test("provider acceptance, missing evidence and timeout are never confirmed effects",()=>{
  assert.equal(businessEffectState("accepted","accepted"),"accepted_unconfirmed");
  assert.equal(businessEffectState("done","confirmed"),"adapter_confirmed");
  assert.equal(businessEffectState("done"),"uncertain");
  assert.equal(businessEffectState("done","unknown"),"uncertain");
  assert.equal(businessEffectState("failed","unknown"),"uncertain");
  assert.equal(businessEffectState("outcome_unknown","confirmed"),"uncertain");
  assert.equal(businessEffectState("failed","not_dispatched"),"no_effect_declared");
  assert.equal(businessEffectState("claimed"),"pending");
});
