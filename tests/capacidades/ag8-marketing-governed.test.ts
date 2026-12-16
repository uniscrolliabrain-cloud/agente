import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { buildCapabilityInstallations, installCapabilityBatch } from "../../apps/server/src/capability-installations.ts";
import { createFinalChildPackage, childReleaseArchives } from "../../apps/server/src/engine/capabilities/final-child-packages.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import { createMarketingCapabilityPackage } from "../../apps/server/src/engine/capabilities/marketing-package.ts";
import { CapabilityRunner } from "../../apps/server/src/engine/execution/capability-runner.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { ExecutionContext, PlanStep } from "../../packages/domain/src/index.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";

for (const mode of ["synthetic", "installed"] as const) test(`AG8 C8 governed runner receipt: ${mode}`, async () => {
  const db = await createStore();
  try {
    const registry = new CapabilityRegistry();
    const executors = new Map<string, ToolExecutor>();
    const input = { snapshotRef:"snap-1", criteriaRef:"rule-1", revision:"rev-1" };
    const ctx: ExecutionContext = {tenantId:"ag8-test-a",owner:"owner",actorId:"actor",roleId:"role",role:"agent",requestId:"req",taskId:"task",approvalId:"approval"};
    let calls=0, allowed=true;
    const projection = { ...input, rule: { purpose: "marketing", channel: "email" }, contacts: [
      {subjectRef:"synthetic-a",country:"ES",locale:"es",lifecycleStage:"lead",interestTopic:"software",engagedDays:0,isBusiness:true,consent:{marketing:true},suppressed:false},
    ] };
    const marketingC8 = { snapshots: { resolveAuthorizedSnapshot: async () => { calls++; return projection; } },
      reads: { resolveClient: async (): Promise<never> => { throw Error("No delegated HTTP call is expected"); } } };
    const packageName = "@agntia/marketing-sdk";
    const pkg = mode === "installed" ? await createFinalChildPackage(packageName, { marketingC8 })
      : createMarketingCapabilityPackage({ segmentAuthorizedSnapshot: () => { calls++; return { eligibleRefs: ["synthetic-a"] }; } }, {
          resolve: async (c, i) => ({ ...i, tenantId: c.tenantId, actorId: c.actorId, payload: projection }), current: async () => allowed,
        });
    const contract=pkg.manifest.capabilities[0]!;
    const pin={packageName:pkg.manifest.packageName,version:pkg.manifest.version,origin:pkg.manifest.origin,manifestDigest:digest(pkg.manifest)};
    if (mode === "installed") {
      const artifactDigest = createHash("sha256").update(readFileSync(`vendor/dogfooding-02/${childReleaseArchives[packageName]}`)).digest("hex");
      await installCapabilityBatch({ registry, executors, marketingC8 }, buildCapabilityInstallations(JSON.stringify([{ ...pin, artifactDigest }])));
    } else await installCapabilityPackages({ registry, executors }, [pin], [pkg]);
    await db.put(ctx.owner,"actions",{id:"approval",tenantId:ctx.tenantId,status:"executing",taskId:ctx.taskId,principal:ctx.actorId,capabilityId:contract.id,kind:"marketing.segment",data:input,hash:digest(input),revision:"rev-1",expiresAt:new Date(Date.now()+60000).toISOString()});
    const runner=new CapabilityRunner(registry,executors,{canExecuteTool:async()=>({allowed}),canExecuteAction:async()=>({allowed})},async()=>({id:"role",name:"Role",active:true} as never),db,"governed_v2");
    const step:PlanStep={id:"segment",title:"Segment",capabilityId:contract.id,inputs:{kind:"marketing.segment",data:input},dependsOn:[],status:"pending"};
    const options={expectedContractDigest:digest(contract),beforeDispatch:async()=>{}};
    const receipt=await runner.runWithResult(ctx,step,options);
    assert.equal(receipt.outcome,"confirmed");
    if (mode === "installed") {
      assert.equal((receipt.value as { metrics: { eligibleCount: number } }).metrics.eligibleCount, 1);
      assert.equal(Object.hasOwn(receipt.value as object, "eligibleRefs"), false);
    } else assert.deepEqual((receipt.value as { eligibleRefs: string[] }).eligibleRefs, ["synthetic-a"]);
    assert.deepEqual(await runner.runWithResult(ctx,step,options),receipt);
    assert.equal(calls,1);
    await assert.rejects(runner.runWithResult({...ctx,tenantId:"ag8-test-b"},step,options),/approval tenant mismatch/);
    allowed=false;
    await assert.rejects(runner.runWithResult(ctx,step,options),/authz denied/);
    assert.equal(calls,1);
  } finally {await db.close();}
});
