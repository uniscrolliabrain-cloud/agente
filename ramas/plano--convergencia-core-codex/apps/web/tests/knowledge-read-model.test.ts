import {test} from "node:test";
import assert from "node:assert/strict";
import {validateList,validateDetail,validRef,validateRecall,matchingReference,type Ref,type Detail} from "../src/workspaces/knowledge-v1/knowledge-read-model.ts";
const r:Ref={id:"m",tenantId:"A",revision:1,title:"Recuerdo",epistemic:"hypothesis",memoryKind:"semantic",lifecycle:"active",createdAt:"2026-12-09T00:00:00Z"};
test("foreign, expired and duplicate references fail closed",()=>{assert.throws(()=>validateList([r],"B","semantic"));assert.throws(()=>validateList([r,r],"A","semantic"));assert.equal(validRef({...r,expiresAt:"2000-01-01T00:00:00Z"},"A"),false);});
test("detail must preserve exact revision and tenant",()=>{const d:Detail={...r,kind:"memory",body:"x",evidence:[]};assert.equal(validateDetail(d,r,"A").body,"x");assert.throws(()=>validateDetail({...d,revision:2},r,"A"));assert.throws(()=>validateDetail({...d,evidence:[{id:"s",tenantId:"B",revision:1,kind:"card"}]},r,"A"));});

test("P03 recall strips undeclared data and validates provenance and degraded envelope",()=>{
 const raw={hits:[{...r,body:"not a list field",visibility:{owner:"hidden"}}],degraded:false,reason:null};
 const result=validateRecall(raw,"A","semantic");
 assert.equal("body" in result.hits[0],false);
 assert.equal("visibility" in result.hits[0],false);
 assert.throws(()=>validateRecall({...raw,degraded:"false"},"A","semantic"));
 assert.throws(()=>validateRecall({...raw,hits:[{...r,epistemic:"invented"}]},"A","semantic"));
 assert.throws(()=>validateRecall(raw,"B","semantic"));
 assert.equal(matchingReference(result.hits,r,"A")?.id,r.id);
 assert.equal(matchingReference([{...r,revision:2}],r,"A"),undefined);
 assert.equal(matchingReference([{...r,title:"changed without revision"}],r,"A"),undefined);
});
test("P03 detail rejects mismatched metadata and projects only allowed fields",()=>{
 const d={...r,kind:"memory",body:"x",evidence:[],visibility:{owner:"private"}} as Detail;
 assert.equal("visibility" in validateDetail(d,r,"A"),false);
 assert.throws(()=>validateDetail({...d,title:"changed"},r,"A"));
 assert.throws(()=>validateDetail({...d,epistemic:"verified_fact"},r,"A"));
});
