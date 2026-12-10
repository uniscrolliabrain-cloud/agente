// Campaign core-20 aspect 03, PS-03 (R06; aspecto 01 R04): un resultado del
// proveedor que llega tarde no sobrescribe el estado que puso la conciliación;
// queda como evidencia reconciliable, sin reenvío.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ActionService } from "../../apps/server/src/actions.ts";
import { createStore } from "../../apps/server/src/db.ts";
import type { ActionProposal } from "../../packages/domain/src/index.ts";
import type { ActionDispatchIntent } from "../../apps/server/src/actions.ts";

const email = {
  kind: "email.send" as const,
  data: { to: ["ana@example.com"], subject: "Propuesta", body: "Adjunto.", cc: [], bcc: [], attachmentIds: [] },
};

test("R06: a late provider result does not overwrite a human resolution", async () => {
  const db = await createStore();
  try {
    let release!: () => void;
    const gate = new Promise<void>((r) => { release = r; });
    let entered!: () => void;
    const inside = new Promise<void>((r) => { entered = r; });
    let sends = 0;
    const svc = new ActionService(db, {
      execute: async () => { sends++; entered(); await gate; return "sent"; },
      connected: async () => true,
    });
    const proposal = await svc.propose("settle-owner", email);
    const decided = svc.decide("settle-owner", proposal.id, proposal.hash, "approve", "approver");
    await inside;
    // Recovery marks the stuck dispatch unknown, then a human reconciles it as not sent.
    const intent = await db.get<ActionDispatchIntent>("settle-owner", "action-dispatch", proposal.id);
    await db.put("settle-owner", "action-dispatch", { ...intent!, decidedAt: "2001-01-01T00:00:00Z", leaseExpiresAt: "2001-01-01T00:00:00Z" });
    await svc.reconcileDispatchIntents();
    const unknown = await db.get<ActionProposal>("settle-owner", "actions", proposal.id);
    assert.equal(unknown?.status, "outcome_unknown");
    await db.put("settle-owner", "actions", { ...unknown!, status: "failed", reconciliationRequired: false,
      error: "Reconciled by a human: provider shows no message" } as ActionProposal);
    release();
    await decided;
    const final = await db.get<ActionProposal & { lateEffect?: { status: string } }>("settle-owner", "actions", proposal.id);
    assert.equal(final?.status, "failed", "the human resolution stands");
    assert.equal(final?.lateEffect?.status, "succeeded", "the late provider result is kept as evidence to review");
    assert.equal(sends, 1, "no second dispatch");
  } finally { await db.close(); }
});

test("R06: the normal path still settles the action it dispatched", async () => {
  const db = await createStore();
  try {
    const svc = new ActionService(db, { execute: async () => "sent", connected: async () => true });
    const proposal = await svc.propose("settle-owner-2", email);
    const done = await svc.decide("settle-owner-2", proposal.id, proposal.hash, "approve", "approver");
    assert.equal(done.status, "succeeded");
    assert.equal((await db.get<ActionProposal>("settle-owner-2", "actions", proposal.id))?.status, "succeeded");
  } finally { await db.close(); }
});

  
// B01 CORE01 R04: status + content hash do not identify a dispatch attempt.
// Simulate replacement of an expired intent by another worker. No second
// provider call is started; this isolates the stale-result settlement fence.
test("B01 R04: stale provider result cannot settle a replacement dispatch intent", async () => {
  const db = await createStore();
  const owner = "settle-b01-owner";
  let release!: () => void;
  let entered!: () => void;
  const gate = new Promise<void>(r => { release = r; });
  const inside = new Promise<void>(r => { entered = r; });
  let sends = 0;
  let decided: Promise<ActionProposal> | undefined;
  try {
    const svc = new ActionService(db, {
      connected: async () => true,
      execute: async () => { sends++; entered(); await gate; return "old attempt sent"; },
    });
    const proposal = await svc.propose(owner, email);
    decided = svc.decide(owner, proposal.id, proposal.hash, "approve", "approver");
    await Promise.race([
      inside,
      decided.then(() => { throw new Error("dispatch did not enter provider"); }),
    ]);
    const intent = await db.get<ActionDispatchIntent>(owner, "action-dispatch", proposal.id);
    assert.ok(intent?.workerId);
    assert.ok(intent.attemptId, "admitted attempts have their own durable identity");
    // Expired attempt is first reconciled via the existing recovery path.
    await db.put(owner, "action-dispatch", {
      ...intent, decidedAt: "2001-01-01T00:00:00Z", leaseExpiresAt: "2001-01-01T00:00:00Z",
    });
    await svc.reconcileDispatchIntents();
    const unknown = await db.get<ActionProposal>(owner, "actions", proposal.id);
    assert.equal(unknown?.status, "outcome_unknown");
    assert.ok(unknown);
    // Fixture of a separately admitted replacement after human resolution.
    // The test does not authorize or perform another external effect.
    const replacement = {
      ...intent, status: "pending" as const, workerId: "replacement-worker",
      attemptId: "replacement-attempt",
      decidedAt: new Date().toISOString(),
      leaseExpiresAt: new Date(Date.now() + 300000).toISOString(),
    };
    await db.transaction(async () => {
      await db.put(owner, "actions", { ...unknown, status: "executing" });
      await db.put(owner, "action-dispatch", replacement);
    });
    release();
    await decided;
    const final = await db.get<ActionProposal>(owner, "actions", proposal.id);
    const currentIntent = await db.get<ActionDispatchIntent>(owner, "action-dispatch", proposal.id);
    assert.equal(final?.status, "executing", "old receipt cannot settle a newer attempt");
    assert.equal(currentIntent?.status, "pending", "replacement intent must not be closed");
    assert.equal(currentIntent?.workerId, replacement.workerId);
    assert.equal(currentIntent?.attemptId, replacement.attemptId);
    const evidence = (final as ActionProposal & { lateEffect?: { attemptId: string; status: string } })?.lateEffect;
    assert.equal(evidence?.attemptId, intent.attemptId);
    assert.equal(evidence?.status, "succeeded");
    assert.equal(sends, 1);
  } finally {
    release();
    if (decided) await decided.catch(() => {});
    await db.close();
  }
});
