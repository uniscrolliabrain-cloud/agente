import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { installCognitionV2, CognitiveProjectionStore } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { ContextServingFacade } from "../apps/server/src/engine/cognition/v2/context.ts";
import { openRouterJevFactory } from "../apps/server/src/engine/cognition/v2/jev-composition.ts";
import { RulesClassifier, type SemanticEvaluationContext } from "../apps/server/src/engine/cognition/v2/slow.ts";
import { classificationV2Schema } from "../packages/domain/src/cognition-v2.ts";
import { record } from "./fixtures/cognition-v2/record.ts";

test("DS AG11: same actor and source ID in two companies never share JEV consent", async () => {
  const db = await createStore();
  try {
    await installCognitionV2(db);
    const projections = new CognitiveProjectionStore(db);
    for (const tenant of ["A", "B"]) await projections.apply(record(tenant), "1");
    const context = new ContextServingFacade(projections, { authorize: async identity => identity.actorId === "alice" });
    let calls = 0, authorizations = 0;
    const classifier = openRouterJevFactory(new Map([["A", {
      authorize: async () => { authorizations++; return null; },
      minimize: async () => { throw Error("DENIED_CONSENT_MUST_NOT_MINIMIZE"); },
    }]]), { JEV_OPENROUTER_API_KEY: "synthetic-only" }, async () => {
      calls++; throw Error("UNEXPECTED_EXTERNAL_CALL");
    })(context);
    const scope = (tenantId: string): SemanticEvaluationContext => ({
      identity: { tenantId, actorId: "alice", owner: "alice", purpose: "chat", policyRevision: "1" },
      evidence: [{ tenantId, kind: "card", id: "card-1", revision: 1 }],
      operationId: "same-job", contextDigest: "same-context", ontologyId: "agntiapro.cards", ontologyVersion: "1.0.0",
    });
    const signal = new AbortController().signal;
    await assert.rejects(classifier.classify("risk?", signal, scope("A")), /DENIED/);
    assert.equal(authorizations, 1);
    // Current main's factory rejects missing policy; Slow uses local rules on rejection.
    // Accept the explicit local fallback as well if composition is recovered from CORE12.
    let local: unknown;
    try { local = await classifier.classify("risk?", signal, scope("B")); }
    catch (error) {
      assert.match(String(error), /JEV_EGRESS_DENIED/);
      local = await new RulesClassifier().classify("risk?");
    }
    const result = classificationV2Schema.parse(local);
    assert.equal(result.classifier, "rules");
    assert.equal(result.review, "proposed");
    assert.equal(result.uncertainty, 1);
    assert.equal(result.providerEvidence, undefined);
    assert.equal(authorizations, 1, "B must not consult A's consent");
    assert.equal(calls, 0);
    assert.equal((await db.rawQuery("SELECT id FROM cognition_v2_egress_receipts")).length, 0);
  } finally { await db.close(); }
});
