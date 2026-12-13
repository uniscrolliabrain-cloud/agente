import assert from "node:assert/strict";
import {test} from "node:test";
import {validateDocumentPage,mergeDocumentPage,documentCursorKey,validateDocumentContinuation} from "../src/workspaces/documents-explorer/live-document-model.ts";
const row={id:"same",name:"informe.pdf",mimeType:"application/pdf",size:12,pageCount:1,createdAt:"2026-12-09",url:"not-authorized"};
test("foreign tenant and duplicate identifiers rejected",()=>{const p={tenantId:"A",items:[row],nextCursor:null};assert.throws(()=>validateDocumentPage(p,"B"));assert.throws(()=>validateDocumentPage({...p,items:[row,row]},"A"));});
test("metadata projection strips signed urls and rejects invalid size",()=>{const p={tenantId:"A",items:[row],nextCursor:null};assert.equal("url" in validateDocumentPage(p,"A").items[0],false);assert.throws(()=>validateDocumentPage({...p,items:[{...row,size:-1}]},"A"));});

test("P03 rejects cursor cycles across multiple pages and empty continuations",()=>{
 const a={cursorUpdatedAt:"2026-12-09T00:00:00Z",cursorId:"a"},b={...a,cursorId:"b"};
 const first=validateDocumentPage({tenantId:"A",items:[row],nextCursor:a},"A");
 const second=validateDocumentPage({tenantId:"A",items:[{...row,id:"b"}],nextCursor:b},"A");
 const seen=new Set<string>();validateDocumentContinuation(first,null,seen);seen.add(documentCursorKey(a));
 validateDocumentContinuation(second,a,seen);seen.add(documentCursorKey(b));
 assert.throws(()=>validateDocumentContinuation({...second,nextCursor:a},b,seen),/Cursor/);
 assert.throws(()=>validateDocumentPage({tenantId:"A",items:[],nextCursor:a},"A"));
 assert.throws(()=>mergeDocumentPage(first.items,{...second,items:[row]},a),/duplicad/);
 assert.deepEqual(mergeDocumentPage(first.items,second,a).map(x=>x.id),["same","b"]);
});
