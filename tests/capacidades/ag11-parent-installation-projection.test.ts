import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "../../apps/server/src/app.ts";
import { createStore } from "../../apps/server/src/db.ts";
import { testConfig } from "../helpers/config.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { reconcileCapabilityInventory } from "../../apps/server/src/engine/capabilities/professional-inventory.ts";
import type { ProfessionalProjectionSource } from "../../apps/server/src/engine/capabilities/professional-projection.ts";
import type { CognitiveIdentity } from "../../packages/domain/src/cognition-v2.ts";

test("AG11 C05/C14: createApp projects measured installation, not host pin or execution authority", async t => {
  const keys = ["COGNITION_V2_TENANTS","COGNITION_V2_PERSONA_TENANTS","VIVA_DOMAIN_PUBLICATION_REQUIRED","TENANT_CAPABILITY_BUNDLES","CAPABILITY_RUNNER_PROFILE","MULTI_TENANT_SHARED","TASK_WORKER_ENABLED","OBSERVER_LLM_ENABLED"] as const;
  const previous = Object.fromEntries(keys.map(key=>[key,process.env[key]]));
  t.after(()=>{for(const key of keys){if(previous[key]===undefined)delete process.env[key];else process.env[key]=previous[key];}});
  for(const key of keys) delete process.env[key];
  process.env.COGNITION_V2_TENANTS="r3-ag11";
  process.env.TENANT_CAPABILITY_BUNDLES="required";
  process.env.TASK_WORKER_ENABLED="false";
  process.env.OBSERVER_LLM_ENABLED="false";
  const db=await createStore();
  try {
    const identity:CognitiveIdentity={tenantId:"r3-ag11",actorId:"fixture-actor",owner:"fixture-actor",purpose:"chat",policyRevision:"1"};
    const contract=capabilityContractSchema.parse({id:"r3.ag11.fixture.read",name:"Fixture read",kind:"tool"});
    const semantic={family:"capability",key:contract.id};
    const lexicon={schemaVersion:"1.0",revision:1,bindings:[{semantic,source:"capability-registry",nativeId:contract.id}]};
    const publicationDigest="a".repeat(64);
    const provider={list:async()=>[contract],get:async()=>contract,resolveBundle:async()=>({capabilities:[contract],version:1,publicationDigest})};
    const inventory=await reconcileCapabilityInventory(provider,identity.tenantId,[{id:"fixture",semantic}],lexicon,{revision:1,digest:digest(lexicon),publicationDigest},async()=>{});
    const body={tenantId:identity.tenantId,organizationDigest:"b".repeat(64),inventoryDigest:inventory.digest,
      assignments:[{positionId:"fixture",occupants:[],capabilities:inventory.rows.map(r=>({declarationId:r.id,nativeId:r.nativeId,contractDigest:r.contractDigest,status:r.status}))}],
      authority:"none" as const,installable:false as const};
    const assignments={...body,digest:digest(body)};
    const source:ProfessionalProjectionSource={
      read:async()=>({tenantId:identity.tenantId,actorId:identity.actorId,policyRevision:identity.policyRevision,positionId:"fixture",
        role:{id:"fixture",active:true,allowedTools:[],sops:[]},inventory,assignments}),
      assertAuthorized:async()=>{throw Error("FIXTURE_DENIED");},
      canDisclose:async()=>false,
    };
    let dispatches=0;
    const pin={packageName:"fixture-package",version:"1.0.0",origin:"fixture",manifestDigest:"c".repeat(64)};
    const server=await createApp(db,testConfig(),{
      professionalProjectionSource:source,
      capabilityInstallations:[{packageName:pin.packageName,pin,async install(target){
        target.registry.register(contract);
        target.executors.set(contract.id,{run:async()=>{dispatches++;return {outcome:"confirmed",value:"fixture"};}});
        return [contract.id];
      }}],
    });
    const runtime=server.agent.cognitionV2;
    assert.ok(runtime?.professionalProjectionPorts);
    const measured=server.installedCapabilityEvidence.find(row=>row.nativeId===contract.id);
    assert.ok(measured);
    assert.equal(measured.contractDigest,digest(contract));
    assert.equal(measured.version,contract.version);
    assert.equal(measured.state,"installed");
    const snapshot=await runtime.professionalProjectionPorts.read(identity);
    const disclosed=snapshot?.installations.find(row=>row.nativeId===contract.id);
    assert.deepEqual(disclosed,{packageName:pin.packageName,nativeId:contract.id,version:contract.version,contractDigest:digest(contract),state:"installed"});
    assert.ok(Object.isFrozen(snapshot?.installations));
    assert.ok(Object.isFrozen(disclosed));
    await assert.rejects(()=>runtime.professionalProjectionPorts!.assertAuthorized(identity),/FIXTURE_DENIED/);
    assert.equal(dispatches,0);
  } finally {await db.close();}
});
