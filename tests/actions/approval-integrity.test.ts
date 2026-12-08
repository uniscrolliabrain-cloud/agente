// APPROVAL_INTEGRITY_TEST_V1 - lo aprobado es lo revisado, y la autoridad de
// quien aprobo se comprueba de nuevo justo antes del efecto.
// Campaign core-20, aspecto 01, PS-05.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { ActionService } from "../../apps/server/src/actions.ts";
import { DeferredActions, MemoryDeferredStore } from "../../apps/server/src/actions-deferred.ts";
import { createStore, type Store } from "../../apps/server/src/db.ts";
import type { ActionProposal } from "../../packages/domain/src/index.ts";

let db: Store;
before(async () => {
  db = await createStore();
});
after(async () => {
  await db.close();
});

const email = {
  kind: "email.send" as const,
  data: { to: ["sam@example.com"], subject: "Visit", body: "See attached.", cc: [], bcc: [], attachmentIds: [] },
};

function service(options: { revoked?: () => boolean; deferred?: DeferredActions } = {}) {
  const sent: unknown[] = [];
  const checked: string[][] = [];
  const svc = new ActionService(db, {
    execute: async (_owner, input) => {
      sent.push(input.data);
      return "sent";
    },
    connected: async () => true,
    authorizeEffect: async (_owner, _proposal, approvers) => {
      checked.push(approvers);
      if (options.revoked?.()) throw Object.assign(new Error("EFFECT_AUTHORITY_REVOKED"), { status: 403 });
    },
    ...(options.deferred ? { deferred: options.deferred } : {}),
  });
  return { svc, sent, checked };
}

test("editing validates the new content and moves the reviewed revision with it", async () => {
  const { svc, sent } = service();
  const proposal = await svc.propose("integrity-owner", email);
  await assert.rejects(svc.edit("integrity-owner", proposal.id, { to: "not-a-list" }, proposal.hash), /not valid/);
  const edited = await svc.edit(
    "integrity-owner",
    proposal.id,
    { ...email.data, subject: "Visit moved" },
    proposal.hash,
  );
  assert.notEqual((edited as { revision?: string }).revision, (proposal as { revision?: string }).revision);
  const done = await svc.decide("integrity-owner", proposal.id, edited.hash, "approve", "approver-1");
  assert.equal(done.status, "succeeded");
  assert.equal((sent[0] as { subject: string }).subject, "Visit moved");
});

test("content changed outside the review flow cannot be approved", async () => {
  const { svc, sent } = service();
  const proposal = await svc.propose("integrity-owner", email);
  const stored = await db.get<ActionProposal>("integrity-owner", "actions", proposal.id);
  assert.ok(stored);
  await db.put("integrity-owner", "actions", {
    ...stored,
    data: { ...email.data, to: ["attacker@example.com"] },
  } as ActionProposal);
  await assert.rejects(
    svc.decide("integrity-owner", proposal.id, proposal.hash, "approve", "approver-1"),
    /reviewed revision/,
  );
  assert.equal(sent.length, 0);
});

test("an approver whose authority is revoked before dispatch sends nothing", async () => {
  let revoked = false;
  const { svc, sent, checked } = service({ revoked: () => revoked });
  const proposal = await svc.propose("integrity-owner", email);
  revoked = true;
  const result = await svc.decide("integrity-owner", proposal.id, proposal.hash, "approve", "approver-2");
  assert.equal(result.status, "failed");
  assert.match(String(result.error), /EFFECT_AUTHORITY_REVOKED/);
  assert.equal(sent.length, 0);
  assert.deepEqual(checked.at(-1), ["approver-2"]);
});

test("a deferred action re-checks its signers when it is finally dispatched", async () => {
  let revoked = false;
  const deferred = new DeferredActions(
    new MemoryDeferredStore(),
    async () => {},
    () => {},
    { windowMs: 0, dualAt: null, now: () => 1000 },
  );
  const { svc, sent, checked } = service({ revoked: () => revoked, deferred });
  const proposal = await svc.propose("integrity-owner", email);
  const scheduled = await svc.decide("integrity-owner", proposal.id, proposal.hash, "approve", "signer-1");
  assert.equal(scheduled.status, "scheduled");
  revoked = true;
  const outcome = await svc.dispatchScheduled("integrity-owner", proposal.id);
  assert.equal(outcome.executed, false);
  assert.equal(sent.length, 0);
  assert.deepEqual(checked.at(-1), ["signer-1"]);
});

test("denying needs no effect authority", async () => {
  const { svc, checked } = service({ revoked: () => true });
  const proposal = await svc.propose("integrity-owner", email);
  assert.equal(
    (await svc.decide("integrity-owner", proposal.id, proposal.hash, "deny", "approver-3")).status,
    "denied",
  );
  assert.equal(checked.length, 0);
});
