import assert from "node:assert/strict";
import {test} from "node:test";
import {createStore} from "../apps/server/src/db.ts";
import {CognitiveProjectionStore,DurableEventSink,installCognitionV2} from "../apps/server/src/engine/cognition/v2/storage.ts";
import {CognitiveProjector} from "../apps/server/src/engine/cognition/v2/projector.ts";
import {ContextServingFacade} from "../apps/server/src/engine/cognition/v2/context.ts";
import {CognitiveGraphQuery} from "../apps/server/src/engine/cognition/v2/graph.ts";
import {cognitiveEdgeSchema} from "../packages/domain/src/cognition-v2.ts";
import type {SystemEvent} from "../apps/server/src/engine/events/types.ts";
import {record} from "./fixtures/cognition-v2/record.ts";
const identity={tenantId:"A",actorId:"alice",owner:"alice",purpose:"chat" as const,policyRevision:"1"};
const ref=(id:string,revision=1)=>({tenantId:"A",kind:"card" as const,id,revision});
test("dependency cycles and wrong endpoint kind cannot become available context",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);const store=new CognitiveProjectionStore(db);
  await store.apply({...record("A","alice","a"),evidence:[ref("b")]},"1");
  await store.apply({...record("A","alice","b"),evidence:[ref("a")]},"2");
  const context=new ContextServingFacade(store,{authorize:async()=>true});
  assert.equal(await context.resolve(identity,"a"),null);
  await assert.rejects(store.apply({...record("A","alice","self"),evidence:[ref("self")]},"3"),/COGNITIVE_DEPENDENCY_CYCLE/);
  assert.equal(cognitiveEdgeSchema.safeParse({id:"self",tenantId:"A",from:ref("a"),to:ref("a"),relation:"derived_from"}).success,false);
  assert.equal(cognitiveEdgeSchema.safeParse({id:"history",tenantId:"A",from:ref("a",2),to:ref("a"),relation:"supersedes"}).success,true);
 }finally{await db.close();}
});
test("graph uses exact proposal provenance and hides revoked dependencies",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);const store=new CognitiveProjectionStore(db),projector=new CognitiveProjector(store);
  const sink=new DurableEventSink(db,db,new Set(["A"]));
  await store.apply(record("A","alice","parent"),"1");
  const child={...record("A","alice","child"),evidence:[ref("parent")]};
  const event:SystemEvent={id:"proposal",schemaVersion:"1.0",tenantId:"A",owner:"alice",type:"cognition.v2.record.proposed",emittedAt:child.createdAt,source:{kind:"system",id:"test"},payload:{record:child}};
  await sink.write(event);
  await projector.tick("A");
  const graph=new CognitiveGraphQuery(new ContextServingFacade(store,{authorize:async()=>true}));
  const first=await graph.neighbors(identity,"parent");
  assert.equal(first?.edges.length,1);assert.equal(first?.authority,"none");
  await db.rawQuery("UPDATE cognition_v2_edges SET edge_digest=$2 WHERE tenant=$1",["A","0".repeat(64)]);
  await assert.rejects(graph.neighbors(identity,"parent"),/GRAPH_EDGE_PROVENANCE_INVALID/);
  await store.revoke("A","parent");
  assert.equal(await graph.neighbors(identity,"child"),null);
 }finally{await db.close();}
});
