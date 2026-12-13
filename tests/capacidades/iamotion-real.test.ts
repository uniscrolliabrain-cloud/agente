import { test } from "node:test";
import assert from "node:assert/strict";
import { composeBehaviors } from "@agntia/motion";
import { createIAMotionCapabilityPackage, IAMOTION_CAPABILITY } from "../../apps/server/src/engine/capabilities/iamotion-package.ts";
import { packageExecutorTool } from "../../apps/server/src/engine/capabilities/package-tools.ts";

test("installed IAMotion compiles real bounded motion timeline", async () => {
  const visualId = "v_12345678-1234-4234-8234-123456789abc";
  const pkg = createIAMotionCapabilityPackage({ composeBehaviors }, async (ctx, id) =>
    ctx.tenantId === "tenant-a" && ctx.actorId === "actor-a" && id === visualId
      ? { tenantId:ctx.tenantId, visualId, partIds:[], properties:["scale"], maxDurationMs:5000 }
      : undefined);
  const input = { assetId:visualId, specification:{ mode:"serial", clips:[{spec:{
    schemaVersion:1, behaviorId:"breathe-1", visualId, target:{kind:"visual"}, primitive:"breathe",
    trigger:"manual", state:"manual", tracks:[{property:"scale",unit:"ratio",keyframes:[
      {t:0,value:1,easing:"linear"},{t:1,value:1.05,easing:"ease-in-out"}]}],
    durationMs:1000,loop:false,reducedMotion:{kind:"static",at:0},bounds:{maxDurationMs:5000},
    evidenceIds:[],status:"proposed"
  }}]}};
  const ctx = {tenantId:"tenant-a",actorId:"actor-a",owner:"owner-a",requestId:"req-a",taskId:"task-a"} as Parameters<ReturnType<typeof packageExecutorTool>["run"]>[0];
  const tool = packageExecutorTool(pkg.executors[IAMOTION_CAPABILITY],pkg.manifest.capabilities[0]);
  const first = await tool.run(ctx,IAMOTION_CAPABILITY,input);
  const second = await tool.run(ctx,IAMOTION_CAPABILITY,input);
  assert.deepEqual(first,second);
  assert.ok(first && typeof first === "object" && "outcome" in first && "value" in first);
  assert.equal(first.outcome,"confirmed");
  assert.ok(first.value && typeof first.value === "object" && "durationMs" in first.value);
  assert.equal(first.value.durationMs,1000);
  await assert.rejects(tool.run({...ctx,tenantId:"tenant-b"},IAMOTION_CAPABILITY,input),/IAMOTION_ASSET_DENIED/);
});
