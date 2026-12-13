import assert from "node:assert/strict";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { createStore } from "../../apps/server/src/db.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import { createMarketingCapabilityPackage } from "../../apps/server/src/engine/capabilities/marketing-package.ts";
import { CapabilityRunner } from "../../apps/server/src/engine/execution/capability-runner.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { ExecutionContext, PlanStep } from "../../packages/domain/src/index.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";

const installedSdkEntry = process.env.AG8_MARKETING_SDK_ENTRY;
for (const mode of ["synthetic", "installed"] as const) test(`AG8 C8 governed runner receipt: ${mode}`, {skip: mode === "installed" && !installedSdkEntry}, async () => {
  const db = await createStore();
  try {
    const registry = new CapabilityRegistry();
    const executors = new Map<string, ToolExecutor>();
    const input = { snapshotRef:"snap-1", criteriaRef:"rule-1", revision:"rev-1" };
    const ctx: ExecutionContext = {tenantId:"ag8-test-a",owner:"owner",actorId:"actor",roleId:"role",role:"agent",requestId:"req",taskId:"task",approvalId:"approval"};
    let calls=0, allowed=true;
    const sdk = mode === "installed" ? await import(pathToFileURL(installedSdkEntry!).href) as {segmentAuthorizedSnapshot:(payload:unknown)=>unknown} : undefined;
    if (sdk && typeof sdk.segmentAuthorizedSnapshot !== "function") throw Error("AG8_INSTALLED_SDK_INVALID");
    const pkg=createMarketingCapabilityPackage({segmentAuthorizedSnapshot:(payload)=>{calls++;return sdk ? sdk.segmentAuthorizedSnapshot(payload) : {eligibleRefs:["synthetic-a"]};}},{
      resolve:async(c,i)=>({...i,tenantId:c.tenantId,actorId:c.actorId,payload:{...i,rule:{purpose:"marketing",channel:"email"},contacts:[{subjectRef:"synthetic-a",country:"ES",locale:"es",lifecycleStage:"lead",interestTopic:"software",engagedDays:0,isBusiness:true,consent:{marketing:true},suppressed:false}]}}),
      current:async()=>allowed,
    });
    const contract=pkg.manifest.capabilities[0]!;
    const pin={packageName:pkg.manifest.packageName,version:pkg.manifest.version,origin:pkg.manifest.origin,manifestDigest:digest(pkg.manifest)};
    await installCapabilityPackages({registry,executors},[pin],[pkg]);
    await db.put(ctx.owner,"actions",{id:"approval",tenantId:ctx.tenantId,status:"executing",taskId:ctx.taskId,principal:ctx.actorId,capabilityId:contract.id,kind:"marketing.segment",data:input,hash:digest(input),revision:"rev-1",expiresAt:new Date(Date.now()+60000).toISOString()});
    const runner=new CapabilityRunner(registry,executors,{canExecuteTool:async()=>({allowed}),canExecuteAction:async()=>({allowed})},async()=>({id:"role",name:"Role",active:true} as never),db,"governed_v2");
    const step:PlanStep={id:"segment",title:"Segment",capabilityId:contract.id,inputs:{kind:"marketing.segment",data:input},dependsOn:[],status:"pending"};
    const options={expectedContractDigest:digest(contract),beforeDispatch:async()=>{}};
    const receipt=await runner.runWithResult(ctx,step,options);
    assert.equal(receipt.outcome,"confirmed");
    assert.deepEqual((receipt.value as {eligibleRefs:string[]}).eligibleRefs,["synthetic-a"]);
    assert.deepEqual(await runner.runWithResult(ctx,step,options),receipt);
    assert.equal(calls,1);
    await assert.rejects(runner.runWithResult({...ctx,tenantId:"ag8-test-b"},step,options),/approval tenant mismatch/);
    allowed=false;
    await assert.rejects(runner.runWithResult(ctx,step,options),/authz denied/);
    assert.equal(calls,1);
  } finally {await db.close();}
});
