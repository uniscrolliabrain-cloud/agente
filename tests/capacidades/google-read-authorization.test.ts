import assert from "node:assert/strict";
import { test } from "node:test";
import { createGoogleReadAuthorization } from "../../apps/server/src/engine/capabilities/google-read-authorization.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";
import type { GoogleConnection } from "../../apps/server/src/google-auth.ts";
import type { CapabilityExecutionContext } from "../../packages/domain/src/capability-package.ts";

test("Google read binding denies missing scope, foreign tenant, revoked consent and generation drift",async()=>{
  const ctx:CapabilityExecutionContext={tenantId:"a",owner:"alice",actorId:"alice",idempotencyKey:"request",signal:new AbortController().signal};
  const scope={operation:"search_drive_files" as const,input:{query:"fixture"}};
  let allowed=true;
  let connection:GoogleConnection|null={id:"drive-a",tenantId:"a",provider:"google",account:"alice@example.test",
    scopes:["https://www.googleapis.com/auth/drive.readonly"],write:false,generation:"g1",authorizer:"alice",connectedAt:null};
  let tokenCalls=0;
  const auth=createGoogleReadAuthorization({
    async connection(owner){assert.equal(owner,"alice");return connection;},
    async accessToken(){tokenCalls++;throw Error("unexpected token call");},
  },async principal=>allowed&&principal.owner===principal.actorId);
  await assert.rejects(auth.resolve(ctx,scope),/GOOGLE_READ_DENIED/);
  await runInTenantScope({tenantId:"b",actorId:"alice"},async()=>{
    await assert.rejects(auth.resolve(ctx,scope),/GOOGLE_READ_DENIED/);
  });
  await runInTenantScope({tenantId:"a",actorId:"alice"},async()=>{
    await assert.rejects(auth.resolve({...ctx,owner:"bob"},scope),/GOOGLE_READ_DENIED/);
    const expected=await auth.resolve(ctx,scope);
    assert.equal(await auth.current(ctx,scope,expected),true);
    connection={...connection!,generation:"g2"};
    assert.equal(await auth.current(ctx,scope,expected),false);
    connection={...connection!,scopes:[]};
    await assert.rejects(auth.resolve(ctx,scope),/GOOGLE_READ_DENIED/);
    connection={...connection!,scopes:["https://www.googleapis.com/auth/drive.readonly"],tenantId:"b"};
    await assert.rejects(auth.resolve(ctx,scope),/GOOGLE_READ_DENIED/);
    connection={...connection!,tenantId:"a"};
    allowed=false;
    await assert.rejects(auth.resolve(ctx,scope),/GOOGLE_READ_DENIED/);
  });
  assert.equal(tokenCalls,0);
});


test("Google read binds exact account identity without disclosing it in the connection result",async()=>{
 const ctx:CapabilityExecutionContext={tenantId:"a",owner:"alice",actorId:"alice",idempotencyKey:"request",signal:new AbortController().signal};
 const scope={operation:"read_drive_file" as const,input:{fileId:"f"}};
 let connection:GoogleConnection={id:"drive-a",tenantId:"a",provider:"google",account:"alice@example.test",scopes:["https://www.googleapis.com/auth/drive.readonly"],write:false,generation:"g1",authorizer:"alice",connectedAt:null};
 const auth=createGoogleReadAuthorization({async connection(){return connection;},async accessToken(){throw Error("unexpected token");}},async()=>true);
 await runInTenantScope({tenantId:"a",actorId:"alice"},async()=>{
   const expected=await auth.resolve(ctx,scope);
   assert.equal(Object.hasOwn(expected,"account"),false);
   assert.equal(await auth.current(ctx,scope,{...expected}),false,"unbound connection object");
   connection={...connection,account:"other@example.test"};
   assert.equal(await auth.current(ctx,scope,expected),false);
 });
});

test("Google read cancellation during host policy check prevents credential lookup",async()=>{
 const controller=new AbortController();let lookups=0;
 const ctx:CapabilityExecutionContext={tenantId:"a",owner:"alice",actorId:"alice",idempotencyKey:"request",signal:controller.signal};
 const auth=createGoogleReadAuthorization({async connection(){lookups++;return null;},async accessToken(){throw Error("unexpected");}},async()=>{controller.abort();return true;});
 await runInTenantScope({tenantId:"a",actorId:"alice"},async()=>{
   await assert.rejects(auth.resolve(ctx,{operation:"search_drive_files",input:{query:"fixture"}}),{name:"AbortError"});
 });
 assert.equal(lookups,0);
});


test("Drive authorization pins immutable connection identity and consent authorizer",async()=>{
 const ctx:CapabilityExecutionContext={tenantId:"a",owner:"alice",actorId:"alice",idempotencyKey:"request",signal:new AbortController().signal};
 const scope={operation:"read_drive_file" as const,input:{fileId:"f"}};
 let connection:GoogleConnection={id:"drive-a",tenantId:"a",provider:"google",account:"alice@example.test",scopes:["https://www.googleapis.com/auth/drive.readonly"],write:false,generation:"g1",authorizer:"alice",connectedAt:null};
 const auth=createGoogleReadAuthorization({async connection(){return connection;},async accessToken(){throw Error("unexpected token");}},async()=>true);
 await runInTenantScope({tenantId:"a",actorId:"alice"},async()=>{
   const expected=await auth.resolve(ctx,scope);
   assert.equal(Object.isFrozen(expected),true);
   assert.equal(Reflect.set(expected,"revision","g2"),false);
   assert.equal(await auth.current(ctx,scope,expected),true);
   connection={...connection,authorizer:"bob"};
   assert.equal(await auth.current(ctx,scope,expected),false);
   connection={...connection,authorizer:"alice",generation:"g2"};
   assert.equal(await auth.current(ctx,scope,expected),false);
 });
});
