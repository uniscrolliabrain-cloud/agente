import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../../apps/server/src/db.ts";
import {installCognitionV2,CognitiveProjectionStore,DurableEventSink} from "../../apps/server/src/engine/cognition/v2/storage.ts";
import {ContextServingFacade} from "../../apps/server/src/engine/cognition/v2/context.ts";
import {FiveMemories} from "../../apps/server/src/engine/cognition/v2/memory.ts";
import {CognitiveProjector} from "../../apps/server/src/engine/cognition/v2/projector.ts";
test("autobiography deduplicates episodes and rejects revoked source",async()=>{
 const db=await createStore();
 try{
 await installCognitionV2(db);
 const store=new CognitiveProjectionStore(db),sink=new DurableEventSink(db,db,new Set(["A"]));
 const context=new ContextServingFacade(store,{authorize:async()=>true});
 const memory=new FiveMemories(context,sink),projector=new CognitiveProjector(store);
 const identity={tenantId:"A",actorId:"alice",owner:"alice",policyRevision:"1",purpose:"chat" as const};
 await sink.write({id:"source",tenantId:"A",owner:"alice",type:"sop.step_completed",schemaVersion:"1.0",emittedAt:new Date().toISOString(),source:{kind:"sop",id:"s"},payload:{sopId:"s",stepId:"step",index:0,title:"Paso"}});
 const episode=await memory.fromEvent(identity,"source","episodic");
 await projector.tick("A");
 const one=await memory.autobiographical(identity,[episode.id]);
 const duplicate=await memory.autobiographical(identity,[episode.id,episode.id]);
 assert.equal(one.id,duplicate.id);
 await store.revoke("A","source");
 await assert.rejects(memory.fromEvent(identity,"source","procedural"),/MEMORY_SOURCE_REVOKED/);
 }finally{await db.close();}
});
