// B01 CORE01 R02/R03: deferred dispatch must honor durable approval evidence.
// Real ActionService + PGlite + StoreDeferredStore; provider simulated only.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ActionService } from "../../apps/server/src/actions.ts";
import { DeferredActions, StoreDeferredStore } from "../../apps/server/src/actions-deferred.ts";
import { createStore } from "../../apps/server/src/db.ts";
import type { ActionProposal, ApprovalRequest } from "../../packages/domain/src/index.ts";

const email = {
  kind: "email.send" as const,
  data: {
    to: ["fixture@example.com"], subject: "Reviewed content", body: "Reviewed body",
    cc: [], bcc: [], attachmentIds: [],
  },
};
type Scheduled = ActionProposal & {
  signers?: string[]; needed?: number; revision?: string; revisionVersion?: number;
};

test("B01 R02/R03: deferred dispatch verifies the original approval before any effect", async (t) => {
  const db = await createStore();
  t.after(() => db.close());
  const owner = "b01-owner", signer = "b01-original-signer";
  const deferredStore = new StoreDeferredStore(db);
  const deferred = new DeferredActions(deferredStore, async () => ({ executed: false }), () => {}, {
    windowMs: 0, dualAt: null,
  });
  const calls: unknown[] = [];
  const checked: string[][] = [];
  const service = new ActionService(db, {
    deferred,
    connected: async () => true,
    requireTypedEffect: true,
    expectedEffectMode: "sample",
    authorizeEffect: async (_owner, _proposal, approvers) => { checked.push([...approvers]); },
    execute: async (_owner, input) => {
      calls.push(input);
      return { mode: "sample", state: "simulated", summary: "Fixture effect" };
    },
  });
  const schedule = async (label: string) => {
    const p = await service.propose(owner, {
      ...email, data: { ...email.data, subject: label },
    });
    const scheduled = await service.decide(owner, p.id, p.hash, "approve", signer);
    assert.equal(scheduled.status, "scheduled");
    const approval = await db.get<ApprovalRequest>(owner, "approval-requests", p.id);
    assert.ok(approval);
    assert.equal(approval.decidedBy, signer);
    assert.equal(approval.payload.hash, p.hash);
    assert.deepEqual((await deferredStore.get(p.id))?.signers, [signer]);
    return { proposal: scheduled as Scheduled, approval };
  };
  const denied = async (id: string) => {
    const before = calls.length;
    const outcome = await service.dispatchScheduled(owner, id);
    assert.equal(outcome.executed, false, "unverified approval must not dispatch");
    assert.equal(calls.length, before, "zero provider calls on denial");
  };
  await t.test("unchanged review dispatches once using its actual signer", async () => {
    const { proposal } = await schedule("valid");
    const before = calls.length;
    const result = await service.dispatchScheduled(owner, proposal.id);
    assert.equal(result.executed, true, result.reason);
    assert.deepEqual(checked.at(-1), [signer]);
    assert.equal(calls.length, before + 1);
    assert.equal((await service.dispatchScheduled(owner, proposal.id)).executed, false);
    assert.equal(calls.length, before + 1);
  });
  await t.test("R02: absent signature evidence cannot fall back to owner", async () => {
    const { proposal } = await schedule("missing signers");
    await db.put(owner, "actions", { ...proposal, signers: [] });
    await db.remove(owner, "approval-requests", proposal.id);
    await db.remove("system", "deferred-actions", proposal.id);
    const before = checked.length;
    await denied(proposal.id);
    assert.ok(checked.slice(before).every(ids => !ids.includes(owner)));
  });
  await t.test("R02: a substituted signer is never treated as the original approver", async () => {
    const { proposal } = await schedule("substituted signer");
    await db.put(owner, "actions", { ...proposal, signers: ["b01-unrelated-signer"] });
    const before = checked.length, effects = calls.length;
    const outcome = await service.dispatchScheduled(owner, proposal.id);
    assert.ok(checked.slice(before).every(ids => !ids.includes("b01-unrelated-signer")));
    if (outcome.executed) {
      // Recovering the original signer from durable evidence is also safe.
      assert.deepEqual(checked.at(-1), [signer]);
      assert.equal(calls.length, effects + 1);
    } else assert.equal(calls.length, effects);
  });
  await t.test("R03: modified payload with unchanged review hash is denied", async () => {
    const { proposal } = await schedule("modified payload");
    await db.put(owner, "actions", {
      ...proposal, data: { ...email.data, subject: "Changed after approval" },
    });
    await denied(proposal.id);
  });
  await t.test("R03: altered durable approval hash cannot authorize the dispatch", async () => {
    const { proposal, approval } = await schedule("modified approval binding");
    await db.put(owner, "approval-requests", {
      ...approval, payload: { ...approval.payload, hash: "0".repeat(64) },
    });
    await denied(proposal.id);
  });
});
