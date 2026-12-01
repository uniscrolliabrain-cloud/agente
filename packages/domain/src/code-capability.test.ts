import { test } from "node:test";
import assert from "node:assert/strict";
import { codeCapabilityContractSchema } from "./code-capability.ts";
const read = {id:"code.repo.read",name:"Read repo",version:"1.0.0",kind:"tool",risk:"low",idempotency:"idempotent",requiresApproval:false,retryable:true,permissions:["repo.read"],sideEffects:[{kind:"read",target:"repo",reversible:true}]};
test("explicit read contract accepted",()=>assert.equal(codeCapabilityContractSchema.safeParse(read).success,true));
test("implicit risk rejected",()=>{const {risk,...rest}=read;assert.equal(codeCapabilityContractSchema.safeParse(rest).success,false)});
test("implicit effects rejected",()=>{const {sideEffects,...rest}=read;assert.equal(codeCapabilityContractSchema.safeParse(rest).success,false)});
test("write without approval rejected",()=>assert.equal(codeCapabilityContractSchema.safeParse({...read,risk:"high",sideEffects:[{kind:"write",target:"repo",reversible:true}]}).success,false));
test("unsafe retry rejected",()=>assert.equal(codeCapabilityContractSchema.safeParse({...read,idempotency:"at-most-once"}).success,false));
