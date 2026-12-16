import assert from "node:assert/strict";
import { test } from "node:test";
import { installCapabilityBatch, type InstalledCapabilityEvidence } from "../../apps/server/src/capability-installations.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { reconcileCapabilityInventory } from "../../apps/server/src/engine/capabilities/professional-inventory.ts";
import { prepareProfessionalProjection, type ProfessionalProjectionPorts } from "../../apps/server/src/engine/capabilities/professional-projection.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { CognitiveIdentity } from "../../packages/domain/src/cognition-v2.ts";

test("AG11 C05: measured installation is descriptive until exact role, bundle and catalog intersect", async () => {
  const identity: CognitiveIdentity = {tenantId:"company-a",actorId:"user-a",owner:"user-a",policyRevision:"1",purpose:"chat"};
  const contract = capabilityContractSchema.parse({id:"invoice.read",name:"Read invoice",kind:"tool",inputs:{schema:{type:"object",required:["invoiceId"],properties:{invoiceId:{type:"string"}}}},preconditions:["Authorized account"],requiresApproval:true});
  const registry = new CapabilityRegistry();
  const evidence: InstalledCapabilityEvidence[] = [];
  let dispatches = 0;
  await installCapabilityBatch({registry,executors:new Map()}, [{
    packageName:"fixture-package",
    async install(target) {
      target.registry.register(contract);
      target.executors.set(contract.id,{run:async()=>{dispatches++;return {outcome:"confirmed",value:"fixture"};}});
      return [contract.id];
    },
  }],undefined,evidence);
  assert.deepEqual(evidence.map(({nativeId,version,contractDigest,state})=>({nativeId,version,contractDigest,state})),
    [{nativeId:contract.id,version:contract.version,contractDigest:digest(contract),state:"installed"}]);
  const semantic={family:"capability",key:"invoice.read"};
  const lexicon={schemaVersion:"1.0",revision:1,bindings:[{semantic,source:"capability-registry",nativeId:contract.id}]};
  const publicationDigest="a".repeat(64);
  const provider={list:()=>registry.list(),get:async()=>contract,resolveBundle:async()=>({capabilities:await registry.list(),version:1,publicationDigest})};
  const inventory=await reconcileCapabilityInventory(provider,identity.tenantId,[{id:"invoice",semantic}],lexicon,{revision:1,digest:digest(lexicon),publicationDigest},async()=>{});
  const body={tenantId:identity.tenantId,organizationDigest:"b".repeat(64),inventoryDigest:inventory.digest,
    assignments:[{positionId:"finance",occupants:[],capabilities:inventory.rows.map(r=>({declarationId:r.id,nativeId:r.nativeId,contractDigest:r.contractDigest,status:r.status}))}],
    authority:"none" as const,installable:false as const};
  const assignments={...body,digest:digest(body)};
  let allowed=false;
  let disclose=true;
  let currentInventory=inventory;
  const ports:ProfessionalProjectionPorts={
    read:async()=>({tenantId:identity.tenantId,actorId:identity.actorId,policyRevision:identity.policyRevision,positionId:"finance",
      role:{id:"finance",active:true,allowedTools:allowed?[contract.id]:[],sops:[]},inventory:currentInventory,assignments,
      installations:evidence.map(({packageName,nativeId,version,contractDigest,state})=>({packageName,nativeId,version,contractDigest,state}))}),
    assertAuthorized:async()=>{},
    canDisclose:async()=>disclose,
    authority:{slowCatalog:async()=>allowed?[{id:contract.id,kind:"capability",contractDigest:digest(contract)}]:[]},
  };
  const denied=await prepareProfessionalProjection(identity,ports);
  assert.equal(denied?.projection.rows[0]?.installationState,"installed");
  assert.equal(denied?.projection.rows[0]?.state,"not-confirmed");
  assert.equal(denied?.projection.rows[0]?.requirements,undefined);
  allowed=true;
  const candidate=await prepareProfessionalProjection(identity,ports);
  assert.equal(candidate?.projection.rows[0]?.state,"proposal-candidate");
  assert.equal(candidate?.projection.authority,"none");
  const requirements={requiredRootInputs:["invoiceId"],preconditions:["Authorized account"],contractRequiresApproval:true,connectionState:"not-confirmed",omitted:false};
  assert.deepEqual(inventory.rows[0]?.requirements,requirements);
  assert.deepEqual(candidate?.projection.rows[0]?.requirements,requirements);
  currentInventory={...inventory,rows:inventory.rows.map(row=>({...row,requirements:row.requirements?{...row.requirements,contractRequiresApproval:false}:undefined}))};
  await assert.rejects(()=>candidate!.assertCurrent(),/PROFESSIONAL_PROJECTION_CHANGED/);
  currentInventory=inventory;
  disclose=false;
  assert.deepEqual((await prepareProfessionalProjection(identity,ports))?.projection.rows,[]);
  disclose=true;
  assert.equal(dispatches,0);
  allowed=false;
  await assert.rejects(()=>candidate!.assertCurrent(),/PROFESSIONAL_PROJECTION_CHANGED/);
  assert.equal(dispatches,0);
});
