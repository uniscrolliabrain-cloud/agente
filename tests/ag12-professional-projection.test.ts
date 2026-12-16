import assert from "node:assert/strict";
import { test } from "node:test";
import { prepareProfessionalProjection, type ProfessionalProjectionPorts } from "../apps/server/src/engine/capabilities/professional-projection.ts";
import { reconcileCapabilityInventory } from "../apps/server/src/engine/capabilities/professional-inventory.ts";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import type { CognitiveIdentity } from "../packages/domain/src/cognition-v2.ts";

test("AG12 projection intersects exact role and catalog, and revokes stale context",async()=>{
  const identity:CognitiveIdentity={tenantId:"company-a",actorId:"user-a",owner:"user-a",policyRevision:"1",purpose:"chat"};
  const contract=capabilityContractSchema.parse({id:"invoice.read",name:"Read invoice",kind:"tool"});
  const semantic={family:"capability",key:"invoice.read"};
  const lexicon={schemaVersion:"1.0",revision:1,bindings:[{semantic,source:"capability-registry",nativeId:contract.id}]};
  const publicationDigest="a".repeat(64);
  const provider={list:async()=>[contract],get:async()=>contract,resolveBundle:async()=>({capabilities:[contract],version:1,publicationDigest})};
  const inventory=await reconcileCapabilityInventory(provider,identity.tenantId,[{id:"a",semantic},{id:"repeated",semantic}],lexicon,{revision:1,digest:digest(lexicon),publicationDigest},async()=>{});
  const body={tenantId:identity.tenantId,organizationDigest:"b".repeat(64),inventoryDigest:inventory.digest,
    assignments:[{positionId:"finance",occupants:[],capabilities:inventory.rows.map(r=>({declarationId:r.id,nativeId:r.nativeId,contractDigest:r.contractDigest,status:r.status}))}],
    authority:"none" as const,installable:false as const};
  const assignments={...body,digest:digest(body)};
  let allowedTools=[contract.id];
  let disclose=true;
  let catalogKind: "capability" | "sop" = "capability";
  let installedDigest=digest(contract);
  let installedVersion=contract.version;
  let actorId=identity.actorId;
  let policyRevision=identity.policyRevision;
  const ports:ProfessionalProjectionPorts={
    read:async()=>({tenantId:identity.tenantId,actorId,policyRevision,positionId:"finance",role:{id:"finance",active:true,allowedTools,sops:[]},inventory,assignments,installations:[{packageName:"fixture-package",nativeId:contract.id,version:installedVersion,contractDigest:installedDigest,state:"installed"}]}),
    assertAuthorized:async()=>{},
    canDisclose:async()=>disclose,
    authority:{slowCatalog:async()=>[{id:contract.id,kind:catalogKind,contractDigest:digest(contract)}]},
  };
  const prepared=await prepareProfessionalProjection(identity,ports);
  assert.equal(prepared?.projection.rows[0].state,"proposal-candidate");
  assert.equal(prepared?.projection.rows.length,1);
  assert.equal(prepared?.projection.authority,"none");
  assert.equal(prepared?.projection.rows[0].installationState,"installed");
  catalogKind="sop";
  assert.equal((await prepareProfessionalProjection(identity,ports))?.projection.rows[0].state,"not-confirmed");
  catalogKind="capability";
  installedDigest="0".repeat(64);
  await assert.rejects(()=>prepared!.assertCurrent(),/PROFESSIONAL_PROJECTION_CHANGED/);
  assert.equal((await prepareProfessionalProjection(identity,ports))?.projection.rows[0].state,"not-confirmed");
  installedDigest=digest(contract);
  installedVersion="0.0.0";
  assert.equal((await prepareProfessionalProjection(identity,ports))?.projection.rows[0].installationState,"not-confirmed");
  installedVersion=contract.version;
  disclose=false;
  await assert.rejects(()=>prepared!.assertCurrent(),/PROFESSIONAL_PROJECTION_CHANGED/);
  assert.deepEqual((await prepareProfessionalProjection(identity,ports))?.projection.rows,[]);
  disclose=true;
  allowedTools=[];
  await assert.rejects(()=>prepared!.assertCurrent(),/PROFESSIONAL_PROJECTION_CHANGED/);
  assert.equal((await prepareProfessionalProjection(identity,ports))?.projection.rows[0].state,"not-confirmed");
  actorId="other";
  await assert.rejects(()=>prepareProfessionalProjection(identity,ports),/PROFESSIONAL_PROJECTION_SCOPE/);
  actorId=identity.actorId;
  policyRevision="2";
  await assert.rejects(()=>prepareProfessionalProjection(identity,ports),/PROFESSIONAL_PROJECTION_SCOPE/);
});
