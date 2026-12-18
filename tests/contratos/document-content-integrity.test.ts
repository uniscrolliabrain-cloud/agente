import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {verifyDocumentBytes} from "../../apps/server/src/document-content-integrity.ts";
test("document bytes require exact size and durable digest",()=>{
 const bytes=Buffer.from("hola");
 const expected={size:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex")};
 assert.equal(verifyDocumentBytes(bytes,expected),true);
 assert.equal(verifyDocumentBytes(Buffer.from("adios"),expected),false);
 assert.equal(verifyDocumentBytes(Buffer.from("chau"),expected),false);
 assert.equal(verifyDocumentBytes(bytes,{...expected,sha256:""}),false);
});
test("invalid size or digest never grants a verified revision",()=>{
 const bytes=Buffer.alloc(0);
 assert.equal(verifyDocumentBytes(bytes,{size:0,sha256:createHash("sha256").update(bytes).digest("hex")}),false);
 assert.equal(verifyDocumentBytes(Buffer.from("x"),{size:1,sha256:"g".repeat(64)}),false);
});
