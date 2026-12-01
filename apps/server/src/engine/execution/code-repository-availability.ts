import {createHash} from "node:crypto";
import {z} from "zod";
import type {AgentTask} from "../../../../../packages/domain/src/agent.ts";
import type {TenantScopedStore} from "../../db-tenant.ts";
import {currentTenantScope} from "../../tenant-scope.ts";
import {CODE_ONBOARDING_SOP} from "./code-onboarding-admission.ts";
import {codeRevisionWorkKey,type CodeRepositoryRevisionStore} from "./code-repository-revision.ts";
import type {CodeOnboardingPlanStore} from "./code-onboarding-plan-store.ts";
import type {CodeOnboardingReceipts} from "./code-onboarding-receipts.ts";

const digest=z.string().regex(/^[a-f0-9]{64}$/);
type Observation=NonNullable<Awaited<ReturnType<CodeRepositoryRevisionStore["current"]>>>["observation"];
type Scope={tenantId:string;owner:string};
type Deps={
 db:Pick<TenantScopedStore,"get">;
 revisions:CodeRepositoryRevisionStore;
 plans:CodeOnboardingPlanStore;
 receipts:CodeOnboardingReceipts;
 authorize(scope:Scope,observation:Observation):Promise<boolean>;
 // Trusted provider must establish current artifact/session availability,
 // not just report that installation once completed.
 verifyAvailable(scope:Scope,request:Observation & {planDigest:string;taskId:string;receiptId:string}):Promise<boolean>;
};
export class CodeRepositoryAvailability {
 constructor(private readonly scope:Scope,private readonly deps:Deps){}
 async read(repositoryId:string,rawPlanDigest:string){
  const {tenantId,owner}=this.scope;
  if(!owner||currentTenantScope()?.tenantId!==tenantId)throw Error("CODE_AVAILABILITY_SCOPE_DENIED");
  const planDigest=digest.parse(rawPlanDigest);
  const head=await this.deps.revisions.current(repositoryId);
  if(!head)return {state:"unobserved"} as const;
  const o=head.observation;
  if(!await this.deps.authorize(this.scope,o))return {state:"authorization_required"} as const;
  const plan=await this.deps.plans.get(planDigest);
  if(plan.tenantId!==tenantId||plan.repositoryId!==repositoryId||plan.revision!==o.revision)return {state:"stale_plan"} as const;
  if(plan.state!=="candidate")return {state:plan.state} as const;
  const workKey=codeRevisionWorkKey(tenantId,owner,o,planDigest);
  // Matches AgentService.createTask's durable idempotency identity.
  const taskId=createHash("sha256").update("task:"+workKey).digest("hex");
  const task=await this.deps.db.get<AgentTask>(owner,"tasks",taskId);
  if(!task)return {state:"onboarding_required"} as const;
  const expected={...o,planDigest};
  const input=task.input.codeOnboarding;
  if(task.id!==taskId||task.tenantId!==tenantId||task.kind!=="sop"||task.input.sopId!==CODE_ONBOARDING_SOP||task.input.codeWorkKey!==workKey||!input||typeof input!=="object"||Object.entries(expected).some(([k,v])=>(input as Record<string,unknown>)[k]!==v))throw Error("CODE_AVAILABILITY_TASK_MISMATCH");
  if(task.status!=="succeeded")return {state:"not_prepared",taskId,taskStatus:task.status} as const;
  const receipt=await this.deps.receipts.read({tenantId,owner,taskId,repositoryId,revision:o.revision,planDigest});
  if(receipt.state!=="confirmed")return {state:receipt.state,taskId} as const;
  const available=await this.deps.verifyAvailable(this.scope,{...expected,taskId,receiptId:receipt.receiptId});
  const latest=await this.deps.revisions.current(repositoryId);
  if(!latest||latest.epoch!==head.epoch||!await this.deps.authorize(this.scope,o))return {state:"stale_observation"} as const;
  return available?{state:"prepared",taskId,receiptId:receipt.receiptId,revision:o.revision} as const:{state:"reconciliation_required",taskId} as const;
 }
}
