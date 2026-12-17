import test from "node:test";
import assert from "node:assert/strict";
import {previewable,type DocumentItem,type DocumentContent} from "../src/product/documents/model.ts";
import type {Read} from "../src/product/base/contracts.ts";
const item:DocumentItem={ref:{source:"registered-files",kind:"document",id:"a",revision:"r1"},name:"Archivo",mimeType:"text/markdown",size:3,createdAt:"2026-12-17T00:00:00Z"};
const content=(mime:string,revision="r1"):Read<DocumentContent>=>({state:"ready",coverage:"complete",asOf:"2026-12-17T00:00:00Z",value:{ref:{...item.ref,revision},blob:new Blob(["abc"],{type:mime})}});
test("exact MIME and revision are required even within same preview category",()=>{
 assert.equal(previewable(item,content("text/markdown"))?.kind,"text");
 assert.equal(previewable(item,content("text/plain")),null);
 assert.equal(previewable(item,content("text/markdown","r2")),null);
 assert.equal(previewable({...item,ref:{...item.ref,revision:undefined}},content("text/markdown")),null);
});
test("active formats and PDF are never embedded",()=>{
 for(const mime of ["image/svg+xml","text/html","application/pdf"])assert.equal(previewable({...item,mimeType:mime},content(mime)),null);
});
