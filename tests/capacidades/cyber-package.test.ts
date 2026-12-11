import assert from "node:assert/strict";
import { test } from "node:test";
import { createCyberCapabilityPackage } from "../../apps/server/src/engine/capabilities/cyber-package.ts";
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
