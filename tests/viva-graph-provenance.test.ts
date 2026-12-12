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
  await assert.rejects(store.apply({...record("A","alice","b"),evidence:[ref("a")]},"2"),/COGNITIVE_DEPENDENCY_CYCLE/);
  // Old rows may predate this writer: the serving boundary independently denies cycles.
  const old={...record("A","alice","b"),evidence:[ref("a")]};
  await db.rawQuery("INSERT INTO cognition_v2_objects(tenant,id,revision,kind,data,sequence) VALUES($1,$2,$3,$4,$5::jsonb,$6)",["A","b",1,"card",JSON.stringify(old),"2"]);
  const context=new ContextServingFacade(store,{authorize:async()=>true});
  assert.equal(await context.resolve(identity,"a"),null);
  await store.apply(record("A","alice","parent"),"3");
  await assert.rejects(store.apply({...record("A","alice","bad-kind"),evidence:[{...ref("parent"),kind:"memory"}]},"4"),/COGNITIVE_DEPENDENCY_BINDING_INVALID/);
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
  assert.deepEqual(await graph.evidencePulse(identity,"parent",1),[ref("child")]);
  assert.deepEqual(await graph.evidencePulse(identity,"parent",2),[]);
  assert.deepEqual(await graph.evidencePulse({...identity,actorId:"bob",owner:"bob"},"parent",1),[]);
  await db.rawQuery("UPDATE cognition_v2_edges SET edge_digest=$2 WHERE tenant=$1",["A","0".repeat(64)]);
  await assert.rejects(graph.neighbors(identity,"parent"),/GRAPH_EDGE_PROVENANCE_INVALID/);
  await store.revoke("A","proposal");
  assert.equal(await graph.neighbors(identity,"child"),null);
  assert.ok(await graph.neighbors(identity,"parent"));
  assert.deepEqual(await graph.evidencePulse(identity,"parent",1),[]);
 }finally{await db.close();}
});


test("graph pulse rejects a revoked edge between initial traversal and final delivery",async()=>{
 const db=await createStore();
 try{
  await installCognitionV2(db);const store=new CognitiveProjectionStore(db),projector=new CognitiveProjector(store);
  const sink=new DurableEventSink(db,db,new Set(["A"]));
  await store.apply(record("A","alice","parent"),"1");
  const child={...record("A","alice","child"),evidence:[ref("parent")]};
  await sink.write({id:"pulse-proposal",schemaVersion:"1.0",tenantId:"A",owner:"alice",type:"cognition.v2.record.proposed",emittedAt:child.createdAt,source:{kind:"system",id:"test"},payload:{record:child}});
  await projector.tick("A");
  const graph=new CognitiveGraphQuery(new ContextServingFacade(store,{authorize:async()=>true}));
  const original=graph.neighbors.bind(graph);let calls=0;
  graph.neighbors=async(...args:Parameters<typeof original>)=>{
   const result=await original(...args);
   if(++calls===1&&result?.edges.length)await store.revoke("A",String((result.edges[0] as {id:string}).id));
   return result;
  };
  await assert.rejects(graph.evidencePulse(identity,"parent",1),/GRAPH_CHANGED_RETRY/);
 }finally{await db.close();}
});
