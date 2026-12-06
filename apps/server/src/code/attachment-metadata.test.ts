import { test } from "node:test";
import assert from "node:assert/strict";
import { attachmentMetadata, codeAttachmentMetadata } from "./attachment-metadata.ts";

const valid={name:"Dashboard.tsx",mimeType:"text/plain",size:128};
test("preserves safe descriptive metadata",()=>{
 assert.deepEqual(attachmentMetadata(valid),valid);
 assert.equal(attachmentMetadata({...valid,name:"cafe\u0301.ts"}).name,"café.ts");
 assert.equal(attachmentMetadata({...valid,mimeType:"IMAGE/PNG"}).mimeType,"image/png");
 assert.equal(attachmentMetadata({...valid,name:"a/b\\c\u0000.ts"}).name,"a_b_c_.ts");
});
test("rejects invalid metadata and unsafe raw names",()=>{
 for(const patch of [{name:".."},{name:""},{name:"../a"},{name:"a\u202eb"},{name:"x".repeat(256)},{size:0},{size:1.5},{size:10485761},{mimeType:"text/plain; charset=utf-8"}]){
  assert.equal(codeAttachmentMetadata.safeParse({...valid,...patch}).success,false);
 }
});
