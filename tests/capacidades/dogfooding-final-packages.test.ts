import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { AgntiaClient } from "@agntia/video";
import { buildCapabilityInstallations, installCapabilityBatch, type ChildCapabilityPorts } from "../../apps/server/src/capability-installations.ts";
import { childReleaseArchives, createFinalChildPackage, type FinalChildName } from "../../apps/server/src/engine/capabilities/final-child-packages.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { createVideoCapabilityPackage } from "../../apps/server/src/engine/capabilities/video-package.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";
import { VideoSdkBridge } from "../../apps/server/src/engine/video-v2/sdk-adapter.ts";
import { validateCapabilityPackage, type CapabilityPackage } from "../../packages/domain/src/capability-package.ts";

const fail = (): never => { throw Error("No host I/O during installation"); };
const ports: ChildCapabilityPorts = {
  brandingSnapshot: fail,
  marketingC8: { snapshots: { resolveAuthorizedSnapshot: fail }, reads: { resolveClient: fail } },
  redesC8: { resolveHealth: fail, currentHealth: fail, resolvePreparation: fail, currentPreparation: fail },
  clientesPg: { store: { withTenant: fail }, authority: { authorizeCaseRead: fail, opening: { resolve: fail } } },
};

function pinFor(pkg: CapabilityPackage, archive: string) {
  const { manifest } = validateCapabilityPackage(pkg);
  return {
    packageName: manifest.packageName, version: manifest.version, origin: manifest.origin, manifestDigest: digest(manifest),
    artifactDigest: createHash("sha256").update(readFileSync(`vendor/dogfooding-02/${archive}`)).digest("hex"),
  };
}

const principal = { tenantId: "tenant-a", owner: "owner-a", actorId: "actor-a", role: "agent" as const,
  requestId: "request", taskId: "task", roleId: "auditor" };

test("resolved tarballs install the full C8 candidate set atomically through the common bootstrap", async () => {
  const expected = new Map<string, number>([["@agntia/ciberseguridad", 4], ["@agntia/motion", 13], ["agntia-clientes", 4],
    ["@agntia-branding/domain", 1], ["@agntia/marketing-sdk", 4], ["agntia-redes", 2]]);
  const pins = [];
  for (const [name, archive] of Object.entries(childReleaseArchives)) {
    const pkg = await createFinalChildPackage(name as FinalChildName, ports);
    assert.equal(pkg.manifest.capabilities.length, expected.get(name));
    pins.push(pinFor(pkg, archive));
  }
  const registry = new CapabilityRegistry();
  const executors = new Map<string, ToolExecutor>();
  const evidence: import("../../apps/server/src/capability-installations.ts").InstalledCapabilityEvidence[] = [];
  const installed = await installCapabilityBatch({ registry, executors, ...ports }, buildCapabilityInstallations(JSON.stringify(pins)), undefined, evidence);
  assert.equal(installed.length, 28);
  assert.equal(executors.size, 28);
  assert.equal(evidence.length, 28);
  assert.ok(evidence.every(({ state, pin }) => state === "installed" && Boolean(pin?.artifactDigest)));
  const id = "security.configuration.evaluate";
  const result = await executors.get(id)!.run(principal, id, {
    schema_version: 1, mfa_required: null, tls_required: true, public_admin_access: false, audit_logging_enabled: true, backups_encrypted: true,
  });
  assert.equal((result as { outcome: string }).outcome, "confirmed");
  assert.equal((result as { value: { security_guarantee: boolean } }).value.security_guarantee, false);
});

test("archive integrity and required host failures leave the target empty", async () => {
  const cyber = "@agntia/ciberseguridad";
  const brand = "@agntia-branding/domain";
  const bad = { ...pinFor(await createFinalChildPackage(cyber, ports), childReleaseArchives[cyber]), artifactDigest: "a".repeat(64) };
  const valid = pinFor(await createFinalChildPackage(brand, ports), childReleaseArchives[brand]);
  const registry = new CapabilityRegistry(), executors = new Map<string, ToolExecutor>();
  await assert.rejects(installCapabilityBatch({ registry, executors }, buildCapabilityInstallations(JSON.stringify([bad]))), /CHILD_ARTIFACT_UNVERIFIED/);
  await assert.rejects(installCapabilityBatch({ registry, executors }, buildCapabilityInstallations(JSON.stringify([valid]))), /BRANDING_APPROVED_SNAPSHOT_REQUIRED/);
  assert.equal(executors.size, 0);
  assert.deepEqual(await registry.list(), []);
});

test("Video SDK receives the revision and the same operation ID for the same claim", async () => {
  const projectId = "a".repeat(32);
  const operations: string[] = [];
  const client = new AgntiaClient({ baseUrl: "https://video.example.test", token: "f".repeat(40), fetch: async (target, options) => {
    const path = new URL(String(target)).pathname;
    if (path === "/api/parent/readiness") return Response.json({ ready: true, authentication_configured: true, offline: true, ffmpeg: true, storage_writable: true });
    if (path === `/api/projects/${projectId}`) return Response.json({ id: projectId, revision: 3, settings: { subtitles: "off" } });
    if (path === `/api/projects/${projectId}/jobs/${operations[0]}`) {
      return Response.json({ id: operations[0], project_id: projectId, kind: "preview", revision: 3, mode: "preview", status: "cancelled", outputs: [], message: "cancelled" });
    }
    assert.equal(path, `/api/projects/${projectId}/render`);
    const body = JSON.parse(String(options?.body));
    assert.equal(body.mode, "preview");
    assert.equal(body.revision, 3);
    assert.match(body.operation_id, /^[a-f0-9]{32}$/);
    operations.push(body.operation_id);
    return Response.json({ id: body.operation_id, project_id: projectId, revision: 3, mode: "preview", status: "queued", outputs: [] });
  }});
  const identity = { tenantId: principal.tenantId, actorId: principal.actorId };
  const bridge = new VideoSdkBridge(async () => ({ ...identity, projectId, client }));
  const pkg = createVideoCapabilityPackage(bridge, async () => identity);
  const execute = pkg.executors.video_preview!;
  const context = { ...identity, idempotencyKey: "claim-a", signal: new AbortController().signal };
  const first = await execute({ projectRef: "approved", revision: 3 }, context);
  const replay = await execute({ projectRef: "approved", revision: 3 }, context);
  assert.equal(first.outcome, "accepted");
  assert.deepEqual(first, replay);
  assert.equal(operations[0], operations[1]);
  assert.deepEqual(await bridge.reconcile(identity, { projectRef: "approved", revision: 3 }, context.idempotencyKey, context.signal), { status: "cancelled", outputs: [] });
  await assert.rejects(execute({ projectRef: "approved", revision: 2 }, context), /VIDEO_PROJECT_REVISION/);
  assert.equal(operations.length, 2);
});
