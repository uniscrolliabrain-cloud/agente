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
