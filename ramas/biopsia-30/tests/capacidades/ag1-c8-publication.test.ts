import assert from "node:assert/strict";
import test from "node:test";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import type { CapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import { arrancar, EMPRESAS } from "./harness.ts";

test("C8: HTTP admission and worker enforce persisted tenant publication and revocation", async t => {
  const flags = {
    TENANT_CAPABILITY_BUNDLES: "required",
    VIVA_DOMAIN_PUBLICATION_REQUIRED: "false",
    CAPABILITY_RUNNER_PROFILE: "governed_v2",
  };
  for (const [key, value] of Object.entries(flags)) {
    const previous = process.env[key];
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
    process.env[key] = value;
  }
  const h = await arrancar();
  t.after(() => h.cerrar());
  const agent = h.server.agent;
  const id = "fixture.c8.note";
  const contract = capabilityContractSchema.parse({
    id, name: "Local note fixture", kind: "tool", risk: "low", idempotency: "idempotent",
    sideEffects: [{ kind: "write", target: "notes", reversible: true }],
  });
  const calls: string[] = [];
  const pkg: CapabilityPackage = {
    manifest: { packageName: "@fixture/note", version: "1.0.0", origin: "test", contractVersion: 1, capabilities: [contract] },
    executors: { [id]: async (_, context) => {
      calls.push(context.tenantId);
      return { output: { saved: true }, externalRef: "local-note" };
    } },
  };
  const { packageName, version, origin } = pkg.manifest;
  const pin = { packageName, version, origin, manifestDigest: digest(pkg.manifest) };
  const target = { registry: agent.capabilities, executors: agent.toolExecutors };
  const tampered = { ...pkg, manifest: { ...pkg.manifest, capabilities: [{ ...contract, risk: "high" as const }] } };
  await assert.rejects(installCapabilityPackages(target, [pin], [tampered]), /PACKAGE_DIGEST_MISMATCH/);
  assert.equal(await agent.capabilities.get(id), undefined);
  assert.equal(agent.toolExecutors.has(id), false);
  assert.deepEqual(await installCapabilityPackages(target, [pin], [pkg]), [id]);

  const publish = (tenantId: string, version: number, capabilityIds: string[]) =>
    h.db.put(`${tenantId}:${tenantId}`, "capability-bundles", { id: "active", tenantId, version, capabilityIds });
  const role = "c8-fixture";
  for (const tenantId of Object.values(EMPRESAS)) {
    await publish(tenantId, 1, []);
    const now = new Date().toISOString();
    await h.db.put(`${tenantId}:${tenantId}`, "agent-roles", {
      id: role, name: role, active: true, allowedTools: [id], sops: [], memories: [],
      permissions: [{ resource: "action", actions: ["execute"] }], createdAt: now, updatedAt: now,
    });
  }
  const propose = (tenant: "a" | "b", suffix: string) =>
    h.json<{ status: string; taskId?: string }>(tenant, "/api/operations", { method: "POST", body: {
      schemaVersion: 2, id: "p-" + suffix, surface: "test", rationale: "Ejecutar paquete local",
      target: { kind: "capability", capabilityId: id, contractDigest: digest(contract) },
      input: {}, evidence: [], idempotencyKey: "c8-publication-" + suffix, executorRoleId: role,
    } });
  assert.equal((await propose("a", "installed-only")).status, "denied");
  await publish(EMPRESAS.a, 2, [id]);
  assert.equal((await propose("b", "foreign")).status, "denied");
  const owner = `${EMPRESAS.a}:${h.ownerId}`;
  async function terminal(taskId: string) {
    for (let attempt = 0; attempt < 10; attempt++) {
      await agent.worker.tick();
      const task = await h.db.get<AgentTask>(owner, "tasks", taskId);
      if (task?.status === "succeeded" || task?.status === "failed") return task;
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    assert.fail("La operación no llegó a estado terminal");
  }
  const allowed = await propose("a", "published");
  assert.equal(allowed.status, "accepted");
  assert.ok(allowed.taskId);
  const done = await terminal(allowed.taskId);
  assert.equal(done.status, "succeeded", done.error ?? "");
  assert.match(done.evidence[0]?.excerpt ?? "", /local-note/);
  const pending = await propose("a", "before-revoke");
  assert.equal(pending.status, "accepted");
  assert.ok(pending.taskId);
  await publish(EMPRESAS.a, 3, []);
  const revoked = await terminal(pending.taskId);
  assert.equal(revoked.status, "failed");
  assert.equal(revoked.error, "Capability " + id + " not found");
  assert.equal((await propose("a", "after-revoke")).status, "denied");
  assert.deepEqual(calls, [EMPRESAS.a]);
  assert.deepEqual(await h.db.list(`${EMPRESAS.b}:${h.ownerId}`, "tasks"), []);
});
