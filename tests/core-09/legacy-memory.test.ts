import {test} from "node:test";
import assert from "node:assert/strict";
import {createStore} from "../../apps/server/src/db.ts";
import {MemoryService,publishProfileFact} from "../../apps/server/src/engine/memory.ts";
import type {RagService} from "../../apps/server/src/engine/rag.ts";
test("forgotten and invalid-expiry memories never enter recall",async()=>{
 const db=await createStore();
 try{
 const svc=new MemoryService(db,{} as RagService);
 const {memory}=await svc.remember("A:alice","horario nueve");
 await svc.forget("A:alice",memory.id);
 await db.put("A:alice","memories",{...memory,id:"invalid",expiresAt:"invalid"});
 assert.deepEqual(await svc.searchMemories("A:alice","horario"),[]);
 assert.deepEqual(await svc.searchMemories("A:alice",""),[]);
 }finally{await db.close();}
});
test("concurrent same-version profile facts cannot both claim creation",async()=>{
 const db=await createStore();
 try{
 const results=await Promise.allSettled(["9","10"].map(value=>publishProfileFact(db,"A:alice",{key:"hours",value,version:1,origin:"test"})));
 assert.equal(results.filter(x=>x.status==="fulfilled").length,1);
 assert.equal(results.filter(x=>x.status==="rejected").length,1);
 }finally{await db.close();}
});
