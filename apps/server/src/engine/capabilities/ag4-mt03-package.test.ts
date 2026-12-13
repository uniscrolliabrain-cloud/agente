import { test } from "node:test";
import assert from "node:assert/strict";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import type { ExecutionContext } from "../../../../../packages/domain/src/index.ts";
import { digest } from "../cognition/v2/storage.ts";
import { CapabilityRegistry, TenantScopedCapabilityRegistry } from "./registry.ts";
import { installCapabilityPackages, packageExecutorTool } from "./package-tools.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";
import { makeIdempotencyKey } from "../idempotency.ts";

const contract = (id: string) => capabilityContractSchema.parse({ id, name:id, kind:"tool", sideEffects:[{kind:"write",target:"test",reversible:false}] });
const pkg = (name:string, ids:string[]): CapabilityPackage => ({
  manifest:{packageName:name,version:"1",contractVersion:1,origin:"test",capabilities:ids.map(contract)},
  executors:Object.fromEntries(ids.map(id=>[id,async()=>({output:id,outcome:"confirmed" as const})])),
});
const pin = (p:CapabilityPackage) => ({packageName:p.manifest.packageName,version:p.manifest.version,origin:p.manifest.origin,manifestDigest:digest(p.manifest)});
test("a late registry collision leaves all contracts and executors untouched",async()=>{
  const registry=new CapabilityRegistry();
  registry.register(contract("taken"));
  const executors=new Map<string,ToolExecutor>();
  const p=pkg("batch",["new","taken"]);
  await assert.rejects(installCapabilityPackages({registry,executors},[pin(p)],[p]),/COLLISION/);
  assert.deepEqual((await registry.list()).map(c=>c.id),["taken"]);
  assert.equal(executors.size,0);
});
test("artifact pin cannot be satisfied by manifest alone",async()=>{
  const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>();
  const p=pkg("batch",["new"]);
  const artifactDigest="a".repeat(64), pins=[{...pin(p),artifactDigest}];
  await assert.rejects(installCapabilityPackages({registry,executors},pins,[p]),/ARTIFACT_UNVERIFIED/);
  assert.equal((await registry.list()).length,0);
  assert.deepEqual(await installCapabilityPackages({registry,executors},pins,[p],()=>artifactDigest),["new"]);
});
test("effect without explicit confirmation remains unknown and receives cancellation",async()=>{
  const controller=new AbortController();
  const context={tenantId:"t1",actorId:"a",owner:"a",requestId:"req"} as ExecutionContext;
  const key=makeIdempotencyKey("computer",{id:"one"});
  let calls=0;
  const tool=packageExecutorTool(async(_input,ctx)=>{calls++;assert.equal(ctx.signal,controller.signal);return {output:"not evidence"};},contract("effect"));
  assert.deepEqual(await tool.run(context,"effect",{},key,controller.signal),{outcome:"unknown",value:"not evidence"});
  controller.abort();
  await assert.rejects(tool.run(context,"effect",{},key,controller.signal));
  assert.equal(calls,1);
});
test("tenant registry never shares cached bundle across tenant keys",async()=>{
  const registry=new TenantScopedCapabilityRegistry({resolve:async tenantId=>({version:1,capabilities:[contract(tenantId)]})});
  assert.equal((await registry.list("t1"))[0]?.id,"t1");
  assert.equal((await registry.list("t2"))[0]?.id,"t2");
});
