import {codeCapabilityContractSchema} from "../../../../../packages/domain/src/code-capability.ts";
import type {CapabilityRegistry} from "../capabilities/registry.ts";
export const codeOnboardingCapability=codeCapabilityContractSchema.parse({
 id:"code.repository.onboard",version:"1.0.0",name:"Prepare repository sandbox",kind:"tool",
 description:"Prepare an authorized immutable repository revision in an isolated sandbox.",
 inputs:{repositoryId:"string",revision:"git-sha",planDigest:"sha256"},
 outputs:{receiptId:"string"},
 sideEffects:[{kind:"write",target:"isolated repository sandbox",reversible:true}],
 permissions:["code.repository.onboard"],risk:"high",idempotency:"at-most-once",
 requiresApproval:true,retryable:false,tags:["code","onboarding"]
});
export async function registerCodeOnboarding(registry:CapabilityRegistry){
 if(await registry.get(codeOnboardingCapability.id))throw Error("CODE_CAPABILITY_ALREADY_REGISTERED");
 registry.register(structuredClone(codeOnboardingCapability));
}
