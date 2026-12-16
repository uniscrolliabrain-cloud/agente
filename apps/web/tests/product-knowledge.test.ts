import test from "node:test";
import assert from "node:assert/strict";
import {searchLibrary,sourceSummary,relatedTo,type KnowledgeItem} from "../src/product/knowledge/library.ts";
import {projectKnowledge,projectSources} from "../src/product/knowledge/projection.ts";
const now=Date.parse("2026-12-16T00:00:00Z");
const ref={source:"knowledge",kind:"memory",id:"a",revision:"1"};
const item:KnowledgeItem={ref,title:"Información comercial",category:"semantic",status:"Declaración atribuida"};
test("search respects expiry and accents",()=>{
 assert.deepEqual(searchLibrary([item],"informacion",now),[item]);
 assert.deepEqual(searchLibrary([{...item,expiresAt:"2026-12-15T00:00:00Z"}],"",now),[]);
});
test("sources are not treated as verified from declarations",()=>{
 assert.deepEqual(sourceSummary([{ref,state:"declared"},{ref,state:"declared"}],"partial"),{declared:1,available:0,unavailable:0,coverage:"partial"});
});
test("relationships require exact revisions and visible endpoints",()=>{
 const b={...item,ref:{...ref,id:"b"}};
 const e={id:"e",from:ref,to:b.ref,kind:"derived_from" as const};
 assert.equal(relatedTo(ref,[item,b],[e],now)[0]?.direction,"source");
 assert.deepEqual(relatedTo(ref,[item,{...b,ref:{...b.ref,revision:"2"}}],[e],now),[]);
});
test("projection respects tenant and does not invent source availability",()=>{
 const row={id:"a",tenantId:"t",revision:1,title:"A",epistemic:"hypothesis",memoryKind:"semantic" as const,lifecycle:"active",createdAt:"2026-12-16"};
 assert.equal(projectKnowledge(row,"other",now),null);
 assert.equal(projectKnowledge(row,"t",now)?.status,"Hipótesis");
 const detail={...row,kind:"memory",body:"A",evidence:[{id:"b",tenantId:"t",revision:1,kind:"card"}]};
 assert.equal(projectSources(detail,"t")[0]?.state,"declared");
 assert.deepEqual(projectSources(detail,"other"),[]);
});
