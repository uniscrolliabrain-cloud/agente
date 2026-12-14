import { test } from "node:test";
import assert from "node:assert/strict";
import { createIAMotionCapabilityPackage, installIamotionCapabilityPackage, IAMOTION_CAPABILITY, type MotionAsset } from "../../apps/server/src/engine/capabilities/iamotion-package.ts";
import { validateCapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { loadCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-loader.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

const assetId = "v_12345678-1234-4234-8234-123456789abc";
const asset: MotionAsset = { tenantId:"tenant-a", visualId:assetId, partIds:[], properties:["scale"], maxDurationMs:5000 };
const input = { assetId, specification:{ mode:"serial", clips:[] } };
const context = { tenantId:"tenant-a", actorId:"actor-a", idempotencyKey:"claim-a", signal:new AbortController().signal };

test("C8 package stages exactly one pinned capability, without invoking compiler", async () => {
  let calls = 0;
  const pkg = createIAMotionCapabilityPackage({ composeBehaviors() { calls++; return {ok:true,timeline:{durationMs:1000}}; } }, async () => asset);
  const validated = validateCapabilityPackage(pkg);
  const pin = { packageName:pkg.manifest.packageName, version:pkg.manifest.version, origin:pkg.manifest.origin, manifestDigest:digest(validated.manifest) };
  const registry = new CapabilityRegistry();
  await assert.rejects(loadCapabilityPackages(registry,[{...pin,manifestDigest:"0".repeat(64)}],[pkg]), /PACKAGE_DIGEST_MISMATCH/);
  assert.equal((await registry.list()).length,0);
  const executors = await loadCapabilityPackages(registry,[pin],[pkg]);
  assert.equal(executors.size,1);
  assert.equal(calls,0);
  assert.deepEqual((await executors.get(IAMOTION_CAPABILITY)!(input,context)).output,{durationMs:1000});
  assert.equal(calls,1);
});

test("rejects foreign tenant, missing asset, invalid parameters and cancellation before compiler", async () => {
  let calls = 0;
  let resolved: MotionAsset|undefined = {...asset,tenantId:"tenant-b"};
  const pkg = createIAMotionCapabilityPackage({composeBehaviors(){calls++;return {ok:true,timeline:{}};}},async()=>resolved);
  const execute = pkg.executors[IAMOTION_CAPABILITY];
  await assert.rejects(execute(input,context),/IAMOTION_ASSET_DENIED/);
  resolved=undefined;
  await assert.rejects(execute(input,context),/IAMOTION_ASSET_DENIED/);
  resolved=asset;
  await assert.rejects(execute({...input,tenantId:"tenant-b"},context));
  await assert.rejects(execute(input,{...context,actorId:""}),/IAMOTION_PRINCIPAL_REQUIRED/);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(execute(input,{...context,signal:controller.signal}));
  assert.equal(calls,0);
});

test("compiler rejection cannot become successful output",async()=>{
  const pkg=createIAMotionCapabilityPackage({composeBehaviors(){return {ok:false,code:"TRACK_CONFLICT"};}},async()=>asset);
  await assert.rejects(pkg.executors[IAMOTION_CAPABILITY](input,context),/IAMOTION_COMPILATION_REJECTED/);
});

test("common installer requires and verifies the artifact pin before registration", async () => {
  const compiler = { composeBehaviors() { return {ok:true,timeline:{durationMs:1000}}; } };
  const resolveAsset = async () => asset;
  const pkg = createIAMotionCapabilityPackage(compiler, resolveAsset);
  const registry = new CapabilityRegistry();
  const target = { registry, executors: new Map() };
  const artifactDigest = "fe5814cf62ae64e03f18042eb5d55617d545d04f2abf017b6dd7202e9420e764";
  const pin = { packageName:pkg.manifest.packageName, version:pkg.manifest.version, origin:pkg.manifest.origin, manifestDigest:digest(pkg.manifest) };
  await assert.rejects(async () => installIamotionCapabilityPackage(target,pin,compiler,resolveAsset,()=>artifactDigest), /IAMOTION_ARTIFACT_PIN_REQUIRED/);
  await assert.rejects(installIamotionCapabilityPackage(target,{...pin,artifactDigest},compiler,resolveAsset,()=>undefined), /PACKAGE_ARTIFACT_UNVERIFIED/);
  assert.equal((await registry.list()).length,0);
  assert.equal(target.executors.size,0);
  assert.deepEqual(await installIamotionCapabilityPackage(target,{...pin,artifactDigest},compiler,resolveAsset,()=>artifactDigest),[IAMOTION_CAPABILITY]);
  assert.ok(await registry.get(IAMOTION_CAPABILITY));
  assert.ok(target.executors.has(IAMOTION_CAPABILITY));
  console.log("IAMotion test pin:",JSON.stringify({...pin,artifactDigest}));
});
