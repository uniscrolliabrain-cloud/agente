import assert from "node:assert/strict";
import { test } from "node:test";
import { sopSchema } from "../packages/domain/src/sop.ts";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
import { PatternCatalog } from "../apps/server/src/engine/execution/pattern-catalog.ts";
import { sopCapabilityFence,assertSopFence,assertPatternProcedure,assertDirectSopStepSupported } from "../apps/server/src/engine/execution/sop-fence.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
const sop=sopSchema.parse({id:"procedure",name:"Procedure",active:true,allowedTools:["ask_user"],steps:[{id:"ask",title:"Ask",tool:"ask_user"}],createdAt:"2026-11-29T00:00:00Z",updatedAt:"2026-11-29T00:00:00Z"});
function fixture(){
 let revision=1,available=true,contract=capabilityContractSchema.parse({id:"ask_user",name:"Ask",kind:"tool"});
 const catalog=new PatternCatalog({list:async()=>available?[contract]:[],get:async()=>available?contract:undefined,
 resolveBundle:async()=>({capabilities:available?[contract]:[],version:revision,publicationDigest:String(revision).repeat(64)})});
 return {catalog,remove:()=>{available=false;},revise:()=>{revision++;},change:()=>{contract={...contract,requiresApproval:true};}};
}
test("SOP fence detects withdrawal and revision change before another step",async()=>{
 const f=fixture();
 const before=sopCapabilityFence(sop,await f.catalog.snapshot("tenant"));
 f.revise();
 assert.throws(()=>assertSopFence(before,{...before,bundleRevision:2}),/SOP_CAPABILITY_REVISION_CHANGED/);
 f.remove();
 const after=await f.catalog.snapshot("tenant");
 assert.throws(()=>sopCapabilityFence(sop,after),/SOP_CAPABILITY_UNAVAILABLE/);
});
test("pattern execution requires exact active procedure and dependency evidence",async()=>{
 const f=fixture(),fence=sopCapabilityFence(sop,await f.catalog.snapshot("tenant"));
 const scope={tenantId:"tenant",owner:"owner",sopId:sop.id};
 const publication={...scope,...fence,sopVersion:sop.version,state:"active",authority:"none",approvalId:"publication",activationApprovalId:"activation",
 activationEventId:"event",activationDigest:"a".repeat(64),procedureDigest:digest({...sop,active:false})};
 assert.doesNotThrow(()=>assertPatternProcedure(publication,scope,sop,fence));
 assert.throws(()=>assertPatternProcedure({...publication,state:"staged"},scope,sop,fence),/SOP_PATTERN_PUBLICATION_STALE/);
 assert.throws(()=>assertPatternProcedure(publication,{...scope,tenantId:"other"},sop,fence),/SOP_PATTERN_PUBLICATION_STALE/);
 f.change();
 const snapshot=await f.catalog.snapshot("tenant");
 assert.throws(()=>assertPatternProcedure(publication,scope,sop,sopCapabilityFence(sop,snapshot)),/SOP_PATTERN_PUBLICATION_STALE/);
 assert.throws(()=>assertDirectSopStepSupported(snapshot.entries[0]!),/SOP_GOVERNED_ADAPTER_REQUIRED/);
});
