import assert from "node:assert/strict";
import { test } from "node:test";
import { resolvePublishedKnowledgeReferences } from "../apps/server/src/engine/agents/personas/actor-knowledge.ts";
test("G15 rejects ambiguous, retired and narrative document references",()=>{
  const b={ref:"manual",tenantId:"company-a",identityId:"agntia-laia",documentId:"doc-1",revision:1,status:"indexed",verified:true,classification:"professional"};
  const resolve=(bindings:unknown[])=>resolvePublishedKnowledgeReferences("company-a","agntia-laia",["manual"],bindings);
  assert.deepEqual(resolve([b]).resolved,[{ref:"manual",documentId:"doc-1",revision:1}]);
  for(const bindings of [[],[b,b],[{...b,status:"retired"}],[{...b,verified:false}],[{...b,classification:"narrative"}]])
    assert.deepEqual(resolve(bindings).unresolved,["manual"]);
  assert.throws(()=>resolve([{...b,tenantId:"company-b"}]),/KNOWLEDGE_SCOPE/);
});
