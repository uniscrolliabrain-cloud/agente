import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
import { PatternCatalog } from "../apps/server/src/engine/execution/pattern-catalog.ts";
import { PatternCompiler } from "../apps/server/src/engine/execution/pattern-compiler.ts";
import { PatternDraftStore } from "../apps/server/src/engine/execution/pattern-drafts.ts";
import { stageApprovedPattern,activateApprovedPattern } from "../apps/server/src/engine/execution/pattern-publication.ts";

function fixture(){
  let contract=capabilityContractSchema.parse({id:"ask_user",name:"Ask",kind:"tool"});
  let revision=1;
  const catalog=new PatternCatalog({list:async()=>[contract],get:async()=>contract,
    resolveBundle:async()=>({capabilities:[contract],version:revision,publicationDigest:String(revision).repeat(64)})});
  const compiler=new PatternCompiler(catalog);
  const root={kind:"pattern",id:"root",version:1};
  const input={id:"draft",name:"Draft",root,timestamp:"2026-11-29T00:00:00.000Z",patterns:[{id:"root",version:1,
    parts:[{kind:"step",capabilityVersion:"1.0.0",step:{id:"ask",title:"Ask",tool:"ask_user",params:{message:"{{input.message}}"}}}]}]};
  return {compiler,input,changeContract:()=>{contract={...contract,description:"Pregunta reformulada"};},changeRevision:()=>{revision=2;}};
}
test("same-version contract change and domain revision change invalidate draft digest",async()=>{
  const f=fixture();
  const a=await f.compiler.compile("tenant",f.input);
  assert.equal(a.sop.active,false);assert.equal(a.authority,"none");
  assert.equal(a.digest,(await f.compiler.compile("tenant",f.input)).digest);
  f.changeContract();const b=await f.compiler.compile("tenant",f.input);
  assert.notEqual(b.digest,a.digest);
  f.changeRevision();assert.notEqual((await f.compiler.compile("tenant",f.input)).digest,b.digest);
});
test("compiler rejects omitted tool, forward references and cycles",async()=>{
  const f=fixture();
  const omitted=structuredClone(f.input);
  Reflect.deleteProperty(omitted.patterns[0]!.parts[0]!.step,"tool");
  await assert.rejects(f.compiler.compile("tenant",omitted));
  const forward=structuredClone(f.input);
  forward.patterns[0]!.parts[0]!.step.params.message="{{later.value}}";
  await assert.rejects(f.compiler.compile("tenant",forward),/PATTERN_REFERENCE_UNAVAILABLE/);
  const cycle={...f.input,patterns:[{id:"root",version:1,parts:[f.input.root]}]};
  await assert.rejects(f.compiler.compile("tenant",cycle),/PATTERN_CYCLE_OR_DEPTH/);
});
test("staging replay is idempotent, inactive, and changed contract blocks activation",async()=>{
  const db=await createStore();
  try{
    const f=fixture(),scope={tenantId:"tenant",actorId:"owner",owner:"owner"};
    const draft=await new PatternDraftStore(db,f.compiler,async()=>{}).prepare(scope.tenantId,scope.actorId,f.input);
    const ports={compiler:f.compiler,assertApproved:async()=>{}};
    const staged=await stageApprovedPattern(db,scope,f.input,draft.id,"approval-1",ports);
    assert.equal(staged.sop.active,false);
    assert.deepEqual(await stageApprovedPattern(db,scope,f.input,draft.id,"approval-1",ports),staged);
    let events=0;
    const bus={usesTransactionStore:()=>true,emit:async()=>{events++;throw Error("unexpected");}} as never;
    await assert.rejects(activateApprovedPattern(db,scope,f.input,draft.id,"approval-1",{...ports,bus}),/PATTERN_ACTIVATION_DENIED/);
    f.changeContract();
    await assert.rejects(activateApprovedPattern(db,scope,f.input,draft.id,"approval-2",{...ports,bus}),/PATTERN_ACTIVATION_STALE/);
    assert.equal(events,0);
    assert.equal((await db.get<{active:boolean}>(scope.owner,"sops",staged.sop.id))?.active,false);
  }finally{await db.close();}
});
