import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../../apps/server/src/db.ts";
import { EventBus } from "../../apps/server/src/engine/events/bus.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { PatternCatalog } from "../../apps/server/src/engine/execution/pattern-catalog.ts";
import { PatternCompiler } from "../../apps/server/src/engine/execution/pattern-compiler.ts";
import { PatternDraftStore } from "../../apps/server/src/engine/execution/pattern-drafts.ts";
import { stageApprovedPattern, activateApprovedPattern } from "../../apps/server/src/engine/execution/pattern-publication.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";

test("MT06 two independent exact approvals, tenant isolation, rollback and activation",async()=>{
 const db=await createStore();
 try {
  const scope={tenantId:"a",actorId:"alice",owner:"a:alice"};
  const contract=capabilityContractSchema.parse({id:"ask_user",name:"Ask",kind:"tool"});
  let version=1;
  const compiler=new PatternCompiler(new PatternCatalog({
    async list(t){return t==="a"?[contract]:[];},
    async get(t,id){return t==="a"&&id===contract.id?contract:undefined;},
    async resolveBundle(t){return {capabilities:t==="a"?[contract]:[],version};}
  }));
  const input={id:"draft-mt06",name:"Draft",root:{kind:"pattern",id:"root",version:1},timestamp:"2026-12-12T00:00:00.000Z",
    patterns:[{id:"root",version:1,parts:[{kind:"step",capabilityVersion:"1.0.0",step:{id:"ask",title:"Ask",tool:"ask_user",params:{message:"{{input.message}}"}}}]}]};
  const drafts=new PatternDraftStore(db,compiler,async(t,a)=>{if(t!=="a"||a!=="alice")throw Error("DENIED");});
  const prepared=await drafts.prepare("a","alice",input);
  await assert.rejects(drafts.prepare("b","alice",input),/DENIED/);
  const approvals=new Map<string,string>([["stage",prepared.id]]);
  const ports={compiler,assertApproved:async(s:typeof scope,d:string,id:string)=>{
    if(s.tenantId!==scope.tenantId||s.actorId!==scope.actorId||s.owner!==scope.owner||approvals.get(id)!==d)throw Error("DENIED");
  }};
  const bus=new EventBus(db);
  const activate=(id:string)=>runInTenantScope({tenantId:"a",actorId:"alice"},()=>activateApprovedPattern(db,scope,input,prepared.id,id,{...ports,bus}));
  await assert.rejects(stageApprovedPattern(db,scope,input,prepared.id,"unknown",ports),/DENIED/);
  assert.equal(await db.get(scope.owner,"sops",input.id),null);
  const staged=await stageApprovedPattern(db,scope,input,prepared.id,"stage",ports);
  assert.equal(staged.sop.active,false);
  assert.deepEqual(await stageApprovedPattern(db,scope,input,prepared.id,"stage",ports),staged);
  await assert.rejects(activate("stage"),/PATTERN_ACTIVATION_DENIED/);
  await assert.rejects(activate("unknown"),/DENIED/);
  const activationDigest=digest({purpose:"pattern-activation",scope,draftDigest:prepared.id,procedureDigest:digest(staged.sop)});
  approvals.set("activate",activationDigest);
  version=2;
  await assert.rejects(activate("activate"),/PATTERN_ACTIVATION_STALE/);
  version=1;
  const failingBus={usesTransactionStore:()=>true,emit:async()=>{throw Error("fixture event failure");}} as unknown as EventBus;
  await assert.rejects(runInTenantScope({tenantId:"a",actorId:"alice"},()=>activateApprovedPattern(db,scope,input,prepared.id,"activate",{...ports,bus:failingBus})),/fixture event failure/);
  assert.equal((await db.get<{active:boolean}>(scope.owner,"sops",input.id))?.active,false);
  const otherDb=await createStore();
  try { await assert.rejects(activateApprovedPattern(db,scope,input,prepared.id,"activate",{...ports,bus:new EventBus(otherDb)}),/PATTERN_ACTIVATION_STORE_MISMATCH/); }
  finally {await otherDb.close();}
  const active=await activate("activate");
  assert.equal(active.sop.active,true);
  assert.equal(active.authority,"none");
  assert.ok(active.activationEventId);
  await assert.rejects(activate("activate"),/PATTERN_ACTIVATION_DENIED/);
  assert.equal(await db.get("b:alice","sops",input.id),null);
 } finally {await db.close();}
});
