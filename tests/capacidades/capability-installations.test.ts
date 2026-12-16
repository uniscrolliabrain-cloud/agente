import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildCapabilityInstallations,
  installCapabilityBatch,
  type CapabilityInstallation,
  type InstalledCapabilityEvidence,
} from "../../apps/server/src/capability-installations.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { CapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";

const manifestPin = {
  packageName: "@agntia/test",
  version: "1.0.0",
  origin: "test-child",
  manifestDigest: "a".repeat(64),
};
const pin = { ...manifestPin, artifactDigest: "b".repeat(64) };

test("startup selects only pinned installers and passes their runtime target and pin", async () => {
  const target: Parameters<CapabilityInstallation["install"]>[0] = {
    registry: new CapabilityRegistry(),
    executors: new Map(),
  };
  const installers = new Map([
    [pin.packageName, {
      install: async (actualTarget: typeof target, actualPin: typeof manifestPin) => {
        assert.equal(actualTarget, target);
        assert.deepEqual(actualPin, pin);
        actualTarget.registry.register(capabilityContractSchema.parse({
          id:"test.read", name:"Test read", version:"1.0.0", kind:"tool",
          requiresApproval:false, sideEffects:[{kind:"read",target:"fixture",reversible:true}],
        }));
        actualTarget.executors.set("test.read", {run:async()=>({outcome:"confirmed",value:"synthetic"})});
        return ["test.read"];
      },
    }],
  ]);
  assert.deepEqual(buildCapabilityInstallations(undefined, installers), []);
  const [installation] = buildCapabilityInstallations(JSON.stringify([pin]), installers);
  assert.equal(installation?.packageName, pin.packageName);
  assert.deepEqual(await installation?.install(target), ["test.read"]);
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([manifestPin]), installers),
    /CHILD_ARTIFACT_DIGEST_REQUIRED/);
});

test("startup rejects unknown and duplicate pins", () => {
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([pin])), /CHILD_PACKAGE_UNSUPPORTED/);
  assert.throws(() => buildCapabilityInstallations(JSON.stringify([pin, pin])), /CHILD_PIN_DUPLICATE/);
});

test("conditional child installers reject missing trusted composition without modifying registry", async () => {
  const cases = [
    ["@agntia/ciberseguridad","CYBER"], ["@agntia/video","VIDEO"],
    ["@agntia/domain","BRANDING"], ["agntia-clientes","CLIENTES"],
    ["agntia-redes","REDES"], ["@agntia/sdk","MARKETING"],
  ] as const;
  const target = {registry:new CapabilityRegistry(),executors:new Map()};
  for (const [packageName,error] of cases) {
    const [installation]=buildCapabilityInstallations(JSON.stringify([{...pin,packageName}]));
    assert.ok(installation);
    await assert.rejects(installation.install(target),new RegExp(error+"_TRUSTED_HOST_PORTS_REQUIRED"));
    assert.equal(target.executors.size,0);
    assert.equal((await target.registry.list()).length,0);
  }
});

test("bootstrap refuses an installer reporting capabilities it did not register", async () => {
  const target = {registry:new CapabilityRegistry(),executors:new Map()};
  const [installation] = buildCapabilityInstallations(JSON.stringify([pin]), new Map([
    [pin.packageName,{install:async()=>["test.missing"]}],
  ]));
  assert.ok(installation);
  await assert.rejects(installation.install(target), /CHILD_INSTALLATION_RESULT_MISMATCH/);
});

test("bootstrap refuses a child overwriting an earlier executor", async () => {
  const target = {registry:new CapabilityRegistry(),executors:new Map()};
  target.executors.set("existing", {run:async()=>({outcome:"confirmed",value:"before"})});
  const [installation] = buildCapabilityInstallations(JSON.stringify([pin]), new Map([
    [pin.packageName,{install:async(t:typeof target)=>{
      t.registry.register(capabilityContractSchema.parse({
        id:"test.read",name:"Test read",version:"1.0.0",kind:"tool",
        requiresApproval:false,sideEffects:[{kind:"read",target:"fixture",reversible:true}],
      }));
      t.executors.set("test.read",{run:async()=>({outcome:"confirmed",value:"new"})});
      t.executors.set("existing",{run:async()=>({outcome:"confirmed",value:"overwrite"})});
      return ["test.read"];
    }}],
  ]));
  assert.ok(installation);
  await assert.rejects(installation.install(target),/CHILD_INSTALLATION_RESULT_MISMATCH/);
});

test("joint installation preserves the live registry if a later child fails", async () => {
  const target: Parameters<CapabilityInstallation["install"]>[0] = {registry:new CapabilityRegistry(),executors:new Map()};
  const first:CapabilityInstallation={packageName:"first",async install(t){
    t.registry.register(capabilityContractSchema.parse({id:"test.read",name:"Test read",version:"1.0.0",kind:"tool",requiresApproval:false,sideEffects:[{kind:"read",target:"fixture",reversible:true}]}));
    t.executors.set("test.read",{run:async()=>({outcome:"confirmed",value:"synthetic"})});
    return ["test.read"];
  }};
  const second:CapabilityInstallation={packageName:"second",async install(){throw Error("SYNTHETIC_LATE_FAILURE");}};
  await assert.rejects(installCapabilityBatch(target,[first,second]),/SYNTHETIC_LATE_FAILURE/);
  assert.deepEqual(await target.registry.list(),[]);
  assert.equal(target.executors.size,0);
  const evidence:InstalledCapabilityEvidence[]=[];
  await assert.rejects(installCapabilityBatch(target,[first,second],undefined,evidence),/SYNTHETIC_LATE_FAILURE/);
  assert.deepEqual(evidence,[]);
  assert.deepEqual(await installCapabilityBatch(target,[first],undefined,evidence),["test.read"]);
  assert.deepEqual(evidence,[{packageName:"first",nativeId:"test.read",version:"1.0.0",contractDigest:digest(await target.registry.get("test.read")),pin:null,state:"installed"}]);
  assert.ok(await target.registry.get("test.read"));
  assert.ok(target.executors.has("test.read"));
  await assert.rejects(installCapabilityBatch(target,[first,first]),/CHILD_INSTALLATION_DUPLICATE/);
  assert.equal(target.executors.size,1);
});

test("final child packages require exact host factory, manifest and artifact evidence", async () => {
  const packageName="@agntia-branding/domain";
  const contract=capabilityContractSchema.parse({id:"test.read",name:"Test read",version:"1.0.0",kind:"tool",requiresApproval:false,sideEffects:[{kind:"read",target:"fixture",reversible:true}]});
  let calls=0;
  const pkg:CapabilityPackage={manifest:{packageName,version:"0.1.0",origin:"agntia-branding",contractVersion:1,capabilities:[contract]},executors:{"test.read":async()=>{calls++;return {output:"synthetic"};}}};
  const exact={packageName,version:pkg.manifest.version,origin:pkg.manifest.origin,manifestDigest:digest(pkg.manifest),artifactDigest:"c".repeat(64)};
  const target:Parameters<CapabilityInstallation["install"]>[0]={registry:new CapabilityRegistry(),executors:new Map()};
  const build=(p=exact)=>buildCapabilityInstallations(JSON.stringify([p]));
  await assert.rejects(installCapabilityBatch(target,build()),/CHILD_FINAL_PACKAGE_HOST_REQUIRED/);
  const withPackage=(candidate:CapabilityPackage,measured:string|undefined)=>({...target,finalPackages:new Map([[packageName,{package:candidate,verifyArtifact:()=>measured}]])});
  await assert.rejects(installCapabilityBatch(withPackage({...pkg,manifest:{...pkg.manifest,packageName:"wrong"}},exact.artifactDigest),build()),/CHILD_FINAL_PACKAGE_NAME_MISMATCH/);
  await assert.rejects(installCapabilityBatch(withPackage(pkg,undefined),build()),/PACKAGE_ARTIFACT_UNVERIFIED/);
  await assert.rejects(installCapabilityBatch(withPackage(pkg,exact.artifactDigest),build({...exact,manifestDigest:"d".repeat(64)})),/PACKAGE_DIGEST_MISMATCH/);
  assert.deepEqual(await target.registry.list(),[]);
  assert.equal(target.executors.size,0);
  const evidence:InstalledCapabilityEvidence[]=[];
  assert.deepEqual(await installCapabilityBatch(withPackage(pkg,exact.artifactDigest),build(),undefined,evidence),["test.read"]);
  assert.deepEqual(evidence,[{packageName,nativeId:"test.read",version:contract.version,contractDigest:digest(contract),pin:exact,state:"installed"}]);
  assert.ok(await target.registry.get("test.read"));
  assert.ok(target.executors.has("test.read"));
  assert.equal(calls,0,"composition never dispatches a capability");
});

test("renamed and legacy distributions cannot coexist in one composition", async () => {
  const target:Parameters<CapabilityInstallation["install"]>[0]={registry:new CapabilityRegistry(),executors:new Map()};
  let called=0;
  const make=(packageName:string):CapabilityInstallation=>({packageName,async install(){called++;throw Error("UNEXPECTED_INSTALL");}});
  for(const [legacy,current] of [["@agntia/domain","@agntia-branding/domain"],["@agntia/sdk","@agntia/marketing-sdk"]]){
    await assert.rejects(installCapabilityBatch(target,[make(legacy!),make(current!)]),/CHILD_PROVIDER_PACKAGE_CONFLICT/);
  }
  assert.equal(called,0);
  assert.deepEqual(await target.registry.list(),[]);
  assert.equal(target.executors.size,0);
});
