import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { runInTenantScope } from "../tenant-scope.ts";
import { resolveCodeAttachment } from "./attachment-source.ts";

test("attachment resolution requires scope and delegates owner authorization",async()=>{
 const id=randomUUID(), bytes=Buffer.from("hello");
 const calls:string[]=[];
 type Source=Parameters<typeof resolveCodeAttachment>[0];
 const files:Source={
  get:async(owner,key)=>{
   calls.push("get:"+owner);
   if(owner!=="owner-a"||key!==id)throw Error("not found");
   return {id,name:"hello.ts",mimeType:"text/plain",size:bytes.length} as Awaited<ReturnType<Source["get"]>>;
  },
  bytes:async(owner,key,tenant)=>{
   calls.push("bytes:"+owner+":"+tenant);
   if(owner!=="owner-a"||key!==id||tenant!=="tenant-a")throw Error("not found");
   return bytes;
  },
 };
 const scoped=<T>(fn:()=>T)=>runInTenantScope({tenantId:"tenant-a",actorId:"owner-a"},fn);
 await assert.rejects(resolveCodeAttachment(files,"owner-a","tenant-a",id));
 await assert.rejects(scoped(()=>resolveCodeAttachment(files,"owner-a","tenant-b",id)));
 await assert.rejects(scoped(()=>resolveCodeAttachment(files,"owner-a","tenant-a","../bad")));
 assert.deepEqual(calls,[]);
 await assert.rejects(scoped(()=>resolveCodeAttachment(files,"owner-b","tenant-a",id)));
 assert.deepEqual(calls,["get:owner-b"]);
 const result=await scoped(()=>resolveCodeAttachment(files,"owner-a","tenant-a",id));
 assert.equal(result.sha256,createHash("sha256").update(bytes).digest("hex"));
 assert.deepEqual(calls,["get:owner-b","get:owner-a","bytes:owner-a:tenant-a"]);
});
