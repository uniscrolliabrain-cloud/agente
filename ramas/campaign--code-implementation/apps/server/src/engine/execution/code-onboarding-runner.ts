import type {ExecutionContext,PlanStep} from "../../../../../packages/domain/src/index.ts";
import type {CapabilityRunner} from "./capability-runner.ts";
import type {CodeOnboardingPort} from "./code-onboarding-handler.ts";
type Binding=Parameters<CodeOnboardingPort["execute"]>[0];
export interface OnboardingRunnerDependencies{
 runner:Pick<CapabilityRunner,"run">;
 resolveExecution(binding:Binding,signal:AbortSignal):Promise<{context:ExecutionContext;step:PlanStep}>;
 readReceipt(binding:Binding):Promise<unknown>;
}
// Runner returns void, including on replay. Never infer confirmation from return.
export function onboardingRunner(deps:OnboardingRunnerDependencies):CodeOnboardingPort["execute"]{
 return async(binding,signal)=>{
  if(signal.aborted)throw Error("CODE_ONBOARDING_CANCELLED");
  const {context,step}=await deps.resolveExecution(binding,signal);
  if(context.tenantId!==binding.tenantId||context.owner!==binding.owner||context.taskId!==binding.taskId||step.capabilityId!=="code.repository.onboard")throw Error("CODE_RUNNER_SCOPE_DENIED");
  const expected={repositoryId:binding.repositoryId,revision:binding.revision,planDigest:binding.planDigest};
  const inputs=step.inputs as Record<string,unknown>;
  if(!inputs||Object.keys(inputs).length!==3||Object.entries(expected).some(([k,v])=>inputs[k]!==v))throw Error("CODE_RUNNER_PLAN_MISMATCH");
  if(signal.aborted)throw Error("CODE_ONBOARDING_CANCELLED");
  await deps.runner.run(context,step);
  return deps.readReceipt(binding);
 };
}
