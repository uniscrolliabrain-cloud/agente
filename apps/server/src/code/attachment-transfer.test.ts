import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { transferCodeAttachment, transferCodeAttachments } from "./attachment-transfer.ts";

test("invalid transfer requests fail before accessing storage",async()=>{
 let accesses=0;
 const files={get:async()=>{accesses++;throw Error("unexpected access");},bytes:async()=>{accesses++;throw Error("unexpected access");}};
 const input={files,authorize:async()=>true,owner:"owner",tenantId:"tenant",sessionId:"session",runId:randomUUID(),base:"http://127.0.0.1:1",token:"x".repeat(32)};
 const id=randomUUID();
 for(const artifactIds of [[],[id,id],["../escape"],Array.from({length:6},()=>randomUUID())]){
  await assert.rejects(transferCodeAttachments({...input,artifactIds}),/CODE_ATTACHMENT_INVALID_COLLECTION/);
 }
 await assert.rejects(transferCodeAttachment({...input,artifactId:id,sessionId:"../escape"}),/CODE_ATTACHMENT_INVALID_SCOPE/);
 await assert.rejects(transferCodeAttachment({...input,artifactId:id,token:"short"}),/CODE_ATTACHMENT_CONFIG_REQUIRED/);
 assert.equal(accesses,0);
});

import { runInTenantScope } from "../tenant-scope.ts";
test("revoked while reading attachment bytes never stages them",async t=>{
 const id=randomUUID();
 let active=true;
 const upstream=t.mock.method(globalThis,"fetch",async()=>new Response());
 type Source=Parameters<typeof transferCodeAttachment>[0]["files"];
 const files:Source={
  get:async()=>({id,name:"hello.ts",mimeType:"text/plain",size:5}) as Awaited<ReturnType<Source["get"]>>,
  bytes:async()=>{active=false;return Buffer.from("hello");}
 };
 await assert.rejects(runInTenantScope({tenantId:"tenant",actorId:"owner"},()=>transferCodeAttachment({
  files,owner:"owner",tenantId:"tenant",sessionId:"session",runId:randomUUID(),base:"http://127.0.0.1:1",
  token:"x".repeat(32),artifactId:id,authorize:async()=>active
 })),/CODE_TRANSFER_REVOKED/);
 assert.equal(upstream.mock.callCount(),0);
});
