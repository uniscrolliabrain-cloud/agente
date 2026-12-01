import assert from "node:assert/strict";
import {test} from "node:test";
import {capabilityScopeMode,capabilityRunnerProfile} from "../apps/server/src/engine/capabilities/registry.ts";
import {CognitionV2Runtime} from "../apps/server/src/engine/cognition/v2/runtime.ts";
import {createApp} from "../apps/server/src/app.ts";
import type {Store} from "../apps/server/src/db.ts";
import type {Config} from "../apps/server/src/config.ts";
import type {TenantService} from "../apps/server/src/engine/tenant.ts";

test("published or required tenant bundles cannot select legacy dispatch profile",()=>{
  for(const env of [{VIVA_DOMAIN_PUBLICATION_REQUIRED:"true"},{TENANT_CAPABILITY_BUNDLES:"required"}]){
    const mode=capabilityScopeMode(env);
    assert.equal(capabilityRunnerProfile(mode,env),"governed_v2");
    assert.throws(()=>capabilityRunnerProfile(mode,{...env,CAPABILITY_RUNNER_PROFILE:"legacy_v1"}),/CAPABILITY_GOVERNED_PROFILE_REQUIRED/);
  }
  assert.equal(capabilityRunnerProfile("legacy",{}),"legacy_v1");
  assert.equal(capabilityRunnerProfile("legacy",{CAPABILITY_RUNNER_PROFILE:"governed_v2"}),"governed_v2");
  assert.throws(()=>capabilityScopeMode({VIVA_DOMAIN_PUBLICATION_REQUIRED:"yes"}),/CAPABILITY_PUBLICATION_FLAG_INVALID/);
  assert.throws(()=>capabilityRunnerProfile("legacy",{CAPABILITY_RUNNER_PROFILE:"typo"}),/CAPABILITY_RUNNER_PROFILE_INVALID/);
});
test("composition preflight rejects required cognition missing or invalid tenant configuration before touching store",async()=>{
  const keys=["VIVA_DOMAIN_PUBLICATION_REQUIRED","TENANT_CAPABILITY_BUNDLES","CAPABILITY_RUNNER_PROFILE","COGNITION_V2_TENANTS","OBSERVER_LLM_ENABLED","MULTI_TENANT_SHARED"] as const;
  const old=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  const forbidden=new Proxy({}, {get(){throw Error("STORE_MUST_NOT_BE_TOUCHED");}}) as Store;
  try{
    for(const k of keys)delete process.env[k];
    process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED="true";
    await assert.rejects(createApp(forbidden,{} as Config),/VIVA_REQUIRED_COGNITION_TENANTS/);
    process.env.COGNITION_V2_TENANTS="A,A";
    await assert.rejects(createApp(forbidden,{} as Config),/VIVA_TENANT_CONFIG_INVALID/);
    process.env.COGNITION_V2_TENANTS="A";
    process.env.MULTI_TENANT_SHARED="true";
    await assert.rejects(createApp(forbidden,{} as Config),/COGNITION_V2_SHARED_RLS_NOT_CERTIFIED/);
  }finally{for(const k of keys){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];}}
});
test("cognition runtime cannot be composed with a second unrelated Store",()=>{
  const a={} as Store,b={} as Store;
  assert.throws(()=>new CognitionV2Runtime(a,b,new Set(["A"]),{} as TenantService),/COGNITION_V2_TRANSACTION_STORE_MISMATCH/);
});
