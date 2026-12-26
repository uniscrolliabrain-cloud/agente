import {z} from "zod";
import type {AgentService} from "../service.ts";
import type {CodeRepositoryRevisionStore} from "./code-repository-revision.ts";
import {codeRevisionWorkKey} from "./code-repository-revision.ts";
import type {CodeOnboardingPlanStore} from "./code-onboarding-plan-store.ts";
import {currentTenantScope} from "../../tenant-scope.ts";
import type {CodeOnboardingPort} from "./code-onboarding-handler.ts";
import type {TenantScopedStore} from "../../db-tenant.ts";
import type {AgentTask} from "../../../../../packages/domain/src/agent.ts";

export const CODE_ONBOARDING_SOP="code.repository.onboard";
const request=z.strictObject({repositoryId:z.string().regex(/^[0-9]{1,30}$/),revision:z.string().regex(/^[a-f0-9]{40}$/),connectionId:z.string().min(1),connectionGeneration:z.number().int().nonnegative(),planDigest:z.string().regex(/^[a-f0-9]{64}$/)});
type Request=z.infer<typeof request>;
type Scope={tenantId:string;owner:string};
type Deps={
 tasks:Pick<AgentService,"createTask"|"codeOnboardingReady">;
 db:Pick<TenantScopedStore,"get"|"compareAndSwap">;
 revisions:CodeRepositoryRevisionStore;
 plans:CodeOnboardingPlanStore;
 // Trusted policy resolver must re-read the current grant and connection.
 authorize(scope:Scope,input:Request):Promise<boolean>;
 authorizeReviewedPlan?(scope:Scope,input:Request):Promise<boolean>;
};
export class CodeOnboardingAdmission {
 constructor(private readonly scope:Scope,private readonly deps:Deps){}
 private assertScope(){
  if(!this.scope.owner||currentTenantScope()?.tenantId!==this.scope.tenantId)throw Error("CODE_TASK_SCOPE_DENIED");
 }
 private async check(input:Request){
  this.assertScope();
  if(!await this.deps.authorize(this.scope,input))throw Error("CODE_TASK_AUTHORIZATION_REQUIRED");
  const head=await this.deps.revisions.current(input.repositoryId);
  const {planDigest,...observation}=input;
  if(!head||Object.entries(observation).some(([k,v])=>head.observation[k as keyof typeof observation]!==v))throw Error("CODE_TASK_REVISION_STALE");
  const plan=await this.deps.plans.get(planDigest);
  if(plan.missingManifestInspection.length||plan.units.some(u=>u.toolchain==="python"))throw Error("CODE_PLAN_INSPECTION_INCOMPLETE");
  if(plan.state!=="candidate"||plan.tenantId!==this.scope.tenantId||plan.repositoryId!==input.repositoryId||plan.revision!==input.revision)throw Error("CODE_TASK_PLAN_NOT_ADMITTED");
  if(!this.deps.authorizeReviewedPlan||!await this.deps.authorizeReviewedPlan(this.scope,input))throw Error("CODE_PLAN_REVIEW_REQUIRED");
 }
 private key(input:Request){
  const {planDigest,...observation}=input;
  return codeRevisionWorkKey(this.scope.tenantId,this.scope.owner,observation,planDigest);
 }
 private parseTask(task:AgentTask){
  if(task.tenantId!==this.scope.tenantId||task.kind!=="sop"||task.input.sopId!==CODE_ONBOARDING_SOP)throw Error("CODE_TASK_BINDING_MISMATCH");
  const input=request.parse(task.input.codeOnboarding);
  if(task.input.codeWorkKey!==this.key(input))throw Error("CODE_TASK_WORK_KEY_MISMATCH");
  return input;
 }
 // Held until canonical typed dispatch is mounted. Never send this SOP to
 // generic execution merely because an observation exists.
 async stage(raw:unknown){
  const input=request.parse(raw);
  await this.check(input);
  const key=this.key(input);
  const task=await this.deps.tasks.createTask(this.scope.owner,{
   kind:"sop",title:"Prepare repository revision",prompt:"Prepare the authorized repository revision in an isolated sandbox.",
   input:{sopId:CODE_ONBOARDING_SOP,codeOnboarding:input,codeWorkKey:key}
  },key,true);
  const actual=this.parseTask(task);
  if(this.key(actual)!==key)throw Error("CODE_TASK_BINDING_MISMATCH");
  return task;
 }
 // Only trusted host calls this after configuring the canonical handler.
 // Never reactivate completed, cancelled or previously attempted work.
 async activate(taskId:string){
  this.assertScope();
  if(!this.deps.tasks.codeOnboardingReady)throw Error("CODE_ONBOARDING_NOT_CONFIGURED");
  const task=await this.deps.db.get<AgentTask>(this.scope.owner,"tasks",taskId);
  if(!task||task.id!==taskId)throw Error("CODE_TASK_NOT_FOUND");
  const input=this.parseTask(task);
  await this.check(input);
  if(task.status!=="paused"||task.attempts!==0||task.leaseId||task.actionId)throw Error("CODE_TASK_NOT_ACTIVATABLE");
  const next=await this.deps.db.compareAndSwap<AgentTask>(this.scope.owner,"tasks",taskId,
   {status:"paused",attempts:0,leaseId:task.leaseId??null,input:task.input,state:task.state},
   {status:"queued",updatedAt:new Date().toISOString()});
  if(!next)throw Error("CODE_TASK_ACTIVATION_CONFLICT");
  return next;
 }
 async resolve(owner:string,taskId:string){
  this.assertScope();
  if(owner!==this.scope.owner)throw Error("CODE_TASK_SCOPE_DENIED");
  const task=await this.deps.db.get<AgentTask>(owner,"tasks",taskId);
  if(!task||task.id!==taskId)throw Error("CODE_TASK_NOT_FOUND");
  const input=this.parseTask(task);
  await this.check(input);
  return {tenantId:this.scope.tenantId,owner,taskId,repositoryId:input.repositoryId,revision:input.revision,planDigest:input.planDigest};
 }
 authority():Pick<CodeOnboardingPort,"resolve"|"authorize">{
  return {resolve:(owner,id)=>this.resolve(owner,id),authorize:async binding=>{
   const resolved=await this.resolve(binding.owner,binding.taskId);
   return Object.entries(resolved).every(([k,v])=>binding[k as keyof typeof binding]===v);
  }};
 }
}
