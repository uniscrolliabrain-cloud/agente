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

test("common bootstrap installs pinned IAMotion and real kernel operation leaves evidence", async t => {
  const keys = ["TENANT_CAPABILITY_BUNDLES","VIVA_DOMAIN_PUBLICATION_REQUIRED","CAPABILITY_RUNNER_PROFILE","IAMOTION_ASSET_GRANTS"] as const;
  const previous = keys.map(k=>process.env[k]);
  t.after(()=>keys.forEach((k,i)=>{if(previous[i]===undefined)delete process.env[k];else process.env[k]=previous[i];}));
  process.env.TENANT_CAPABILITY_BUNDLES="required";
  process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED="false";
  process.env.CAPABILITY_RUNNER_PROFILE="governed_v2";
  const {arrancar,EMPRESAS}=await import("./harness.ts");
  const {buildCapabilityInstallations}=await import("../../apps/server/src/capability-installations.ts");
  const {digest}=await import("../../apps/server/src/engine/cognition/v2/storage.ts");
  const {validateCapabilityPackage}=await import("../../packages/domain/src/capability-package.ts");
  const visualId="v_12345678-1234-4234-8234-123456789abc";
  const pkg=createIAMotionCapabilityPackage({composeBehaviors},async()=>undefined);
  const pin={packageName:pkg.manifest.packageName,version:pkg.manifest.version,origin:pkg.manifest.origin,
    manifestDigest:digest(validateCapabilityPackage(pkg).manifest),artifactDigest:"fe5814cf62ae64e03f18042eb5d55617d545d04f2abf017b6dd7202e9420e764"};
  const h=await arrancar({
    app:{capabilityInstallations:buildCapabilityInstallations(JSON.stringify([pin]))},
    preparar:async(db,email)=>{
      const users=await db.list<{id:string;data?:{email?:string};email?:string}>("system","users");
      const founder=users.find(u=>u.email===email||u.data?.email===email);
      assert.ok(founder,"synthetic founder identity");
      process.env.IAMOTION_ASSET_GRANTS=JSON.stringify([{identity:{tenantId:EMPRESAS.a,actorId:founder.id},
        asset:{tenantId:EMPRESAS.a,visualId,partIds:[],properties:["scale"],maxDurationMs:5000}}]);
    },
  });
  t.after(()=>h.cerrar());
  const cap=await h.server.agent.capabilities.get(IAMOTION_CAPABILITY);
  assert.ok(cap);
  const role="ejecutor-iamotion";
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`,"capability-bundles",{id:"active",tenantId:EMPRESAS.a,version:1,capabilityIds:[IAMOTION_CAPABILITY]});
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`,"agent-roles",{id:role,name:"IAMotion",sops:[],active:true,allowedTools:[IAMOTION_CAPABILITY],
    permissions:[{resource:"action",actions:["execute"]}],memories:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
  const input={assetId:visualId,specification:{mode:"serial",clips:[{spec:{
    schemaVersion:1,behaviorId:"breathe-1",visualId,target:{kind:"visual"},primitive:"breathe",trigger:"manual",state:"manual",
    tracks:[{property:"scale",unit:"ratio",keyframes:[{t:0,value:1,easing:"linear"},{t:1,value:1.05,easing:"ease-in-out"}]}],
    durationMs:1000,loop:false,reducedMotion:{kind:"static",at:0},bounds:{maxDurationMs:5000},evidenceIds:[],status:"proposed"
  }}]}};
  const decision=await h.json<{status:string;taskId:string}>("a","/api/operations",{method:"POST",body:{
    schemaVersion:2,id:"p-iamotion",surface:"tareas",rationale:"Compile motion",target:{kind:"capability",capabilityId:IAMOTION_CAPABILITY,contractDigest:digest(cap)},
    input,evidence:[],idempotencyKey:"iamotion-circuit-0001",executorRoleId:role}});
  assert.equal(decision.status,"accepted");
  const owner=`${EMPRESAS.a}:${h.ownerId}`;
  for(let i=0;i<6;i++)await h.server.agent.worker.tick();
  const task=await h.db.get<import("../../packages/domain/src/agent.ts").AgentTask>(owner,"tasks",decision.taskId);
  assert.equal(task?.status,"succeeded",task?.error??"");
  assert.equal(task?.evidence.length,1);
});
