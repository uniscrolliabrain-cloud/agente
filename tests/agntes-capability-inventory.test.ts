import assert from "node:assert/strict";
import { test } from "node:test";
import { reconcileCapabilityInventory } from "../apps/server/src/engine/capabilities/professional-inventory.ts";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
test("G19 reconciles exact native contracts without granting execution",async()=>{
  const contract=capabilityContractSchema.parse({id:"invoice.read",name:"Read invoice",kind:"tool"});
  const semantic={family:"capability",key:"invoice.read"};
  const lexicon={schemaVersion:"1.0",revision:1,bindings:[{semantic,source:"capability-registry",nativeId:contract.id}]};
  const publicationDigest="a".repeat(64);
  const provider={list:async()=>[contract],get:async()=>contract,resolveBundle:async()=>({capabilities:[contract],version:1,publicationDigest})};
  const plan=await reconcileCapabilityInventory(provider,"company-a",[{id:"candidate",semantic},{id:"unknown",semantic:null}],lexicon,{revision:1,digest:digest(lexicon),publicationDigest},async()=>{});
  assert.equal(plan.rows[0].status,"registered-in-bundle");
  assert.equal(plan.rows[1].status,"unresolved");
  assert.equal(plan.authority,"none");
});

test("AG12 coverage counts distinct native IDs and unresolved declarations separately",async()=>{
  const contract=capabilityContractSchema.parse({id:"invoice.read",name:"Read invoice",kind:"tool"});
  const other=capabilityContractSchema.parse({id:"invoice.write",name:"Write invoice",kind:"tool"});
  const semantic={family:"capability",key:"invoice.read"};
  const lexicon={schemaVersion:"1.0",revision:1,bindings:[{semantic,source:"capability-registry",nativeId:contract.id}]};
  const publicationDigest="a".repeat(64);
  const provider={list:async()=>[contract,other],get:async()=>contract,resolveBundle:async()=>({capabilities:[contract,other],version:1,publicationDigest})};
  const declarations=[{id:"a",semantic},{id:"b",semantic},{id:"c",semantic:null}];
  const expected={revision:1,digest:digest(lexicon),publicationDigest};
  const plan=await reconcileCapabilityInventory(provider,"company-a",declarations,lexicon,expected,async()=>{});
  assert.equal(plan.registeredCount,2);
  assert.equal(plan.coverage.declarationCount,3);
  assert.equal(plan.coverage.resolvedDeclarationCount,2);
  assert.equal(plan.coverage.unresolvedDeclarationCount,1);
  assert.equal(plan.coverage.distinctResolvedNativeCount,1);
  assert.equal(plan.authority,"none");
  const reordered=await reconcileCapabilityInventory(provider,"company-a",[...declarations].reverse(),lexicon,expected,async()=>{});
  assert.equal(plan.digest,reordered.digest);
});
