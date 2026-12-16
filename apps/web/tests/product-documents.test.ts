import test from "node:test";
import assert from "node:assert/strict";
import {filterDocuments,formatSize,formatName,previewKind,type DocumentItem} from "../src/product/documents/model.ts";
import {projectDocument} from "../src/product/documents/projection.ts";
const item:DocumentItem={ref:{source:"files",kind:"document",id:"a"},name:"Propuesta económica.pdf",mimeType:"application/pdf",size:1200,createdAt:"2026-12-16T00:00:00Z"};
test("search ignores accents without modifying source",()=>{
 const items=[item,{...item,ref:{...item.ref,id:"b"},name:"Contrato.pdf"}];
 assert.deepEqual(filterDocuments(items,{query:"economica"}),[item]);
 assert.equal(filterDocuments(items,{mimeType:"text/plain"}).length,0);
 assert.equal(items[0],item);
});
test("sort and duplicate references",()=>{
 const b={...item,ref:{...item.ref,id:"b"},size:2000};
 assert.deepEqual(filterDocuments([item,b],{sort:"size"}),[b,item]);
 assert.throws(()=>filterDocuments([item,item],{}));
});
test("human formats and sizes",()=>{
 assert.equal(formatName("application/pdf"),"PDF");
 assert.equal(formatSize(1200),"1,2 KB");
 assert.equal(formatSize(-1),"Tamaño desconocido");
});
test("active formats cannot be embedded",()=>{
 assert.equal(previewKind("image/svg+xml"),"download");
 assert.equal(previewKind("text/html"),"download");
 assert.equal(previewKind("image/png"),"image");
 assert.equal(previewKind("application/pdf"),"pdf");
 assert.equal(previewKind("text/plain; charset=utf-8"),"text");
});
test("metadata projection does not invent revision or content",()=>{
 const projected=projectDocument({id:"a",name:"Archivo",mimeType:"text/plain",size:5,createdAt:item.createdAt,pageCount:0});
 assert.equal(projected.ref.revision,undefined);
 assert.equal(projected.ref.source,"registered-files");
 assert.equal("url" in projected,false);
});
