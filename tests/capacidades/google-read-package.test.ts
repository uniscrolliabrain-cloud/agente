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
  assert.deepEqual((await search({query:"presupuestos"},ctx)).output,[{id:"file-a",name:"Presupuesto",mimeType:"text/plain"}]);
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
