import assert from "node:assert/strict";
import {test} from "node:test";
import {validateDocumentPage} from "../src/workspaces/documents-explorer/live-document-model.ts";
const row={id:"same",name:"informe.pdf",mimeType:"application/pdf",size:12,pageCount:1,createdAt:"2026-12-09",url:"not-authorized"};
test("foreign tenant and duplicate identifiers rejected",()=>{const p={tenantId:"A",items:[row],nextCursor:null};assert.throws(()=>validateDocumentPage(p,"B"));assert.throws(()=>validateDocumentPage({...p,items:[row,row]},"A"));});
test("metadata projection strips signed urls and rejects invalid size",()=>{const p={tenantId:"A",items:[row],nextCursor:null};assert.equal("url" in validateDocumentPage(p,"A").items[0],false);assert.throws(()=>validateDocumentPage({...p,items:[{...row,size:-1}]},"A"));});
