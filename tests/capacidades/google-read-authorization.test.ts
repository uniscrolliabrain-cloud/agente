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
