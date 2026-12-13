import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { EventType } from "@ag-ui/core";
import { createStore } from "../apps/server/src/db.ts";
import { createApp } from "../apps/server/src/app.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";
import { record } from "./fixtures/cognition-v2/record.ts";
import type { SlowInput } from "../apps/server/src/engine/cognition/v2/slow.ts";

test("createApp mounts supplied JEV tenant policy into the existing Slow pipeline", async () => {
  const saved = { tenants: process.env.COGNITION_V2_TENANTS, key: process.env.JEV_OPENROUTER_API_KEY };
  process.env.COGNITION_V2_TENANTS = "A";
  process.env.JEV_OPENROUTER_API_KEY = "synthetic-jev-key";
  const db = await createStore(),
    dataDir = await mkdtemp(join(tmpdir(), "jev-app-"));
  let server: Awaited<ReturnType<typeof createApp>> | undefined,
    calls = 0;
  try {
    const config = testConfig({ dataDir });
    server = await createApp(db, config, {
      jevEgressPolicies: new Map([
        [
          "A",
          {
            authorize: async () => ({
              consentId: "synthetic-consent",
              revision: "1",
              expiresAt: "2099-01-01T00:00:00Z",
              maxDailyRequests: 5,
              maxInFlight: 1,
            }),
            minimize: async () => "MINIMIZED SYNTHETIC CANDIDATE",
          },
        ],
      ]),
      jevTransport: async (url, options) => {
        calls++;
        assert.equal(String(url), "https://openrouter.ai/api/alpha/decisions");
        assert.equal(new Headers(options?.headers).get("authorization"), "Bearer synthetic-jev-key");
        const request = JSON.parse(String(options?.body));
        assert.match(JSON.stringify(request), /MINIMIZED SYNTHETIC CANDIDATE/);
        assert.doesNotMatch(JSON.stringify(request), /PRIVATE JOURNAL FIXTURE|Possible risk/);
        return Response.json({
          model: request.model,
          answers: Object.fromEntries(
            Object.entries(request.questions).map(([name, question]) => {
              const choice = name === "family" ? "risk" : "unknown";
              return [
                name,
                {
                  type: "choice",
                  choice,
                  confidence: 0.8,
                  probabilities: Object.fromEntries(
                    Object.keys((question as { criteria: object }).criteria).map((key) => [
                      key,
                      Number(key === choice),
                    ]),
                  ),
                },
              ];
            }),
          ),
          usage: { input_tokens: 1, output_tokens: 1, cost: 0.00001 },
        });
      },
    });
    const user = await server.users.create({
      email: "jev@synthetic.invalid",
      password: "synthetic-password-long",
      name: "Synthetic",
      role: "admin",
    });
    await new TenantService(db, config).addMembership(user.id, "A", "member");
    const runtime = server.agent.cognitionV2!;
    const identity = await runtime.identity("A", user.id, user.id, "chat");
    const source = record("A", user.id, "synthetic-source");
    source.visibility.policyRevision = identity.policyRevision;
    await runtime.context.projections.apply(source, "1");
    runtime.provider.infer = async (input) => ({
      title: "Synthetic",
      body: "Possible risk",
      epistemic: "hypothesis",
      evidence: input.evidence,
    });
    const job = await runtime.slow.enqueue(
      { identity, prompt: "Assess fixture", evidence: [{ tenantId: "A", kind: "card", id: source.id, revision: 1 }] },
      "app-router",
    );
    await runtime.slow.tick("A");
    await runtime.projector.tick("A");
    const card = await runtime.context.resolve(identity, `slow:${job.id}`);
    assert.equal(calls, 1);
    assert.equal(card?.classification?.providerEvidence?.provider, "openrouter");
    assert.equal(card?.epistemic, "hypothesis");

    runtime.provider.stream = async (_request, _prompt, _lane, _signal, emit) => {
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "reply", delta: "Entendido" });
      return "Entendido";
    };
    await new Promise<void>((resolve, reject) => runInTenantScope({ tenantId: "A", actorId: user.id },
      () => runtime.chat(user.id, { threadId: "jev-thread", runId: "jev-turn", state: {}, context: [], tools: [],
        forwardedProps: {}, messages: [{ id: "human-message", role: "user", content: "PRIVATE JOURNAL FIXTURE" }] }))
      .subscribe({ error: reject, complete: resolve }));
    assert.equal(calls, 1, "Fast must not call JEV");
    assert.equal(await runtime.observeCompletedTurn("A", 60), true);
    await runtime.slow.tick("A");
    await runtime.projector.tick("A");
    const [journalJob] = await db.rawQuery<{ id: string; state: string; data: SlowInput; output_context_digest: string }>(
      "SELECT id,state,data,output_context_digest FROM cognition_v2_slow_jobs WHERE tenant=$1 AND data->'origin'->>'runId'=$2", ["A", "jev-turn"]);
    assert.equal(journalJob?.state, "completed");
    assert.equal(calls, 2);
    assert.equal((await runtime.context.resolve(identity, `slow:${journalJob.id}`))?.classification?.providerEvidence?.provider, "openrouter");
    assert.equal(await runtime.observeCompletedTurn("A", 60), false);
    assert.equal(await runtime.slow.tick("A"), false);
    assert.equal(calls, 2);
    const { origin, evidence } = journalJob.data;
    assert.ok(origin);
    const classification = { identity, evidence, operationId: "synthetic-recheck", contextDigest: journalJob.output_context_digest,
      ontologyId: "agntiapro.cards", ontologyVersion: "1.0.0" } as const;
    await assert.rejects(runtime.slow.classifier.classify("Possible risk", new AbortController().signal,
      { ...classification, origin: { ...origin, runId: "wrong-run" } }), /JEV_EGRESS_/);
    await runtime.context.projections.revoke("A", origin.inputEventId);
    await assert.rejects(runtime.slow.classifier.classify("Possible risk", new AbortController().signal,
      { ...classification, origin }), /JEV_EGRESS_/);
    assert.equal(calls, 2, "unbound or revoked evidence never reaches the provider");

    // Model a lost process after reservation. Recovery keeps the spent quota
    // and cannot attempt the provider request again.
    const [expired] = await db.rawQuery<{id:string}>(`UPDATE cognition_v2_egress_receipts
      SET state='reserved',expires_at='2000-01-01T00:00:00Z',result=NULL,result_digest=NULL
      WHERE tenant='A' AND id=(SELECT min(id) FROM cognition_v2_egress_receipts WHERE tenant='A') RETURNING id`);
    assert.equal(await runtime.slow.classifier.reconcileEgress?.("foreign"), 0);
    assert.equal(await runtime.slow.classifier.reconcileEgress?.("A"), 1);
    assert.equal(await runtime.slow.classifier.reconcileEgress?.("A"), 0);
    const [receipt] = await db.rawQuery<{state:string}>("SELECT state FROM cognition_v2_egress_receipts WHERE tenant=$1 AND id=$2", ["A", expired.id]);
    const [quota] = await db.rawQuery<{calls:number}>("SELECT calls FROM cognition_v2_egress_quotas WHERE tenant=$1", ["A"]);
    assert.equal(receipt.state, "uncertain");
    assert.equal(quota.calls, 2);
    assert.equal(calls, 2);
  } finally {
    await server?.agent.stop();
    await db.close();
    await rm(dataDir, { recursive: true, force: true });
    for (const [name, value] of [
      ["COGNITION_V2_TENANTS", saved.tenants],
      ["JEV_OPENROUTER_API_KEY", saved.key],
    ]) {
      if (value === undefined) delete process.env[name!];
      else process.env[name!] = value;
    }
  }
});
