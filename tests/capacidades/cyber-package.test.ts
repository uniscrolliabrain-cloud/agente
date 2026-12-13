import assert from "node:assert/strict";
import { test } from "node:test";
import { createCyberCapabilityPackage, installCyberCapabilityPackage } from "../../apps/server/src/engine/capabilities/cyber-package.ts";
import { validateCapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import type { SecurityIdentity } from "../../apps/server/src/engine/security-v2/contracts.ts";
import type { CapabilityExecutionContext } from "../../packages/domain/src/capability-package.ts";

test("C8 cyber retains closed input, tenant binding and delegation evidence", async () => {
  let calls = 0;
  let identity: SecurityIdentity = {tenantId:"a",actorId:"owner",agentId:"pedro",policyRevision:"1"};
  const pkg = createCyberCapabilityPackage({
    async read(id, request) {
      calls++;
      assert.equal(id.tenantId,"a");
      assert.deepEqual(request,{capability:"assets.read"});
      return {schemaVersion:"2.0",tenantId:id.tenantId,actorId:id.actorId,capability:"assets.read",
        delegationId:"a".repeat(32),resourceId:"b".repeat(32),items:[],coverage:"not_reported",securityGuarantee:false};
    },
  }, async () => identity);
  const validated = validateCapabilityPackage(pkg);
  assert.equal(validated.capabilities.length,3);
  assert.ok(validated.capabilities.every(c => c.requiresApproval && !c.retryable && c.idempotency === "at-most-once"));
  const ctx: CapabilityExecutionContext = {tenantId:"a",actorId:"owner",idempotencyKey:"claim-1",signal:new AbortController().signal};
  const execute = pkg.executors["security.assets.read"];
  await assert.rejects(execute({token:"forged"},ctx));
  await assert.rejects(execute({}, {...ctx,idempotencyKey:""}), /SECURITY_CLAIM_REQUIRED/);
  identity = {...identity,tenantId:"b"};
  await assert.rejects(execute({},ctx), /SECURITY_IDENTITY_MISMATCH/);
  identity = {...identity,tenantId:"a"};
  await assert.rejects(execute({}, {...ctx,signal:AbortSignal.abort()}));
  assert.equal(calls,0);
  assert.equal((await execute({},ctx)).externalRef,"a".repeat(32));
  assert.equal(calls,1);
});

import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";

test("AG1 installation verifies artifact before atomic publication", async () => {
  const registry = new CapabilityRegistry();
  const executors = new Map<string, ToolExecutor>();
  const target = {registry, executors};
  const bridge = {async read(): Promise<never> { throw Error("unexpected dispatch"); }};
  const identity = async (): Promise<SecurityIdentity> => {
    throw Error("installation must not resolve tenant identity");
  };
  const manifest = createCyberCapabilityPackage(bridge, identity).manifest;
  const pin = {packageName:manifest.packageName, version:manifest.version,
    origin:manifest.origin, manifestDigest:digest(manifest), artifactDigest:"a".repeat(64)};
  await assert.rejects(installCyberCapabilityPackage(target, {...pin, artifactDigest:undefined},
    bridge, identity, () => pin.artifactDigest), /CYBER_ARTIFACT_VERIFICATION_REQUIRED/);
  await assert.rejects(installCyberCapabilityPackage(target, pin, bridge, identity,
    () => "b".repeat(64)), /PACKAGE_ARTIFACT_UNVERIFIED/);
  assert.equal((await registry.list()).length, 0);
  assert.equal(executors.size, 0);
  const expected = ["security.assets.read", "security.findings.read", "security.jobs.read"];
  assert.deepEqual(await installCyberCapabilityPackage(target, pin, bridge, identity,
    () => pin.artifactDigest), expected);
  assert.deepEqual((await registry.list()).map(c => c.id).sort(), expected);
  assert.deepEqual([...executors.keys()].sort(), expected);
  await assert.rejects(installCyberCapabilityPackage(target, pin, bridge, identity,
    () => pin.artifactDigest), /PACKAGE_EXECUTOR_COLLISION/);
  assert.equal((await registry.list()).length, 3);
  assert.equal(executors.size, 3);
});

test("AG1 installation leaves registry unchanged on a pre-existing contract collision", async () => {
  const registry = new CapabilityRegistry();
  const executors = new Map<string, ToolExecutor>();
  const bridge = {async read(): Promise<never> { throw Error("unexpected dispatch"); }};
  const identity = async (): Promise<SecurityIdentity> => { throw Error("unexpected identity"); };
  const manifest = createCyberCapabilityPackage(bridge, identity).manifest;
  registry.register(manifest.capabilities[1]);
  const before = await registry.list();
  const pin = {packageName:manifest.packageName, version:manifest.version,
    origin:manifest.origin, manifestDigest:digest(manifest), artifactDigest:"a".repeat(64)};
  await assert.rejects(installCyberCapabilityPackage({registry, executors}, pin, bridge, identity,
    () => pin.artifactDigest), /PACKAGE_CAPABILITY_COLLISION/);
  assert.deepEqual(await registry.list(), before);
  assert.equal(executors.size, 0);
});
