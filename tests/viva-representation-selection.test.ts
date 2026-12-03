import assert from "node:assert/strict";
import {test} from "node:test";
import type {CognitiveGraphQuery} from "../apps/server/src/engine/cognition/v2/graph.ts";
import type {CapabilityProvider} from "../apps/server/src/engine/capabilities/registry.ts";
import {RepresentationSelection,representationRequestSchema} from "../apps/server/src/engine/cognition/v2/representation-selection.ts";
import {digest} from "../apps/server/src/engine/cognition/v2/storage.ts";
import {capabilityContractSchema} from "../packages/domain/src/capability.ts";
const identity={tenantId:"A",actorId:"alice",owner:"alice",purpose:"chat" as const,policyRevision:"1"};
const target={family:"intent",key:"read"} as const;
const surface=(key:string,mode:"static"|"adaptive"|"served"="static")=>({identity:{family:"view" as const,key},mode,revision:"r1"});
const discovery=(surfaces=[surface("z"),surface("a"),surface("b","adaptive")])=>({
  layer:"representation" as const,tenantId:"A",publicationEventId:"event-1",manifestDigest:"a".repeat(64),
  lexiconRevision:1,revision:1,surfaces,truncated:false,authority:"none" as const,
});
type Discovery=ReturnType<typeof discovery>;
const graph=(read:()=>Discovery|null|Promise<Discovery|null>,authorize=async()=>{})=>({
  context:{assertAuthorized:authorize},representations:read
}) as unknown as CognitiveGraphQuery;
test("selection orders requested mode then semantic key; denial of preferred never falls back",async()=>{
  const g=graph(()=>discovery());
  const service=new RepresentationSelection(g,async(_identity,s,t)=>{
    assert.deepEqual(t,target);return s.identity.key!=="a";
  });
  const choice=await service.select(identity,{target,modes:["static","adaptive"]});
  assert.equal(choice?.surface.identity.key,"z");
  assert.equal(choice?.authority,"none");
  assert.equal(choice?.decisionDigest,digest(choice?.provenance));
  assert.equal(choice?.provenance.truncated,false);
  assert.equal((await service.select(identity,{target,modes:["adaptive","static"]}))?.surface.identity.key,"b");
  assert.equal(await service.select(identity,{target,modes:["static","adaptive"],preferred:surface("a").identity}),null);
  assert.equal(await service.select(identity,{target,modes:["static"],preferred:surface("unknown").identity}),null);
  assert.equal(representationRequestSchema.safeParse({target,modes:["static","static"]}).success,false);
});
test("truncated candidate universe abstains without checking a partial ranking",async()=>{
  let checks=0;
  const service=new RepresentationSelection(graph(()=>({...discovery(),truncated:true})),async()=>{checks++;return true;});
  assert.equal(await service.select(identity,{target,modes:["static"]}),null);
  assert.equal(await service.select(identity,{target,modes:["static"],preferred:surface("a").identity}),null);
  assert.equal(checks,0);
});
test("cross-tenant discovery, changed publication and earlier policy denial cannot be silently accepted",async()=>{
  const foreign=new RepresentationSelection(graph(()=>({...discovery(),tenantId:"B"})),async()=>true);
  await assert.rejects(foreign.select(identity,{target,modes:["static"]}),/REPRESENTATION_DISCOVERY_INVALID/);
  let reads=0;
  const drifting=new RepresentationSelection(graph(()=>({...discovery(),publicationEventId:++reads===1?"old":"new"})),async()=>true);
  await assert.rejects(drifting.select(identity,{target,modes:["static"]}),/REPRESENTATION_CHANGED_RETRY/);
  let aChecks=0;
  const policy=new RepresentationSelection(graph(()=>discovery()),async(_id,s)=>s.identity.key!=="a"||++aChecks>1);
  await assert.rejects(policy.select(identity,{target,modes:["static"]}),/REPRESENTATION_POLICY_CHANGED_RETRY/);
});
test("fresh capability binding and bundle revision are checked again before returning a decision",async()=>{
  const contract=capabilityContractSchema.parse({id:"mail.read",name:"Read mail",kind:"tool"});
  const capability={family:"capability",key:contract.id} as const;
  const g=graph(()=>discovery());
  let reads=0;
  const provider:CapabilityProvider={list:async()=>[contract],get:async()=>contract,getFresh:async(t,id)=>{
    assert.equal(t,"A");assert.equal(id,contract.id);return ++reads===1?contract:undefined;
  }};
  await assert.rejects(new RepresentationSelection(g,async()=>true,provider).select(identity,{target:capability,modes:["static"]}),/REPRESENTATION_CAPABILITY_CHANGED_RETRY/);
  let revisions=0;
  const bundleProvider:CapabilityProvider={...provider,getFresh:async()=>contract,resolveBundle:async(t,fresh)=>{
    assert.equal(t,"A");assert.equal(fresh,true);return {capabilities:[contract],version:++revisions};
  }};
  await assert.rejects(new RepresentationSelection(g,async()=>true,bundleProvider).select(identity,{target:capability,modes:["static"]}),/REPRESENTATION_CAPABILITY_CHANGED_RETRY/);
  const stable:CapabilityProvider={...bundleProvider,resolveBundle:async()=>({capabilities:[contract],version:7,publicationDigest:"b".repeat(64)})};
  const selected=await new RepresentationSelection(g,async()=>true,stable).select(identity,{target:capability,modes:["static"]});
  assert.equal(selected?.provenance.capability?.bundle?.revision,7);
  assert.equal(selected?.authority,"none");
});
test("trusted policy callbacks cannot mutate caller identity or candidate provenance",async()=>{
  const raw={...identity};
  const service=new RepresentationSelection(graph(()=>discovery()),async(i,s,t)=>{
    i.tenantId="B";s.identity.key="tampered";t.key="other";return true;
  });
  const result=await service.select(raw,{target,modes:["static"]});
  assert.equal(raw.tenantId,"A");
  assert.equal(result?.surface.identity.key,"a");
  assert.deepEqual(result?.provenance.target,target);
});
test("actor representation requires fresh reconciliation, not just a cached profile",async()=>{
  const service=new RepresentationSelection(graph(()=>discovery()),async()=>true,undefined,{
    registry:{get:()=>undefined},resolvePersona:async()=>null
  });
  await assert.rejects(service.select(identity,{target:{family:"actor",key:"laia"},modes:["static"]}),/REPRESENTATION_FRESH_ACTOR_PROVIDER_REQUIRED/);
});
