import {test} from "node:test";
import assert from "node:assert/strict";
import {validateDocumentPage,mergeDocumentPage} from "../src/workspaces/documents-explorer/live-document-model.ts";
import {validRef,validateList,validateDetail,type Ref,type Detail} from "../src/workspaces/knowledge-v1/knowledge-read-model.ts";
import {validateStudyGraph,type StudyGraph} from "../src/workspaces/knowledge-v1/study-read-model.ts";
const date="2026-12-12T10:00:00Z",tenants=["agntiapro-fixture","dev-fixture","academy-fixture"];
const row={id:"doc",name:"Borrador",mimeType:"application/pdf",size:12,createdAt:date,pageCount:1};
const cursor={cursorId:"doc",cursorUpdatedAt:date};
function ref(tenantId:string):Ref{return {id:"memory",tenantId,revision:1,title:"Lead",epistemic:"hypothesis",memoryKind:"semantic",lifecycle:"active",createdAt:date};}
test("document pages across three fixture companies retain only metadata and reject foreign tenant",()=>{
 for(const tenant of tenants){
  const page=validateDocumentPage({tenantId:tenant,items:[{...row,body:"not projected"}],nextCursor:{...cursor,extra:"not projected"}},tenant);
  assert.deepEqual(page.items,[row]);assert.deepEqual(page.nextCursor,cursor);
  assert.throws(()=>mergeDocumentPage([row],page,cursor));
  for(const other of tenants.filter(t=>t!==tenant))assert.throws(()=>validateDocumentPage(page,other));
  assert.throws(()=>validateDocumentPage({...page,nextCursor:{...cursor,cursorUpdatedAt:"bad"}},tenant));
 }
});
test("knowledge rejects stale, revoked, malformed and cross-tenant references",()=>{
 for(const tenant of tenants){
  const r=ref(tenant),d:Detail={...r,kind:"memory",body:"fixture",evidence:[{id:"source",tenantId:tenant,revision:1,kind:"card"}]};
  assert.equal(validateDetail(d,r,tenant).body,"fixture");
  assert.equal(validateList([r],tenant,"semantic").length,1);
  assert.equal(validRef({...r,expiresAt:date},tenant,Date.parse(date)),false);
  assert.equal(validRef({...r,lifecycle:"revoked"},tenant),false);
  assert.throws(()=>validateDetail({...d,revision:2},r,tenant));
  assert.throws(()=>validateDetail({...d,evidence:[{...d.evidence[0]!,revision:0}]},r,tenant));
  for(const other of tenants.filter(t=>t!==tenant))assert.throws(()=>validateDetail({...d,evidence:[{...d.evidence[0]!,tenantId:other}]},r,tenant));
 }
});
test("study graph is descriptive and rejects foreign evidence and changed root",()=>{
 const tenant=tenants[0]!,root={id:"memory",revision:1,kind:"memory" as const};
 const graph:StudyGraph={tenantId:tenant,root,nodes:[{...ref(tenant),kind:"memory"}],edges:[],truncated:false,authority:"none",generatedAt:date,sourceAsOf:null};
 assert.equal(validateStudyGraph(graph,tenant,root).authority,"none");
 assert.throws(()=>validateStudyGraph({...graph,nodes:[{...graph.nodes[0]!,tenantId:tenants[1]!}]},tenant,root));
 assert.throws(()=>validateStudyGraph(graph,tenant,{...root,revision:2}));
});
