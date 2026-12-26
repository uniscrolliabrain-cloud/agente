import type {CapabilityRegistry} from "../capabilities/registry.ts";
import type {ToolExecutor} from "./tool-executors.ts";
import {registerCodeOnboarding,codeOnboardingCapability} from "./code-onboarding-capability.ts";
import {codeOnboardingExecutor,type OnboardingExecutorDependencies} from "./code-onboarding-executor.ts";
import {codeOnboardingHandler,type CodeOnboardingPort} from "./code-onboarding-handler.ts";
import {onboardingRunner,type OnboardingRunnerDependencies} from "./code-onboarding-runner.ts";
export async function mountCodeOnboarding(deps:{
 registry:CapabilityRegistry;
 executors:Map<string,ToolExecutor>;
 executor:OnboardingExecutorDependencies;
 runner:OnboardingRunnerDependencies;
 authority:Pick<CodeOnboardingPort,"resolve"|"authorize">;
}){
 const id=codeOnboardingCapability.id;
 if(deps.executors.has(id))throw Error("CODE_EXECUTOR_ALREADY_MOUNTED");
 const executor=codeOnboardingExecutor(deps.executor);
 const handler=codeOnboardingHandler({...deps.authority,execute:onboardingRunner(deps.runner),readStage:(binding,stage)=>deps.executor.stores(binding.tenantId,binding.owner).receipts.readStage(binding,stage)});
 await registerCodeOnboarding(deps.registry);
 deps.executors.set(id,executor);
 return handler;
}
