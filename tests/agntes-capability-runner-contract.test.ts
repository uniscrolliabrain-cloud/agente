import assert from "node:assert/strict";
import { test } from "node:test";
import { CapabilityRunner } from "../apps/server/src/engine/execution/capability-runner.ts";
import { CapabilityRegistry } from "../apps/server/src/engine/capabilities/registry.ts";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
test("G20 rejects ambiguous bundle before dispatch",async()=>{
  const contract=capabilityContractSchema.parse({id:"read",name:"Read",kind:"tool"});
  const provider={list:async()=>[contract],get:async()=>contract,resolveBundle:async()=>({version:1,capabilities:[contract,contract]})};
  const runner=new CapabilityRunner(new CapabilityRegistry(),new Map(),undefined,undefined,undefined,"legacy_v1",undefined,provider);
  await assert.rejects(runner.run({tenantId:"company-a"} as Parameters<typeof runner.run>[0],
    {id:"step",capabilityId:"read",inputs:{}} as Parameters<typeof runner.run>[1]),/CAPABILITY_BUNDLE_DUPLICATE/);
});
