import assert from "node:assert/strict";
import { test } from "node:test";
import { createGoogleReadPackage, type GoogleReadConnection } from "../../apps/server/src/engine/capabilities/google-read-package.ts";
import { validateCapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import type { CapabilityExecutionContext } from "../../packages/domain/src/capability-package.ts";

test("C8 Drive connector rejects foreign identity, forged connection and revocation", async () => {
  let calls = 0;
  let checks = 0;
  let revoke = false;
  const connection: GoogleReadConnection = {
    tenantId:"a",actorId:"owner",connectionId:"drive-a",revision:"1",
    client:{
      async listDriveFiles(query,pageSize) {
        calls++;
        assert.equal(query,"presupuestos");
        assert.equal(pageSize,20);
        return [{id:"file-a",name:"Presupuesto",mimeType:"text/plain"}];
      },
      async readDriveFile(fileId) {
        calls++;
        return {file:{id:fileId,name:"Presupuesto",mimeType:"text/plain"},text:"fixture"};
      },
    },
  };
  const pkg = createGoogleReadPackage({
    async resolve() { return connection; },
    async current() { checks++; return !revoke || checks % 2 === 1; },
  });
  assert.equal(validateCapabilityPackage(pkg).capabilities.length,2);
  const ctx:CapabilityExecutionContext = {tenantId:"a",actorId:"owner",idempotencyKey:"claim",signal:new AbortController().signal};
  const search = pkg.executors.search_drive_files;
  const read = pkg.executors.read_drive_file;
  await assert.rejects(search({query:"presupuestos",connectionId:"drive-b"},ctx));
  await assert.rejects(search({query:"presupuestos"},{...ctx,tenantId:"b"}),/GOOGLE_READ_SCOPE_MISMATCH/);
  await assert.rejects(read({fileId:"../secret"},ctx));
  await assert.rejects(read({fileId:"file-a"},{...ctx,idempotencyKey:""}),/GOOGLE_READ_CLAIM_REQUIRED/);
  assert.equal(calls,0);
  assert.deepEqual((await search({query:"presupuestos"},ctx)).output,{source:{provider:"google-drive",connectionId:"drive-a",revision:"1",tenantId:"a",actorId:"owner"},files:[{id:"file-a",name:"Presupuesto",mimeType:"text/plain"}],pageSize:20,coverage:"single-page"});
  assert.equal(checks,2);
  revoke = true;
  await assert.rejects(read({fileId:"file-a"},ctx),/GOOGLE_READ_REVOKED/);
  assert.equal(calls,2);
});

 test("Drive connector sanitizes provider failures and rejects nonserializable results", async () => {
  const ctx:CapabilityExecutionContext = {tenantId:"a",actorId:"owner",idempotencyKey:"request",signal:new AbortController().signal};
  const connection:GoogleReadConnection = {tenantId:"a",actorId:"owner",connectionId:"drive-a",revision:"1",client:{
    async listDriveFiles(){throw new Error("provider response with confidential details");},
    async readDriveFile(){return undefined as never;},
  }};
  const pkg=createGoogleReadPackage({async resolve(){return connection;},async current(){return true;}});
  await assert.rejects(pkg.executors.search_drive_files({query:"x"},ctx),{message:"GOOGLE_READ_PROVIDER_FAILED"});
  await assert.rejects(pkg.executors.read_drive_file({fileId:"a"},ctx),{message:"GOOGLE_READ_OUTPUT_INVALID"});
});

test("Drive search rejects duplicate IDs and responses above requested page size",async()=>{
 const ctx:CapabilityExecutionContext={tenantId:"a",actorId:"owner",idempotencyKey:"request",signal:new AbortController().signal};
 const file={id:"a",name:"A",mimeType:"text/plain"};
 let files=[file,file];
 const connection:GoogleReadConnection={tenantId:"a",actorId:"owner",connectionId:"c",revision:"1",client:{async listDriveFiles(){return files;},async readDriveFile(){return {file};}}};
 const pkg=createGoogleReadPackage({async resolve(){return connection;},async current(){return true;}});
 await assert.rejects(pkg.executors.search_drive_files({query:"x"},ctx),/GOOGLE_READ_OUTPUT_INVALID/);
 files=[file,{...file,id:"b"}];
 await assert.rejects(pkg.executors.search_drive_files({query:"x",pageSize:1},ctx),/GOOGLE_READ_OUTPUT_INVALID/);
 await assert.rejects(pkg.executors.read_drive_file({fileId:"b"},ctx),/GOOGLE_READ_OUTPUT_INVALID/);
});


test("Drive read cannot publish a result cancelled during final authorization",async()=>{
 const controller=new AbortController();
 const ctx:CapabilityExecutionContext={tenantId:"a",actorId:"owner",idempotencyKey:"request",signal:controller.signal};
 let checks=0;
 const connection:GoogleReadConnection={tenantId:"a",actorId:"owner",connectionId:"c",revision:"1",client:{
   async listDriveFiles(){return [{id:"f",name:"Fixture",mimeType:"text/plain"}];},
   async readDriveFile(){throw Error("unexpected");},
 }};
 const pkg=createGoogleReadPackage({async resolve(){return connection;},async current(){if(++checks===2)controller.abort();return true;}});
 await assert.rejects(pkg.executors.search_drive_files({query:"fixture"},ctx),{name:"AbortError"});
 assert.equal(checks,2);
});


test("Drive never propagates private details from authorization failures or invalid inputs",async()=>{
 const ctx:CapabilityExecutionContext={tenantId:"a",actorId:"owner",idempotencyKey:"request",signal:new AbortController().signal};
 let phase="resolve",checks=0,calls=0;
 const connection:GoogleReadConnection={tenantId:"a",actorId:"owner",connectionId:"c",revision:"1",client:{
  async listDriveFiles(){calls++;return [{id:"f",name:"Fixture",mimeType:"text/plain"}];},
  async readDriveFile(){throw Error("unexpected");},
 }};
 const pkg=createGoogleReadPackage({async resolve(){if(phase==="resolve")throw Error("private account details");return connection;},
 async current(){checks++;if(phase==="before"||(phase==="after"&&checks===2))throw Error("private provider details");return true;}});
 const search=pkg.executors.search_drive_files;
 await assert.rejects(search({query:"x",secret:"private"},ctx),{message:"GOOGLE_READ_INPUT_INVALID"});
 await assert.rejects(search({query:"x"},ctx),{message:"GOOGLE_READ_DENIED"});
 phase="before";await assert.rejects(search({query:"x"},ctx),{message:"GOOGLE_READ_DENIED"});
 assert.equal(calls,0);
 phase="after";checks=0;await assert.rejects(search({query:"x"},ctx),{message:"GOOGLE_READ_REVOKED"});
 assert.equal(calls,1);
});
test("Drive input and resource scope cannot be mutated by authorization port",async()=>{
 const ctx:CapabilityExecutionContext={tenantId:"a",actorId:"owner",idempotencyKey:"request",signal:new AbortController().signal};
 const connection:GoogleReadConnection={tenantId:"a",actorId:"owner",connectionId:"c",revision:"1",client:{
 async listDriveFiles(){throw Error("unexpected");},async readDriveFile(fileId){assert.equal(fileId,"f");return {file:{id:"f",name:"Fixture",mimeType:"text/plain"}};}
 }};
 const pkg=createGoogleReadPackage({async resolve(_ctx,scope){
 assert.equal(Reflect.set(scope,"operation","search_drive_files"),false);
 assert.equal(Reflect.set(scope.input as object,"fileId","other"),false);
 return connection;},async current(){return true;}});
 assert.equal((await pkg.executors.read_drive_file({fileId:"f"},ctx)).outcome,"confirmed");
});


test("Drive rejects invalid or changed connection provenance without publishing data",async()=>{
 const ctx:CapabilityExecutionContext={tenantId:"a",actorId:"owner",idempotencyKey:"request",signal:new AbortController().signal};
 let calls=0;
 const connection:GoogleReadConnection={tenantId:"a",actorId:"owner",connectionId:"c".repeat(201),revision:"1",client:{
 async listDriveFiles(){calls++;connection.revision="2";return [{id:"f",name:"Fixture",mimeType:"text/plain"}];},
 async readDriveFile(){throw Error("unexpected");}
 }};
 const pkg=createGoogleReadPackage({async resolve(){return connection;},async current(){return true;}});
 await assert.rejects(pkg.executors.search_drive_files({query:"fixture"},ctx),{message:"GOOGLE_READ_SCOPE_MISMATCH"});
 assert.equal(calls,0);
 connection.connectionId="c";
 await assert.rejects(pkg.executors.search_drive_files({query:"fixture"},ctx),{message:"GOOGLE_READ_SCOPE_MISMATCH"});
 assert.equal(calls,1);
});
