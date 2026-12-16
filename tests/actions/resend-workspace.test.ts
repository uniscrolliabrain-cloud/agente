import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { Hono } from "hono";
import { after, before, test } from "node:test";
import { ActionService } from "../../apps/server/src/actions.ts";
import { createStore, type Store } from "../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { resendDeliveryRoutes } from "../../apps/server/src/resend-delivery.ts";
import { AppError } from "../../apps/server/src/errors.ts";
import { createResendWorkspace } from "../../apps/server/src/resend-workspace.ts";
import { currentTenantScope, runInTenantScope } from "../../apps/server/src/tenant-scope.ts";

const owner = "founder";
const from = "ventas@example.com";
const grants = [{ tenantId: "company-a", principal: owner, from }];
const email = {
  kind: "email.send",
  data: { provider: "resend", to: ["alex@example.net"], subject: "Documentation", body: "Plain text <sample>" },
};
const scope = <T>(fn: () => T, tenantId = "company-a", actorId = owner) =>
  runInTenantScope({ tenantId, actorId }, fn);

let db: Store;
before(async () => { db = await createStore(); });
after(async () => { await db.close(); });

function fixture(status = 200) {
  const requests: { body: unknown; key: string | null }[] = [];
  let permitted = true;
  let approverActive = true;
  const scoped = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "default");
  const resend = createResendWorkspace({
    config: { mode: "live", resendApiKey: "fixture-key" },
    grants: JSON.stringify(grants),
    deliveryStore: scoped,
    files: { get: async () => assert.fail("No attachment"), bytes: async () => assert.fail("No attachment") },
    canPrepare: async () => permitted,
    fetch: async (target, init) => {
      assert.equal(target, "https://api.resend.com/emails");
      requests.push({ body: JSON.parse(String(init?.body)), key: new Headers(init?.headers).get("idempotency-key") });
      return Response.json({ id: "resend-message-id" }, { status });
    },
  });
  const actions = new ActionService(scoped, {
    resend,
    connected: async () => false,
    execute: async () => assert.fail("This action cannot use Google"),
    requireTypedEffect: true,
    requireExplicitApprover: true,
    authorizeEffect: async () => {
      if (!approverActive) throw Object.assign(new Error("Revoked"), { status: 403 });
    },
  });
  return { actions, scoped, requests, revokeGrant: () => { permitted = false; }, revokeApprover: () => { approverActive = false; } };
}

test("Resend executes once after review and records acceptance separately from delivery", async () => {
  const { actions, requests } = fixture();
  await scope(async () => {
    const proposal = await actions.propose(owner, { ...email, data: { ...email.data, from: "forged@example.net" } });
    assert.equal(proposal.account, from);
    assert.equal(proposal.provider, "resend");
    assert.equal(proposal.status, "awaiting_review");
    assert.equal(requests.length, 0);
    const results = await Promise.allSettled([
      actions.decide(owner, proposal.id, proposal.hash, "approve", owner),
      actions.decide(owner, proposal.id, proposal.hash, "approve", owner),
    ]);
    const accepted = results.find((result) => result.status === "fulfilled" && result.value.status === "succeeded");
    assert.ok(accepted?.status === "fulfilled");
    assert.deepEqual(accepted.value.effectReceipt, {
      mode: "live", state: "accepted", summary: "Resend accepted message · resend-message-id",
      evidence: { family: "resend", messageId: "resend-message-id" },
    });
    assert.equal(requests.length, 1);
    assert.match(requests[0]!.key ?? "", /^action\/[a-f0-9]{64}$/);
    assert.deepEqual(requests[0]!.body, {
      from, to: email.data.to, subject: email.data.subject, text: email.data.body,
      tags: [
        { name: "agntia_tenant", value: Buffer.from("company-a").toString("base64url") },
        { name: "agntia_dispatch", value: requests[0]!.key?.slice("action/".length) },
      ],
    });
  });
});

test("sender binding rejects the wrong tenant, actor, provider swap and Gmail replies", async () => {
  const { actions, requests } = fixture();
  await assert.rejects(actions.propose(owner, email), /authorized company sender/);
  await assert.rejects(scope(() => actions.propose(owner, email), "company-b"), /authorized company sender/);
  await assert.rejects(scope(() => actions.propose(owner, email), "company-a", "another-human"), /authorized company sender/);
  await scope(async () => {
    await assert.rejects(actions.propose(owner, { ...email, data: { ...email.data, threadId: "gmail-thread" } }), /original mailbox/);
    const proposal = await actions.propose(owner, email);
    await assert.rejects(actions.edit(owner, proposal.id, { ...email.data, provider: "google" }, proposal.hash), /change the email provider/);
  });
  assert.equal(requests.length, 0);
});

test("a revoked sender grant or approver prevents dispatch", async () => {
  const sender = fixture();
  const approver = fixture();
  await scope(async () => {
    const first = await sender.actions.propose(owner, email);
    sender.revokeGrant();
    await assert.rejects(sender.actions.decide(owner, first.id, first.hash, "approve", owner), /connection changed/);
    const second = await approver.actions.propose(owner, email);
    approver.revokeApprover();
    const denied = await approver.actions.decide(owner, second.id, second.hash, "approve", owner);
    assert.equal(denied.status, "failed");
    assert.equal(sender.requests.length + approver.requests.length, 0);
  });
});

test("an ambiguous Resend response requires reconciliation and cannot be retried", async () => {
  const { actions, requests } = fixture(409);
  await scope(async () => {
    const proposal = await actions.propose(owner, email);
    const result = await actions.decide(owner, proposal.id, proposal.hash, "approve", owner);
    assert.equal(result.status, "outcome_unknown");
    await assert.rejects(actions.retry(owner, proposal.id), /retry|reconcile/i);
    assert.equal(requests.length, 1);
  });
});


test("signed Resend events bind to the accepted email and stay inside their company", async () => {
  const { actions, scoped, requests } = fixture();
  const secret = Buffer.from("test webhook fixture with sufficient bytes");
  const webhook = new Hono();
  webhook.onError((error, c) => c.body(null, error instanceof AppError ? error.status : 500));
  webhook.route("/api/resend", resendDeliveryRoutes(scoped, `whsec_${secret.toString("base64")}`));
  const action = await scope(async () => {
    const proposal = await actions.propose(owner, email);
    return actions.decide(owner, proposal.id, proposal.hash, "approve", owner);
  });
  const event = {
    type: "email.delivered", created_at: new Date().toISOString(), data: {
      email_id: "resend-message-id", to: email.data.to, tags: {
        agntia_tenant: Buffer.from("company-a").toString("base64url"),
        agntia_dispatch: requests[0]!.key?.slice("action/".length),
      },
    },
  };
  const send = async (data: typeof event.data, opts: { valid?: boolean; old?: boolean; id?: string } = {}) => {
    const id = opts.id ?? "msg_fixture";
    const at = String(Math.floor(Date.now() / 1000) - (opts.old ? 600 : 0));
    const body = JSON.stringify({ ...event, data });
    const signature = createHmac("sha256", secret).update(`${id}.${at}.${body}`).digest("base64");
    return webhook.request("/api/resend/webhook", {
      method: "POST", body, headers: {
        "svix-id": id, "svix-timestamp": at, "svix-signature": `v1,${opts.valid === false ? "bad" : signature}`,
      },
    });
  };
  assert.equal((await send(event.data, { valid: false })).status, 401);
  assert.equal((await send(event.data, { old: true })).status, 401);
  const wrongTenant = { ...event.data.tags, agntia_tenant: Buffer.from("company-b").toString("base64url") };
  assert.equal((await send({ ...event.data, tags: wrongTenant })).status, 204);
  assert.equal((await send({ ...event.data, email_id: "other-message" })).status, 204);
  assert.equal((await send(event.data)).status, 204);
  assert.equal((await send(event.data)).status, 204);
  const records = await scope(() => scoped.list<{ actionId: string; state: string }>(owner, "resend-delivery-event"));
  assert.equal(records.length, 1);
  assert.equal(records[0]!.actionId, action.id);
  assert.equal(records[0]!.state, "email.delivered");
  assert.equal((await scope(() => scoped.list(owner, "resend-delivery-event"), "company-b")).length, 0);
});
