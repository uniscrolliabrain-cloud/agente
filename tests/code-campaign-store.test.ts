import assert from "node:assert/strict";
import { test } from "node:test";
import { CodeCampaignStore } from "../apps/server/src/engine/code-campaign-store.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import type { TenantScopedStore } from "../apps/server/src/db-tenant.ts";

test("campaign records are scoped, versioned and do not grant task authority", async () => {
  const rows = new Map<string, Record<string, unknown>>();
  const key = (owner: string, kind: string, id: string) => JSON.stringify([owner, kind, id]);
  const db = {
    async get(owner: string, kind: string, id: string) { return rows.get(key(owner, kind, id)) ?? null; },
    async list() { return []; },
    async insertIfAbsent(owner: string, kind: string, value: Record<string, unknown> & { id: string }) {
      const k = key(owner, kind, value.id);
      if (rows.has(k)) return null;
      rows.set(k, structuredClone(value)); return value;
    },
    async compareAndSwap(owner: string, kind: string, id: string, expected: Record<string, unknown>, patch: Record<string, unknown>) {
      const k = key(owner, kind, id), prior = rows.get(k);
      if (!prior || Object.entries(expected).some(([field, value]) => JSON.stringify(prior[field]) !== JSON.stringify(value))) return null;
      const next = { ...prior, ...patch }; rows.set(k, next); return next;
    },
  } as unknown as TenantScopedStore;
  const store = new CodeCampaignStore(db, "tenant-a", "actor-a");
  const scope = <T>(fn: () => T) => runInTenantScope({ tenantId: "tenant-a", actorId: "actor-a" }, fn);
  rows.set(key("actor-a", "projects", "p"), { id: "p", status: "active" });
  const input = { projectId: "p", name: "Recovery", objective: "Recover Code", repositoryId: "123", branch: "recovery", baseline: "a".repeat(40) };
  await scope(async () => {
    const campaign = await store.createCampaign(input, "request");
    assert.equal((await store.createCampaign(input, "request")).id, campaign.id);
    await assert.rejects(store.createCampaign({ ...input, objective: "changed" }, "request"), /IDEMPOTENCY_CONFLICT/);
    const turnInput = { campaignId: campaign.id, ordinal: 1, objective: "Test", expectedHead: input.baseline };
    await assert.rejects(store.planMacroturn(turnInput), /NOT_ACTIVE/);
    await store.setCampaignState(campaign.id, 1, "active");
    await assert.rejects(store.setCampaignState(campaign.id, 1, "paused"), /TRANSITION_DENIED/);
    const turn = await store.planMacroturn(turnInput);
    assert.equal((await store.planMacroturn(turnInput)).id, turn.id);
    await assert.rejects(store.linkTask(turn.id, "missing", 1), /TASK_BINDING_MISMATCH/);
    const task = { id: "task", tenantId: "tenant-a", assignedBy: "other", state: { projectId: "p", codeCampaignId: campaign.id, codeMacroturnId: turn.id } };
    rows.set(key("actor-a", "tasks", "task"), task);
    await assert.rejects(store.linkTask(turn.id, "task", 1), /TASK_BINDING_MISMATCH/);
    rows.set(key("actor-a", "tasks", "task"), { ...task, assignedBy: "actor-a" });
    assert.deepEqual((await store.linkTask(turn.id, "task", 1)).taskIds, ["task"]);
    await runInTenantScope({ tenantId: "tenant-b", actorId: "actor-a" }, async () => {
      await assert.rejects(store.getCampaign(campaign.id), /SCOPE_DENIED/);
    });
  });
});
