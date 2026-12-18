import {codeGitTarget} from "./execution/code-checkout-identity.ts";
import {createHash} from "node:crypto";
import {z} from "zod";
import type {TenantScopedStore} from "../db-tenant.ts";
import {currentTenantScope} from "../tenant-scope.ts";
import type {AgentTask,Project} from "../../../../packages/domain/src/agent.ts";

const id=z.string().min(1).max(200);
const sha=z.string().regex(/^[a-f0-9]{40}$/);
const base=z.strictObject({id,tenantId:id,owner:id,projectId:id,version:z.number().int().positive(),createdAt:z.string(),updatedAt:z.string()});
const campaignInput=z.strictObject({projectId:id,name:z.string().trim().min(1).max(200),objective:z.string().trim().min(1).max(4000),repositoryId:z.string().regex(/^[0-9]{1,30}$/),branch:z.string().min(1).max(255),baseline:sha});
const campaignRow=base.extend({name:campaignInput.shape.name,objective:campaignInput.shape.objective,repositoryId:campaignInput.shape.repositoryId,branch:campaignInput.shape.branch,baseline:sha,state:z.enum(["planned","active","paused","closed"])});
const turnInput=z.strictObject({campaignId:id,ordinal:z.number().int().positive().safe(),objective:campaignInput.shape.objective,expectedHead:sha});
const turnRow=base.extend({campaignId:id,ordinal:turnInput.shape.ordinal,objective:turnInput.shape.objective,expectedHead:sha,taskIds:z.array(id).max(1000)});
export type CodeCampaign=z.infer<typeof campaignRow>;
export type CodeMacroturn=z.infer<typeof turnRow>;
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const campaignKind="code_campaign",turnKind="code_macroturn";
type Db=Pick<TenantScopedStore,"get"|"list"|"insertIfAbsent"|"compareAndSwap">;

// Organizational records only. Neither campaign status nor a macroturn
// grants a capability, approves a task, or claims execution.
export class CodeCampaignStore{
 constructor(private readonly db:Db,private readonly tenantId:string,private readonly owner:string){}
 private scope(){
  const s=currentTenantScope();
  if(s?.tenantId!==this.tenantId||s.actorId!==this.owner)throw Error("CODE_CAMPAIGN_SCOPE_DENIED");
 }
 private bound<T extends {tenantId:string;owner:string}>(r:T):T{
  if(r.tenantId!==this.tenantId||r.owner!==this.owner)throw Error("CODE_CAMPAIGN_BINDING_MISMATCH");
  return r;
 }
 private async project(projectId:string){
  this.scope();
  const p=await this.db.get<Project>(this.owner,"projects",projectId);
  if(!p||p.id!==projectId||p.status==="archived")throw Error("CODE_PROJECT_NOT_AVAILABLE");
  return p;
 }
 async listCampaigns(){
  this.scope();
  const rows=await this.db.list(this.owner,campaignKind,{limit:200});
  return rows.map(raw=>this.bound(campaignRow.parse(raw)));
 }
 async listMacroturns(campaignId:string){
  const campaign=await this.getCampaign(campaignId);
  const rows=await this.db.list(this.owner,turnKind,{limit:1000});
  const turns=rows.map(raw=>this.bound(turnRow.parse(raw))).filter(row=>row.campaignId===campaign.id&&row.projectId===campaign.projectId).sort((a,b)=>a.ordinal-b.ordinal);
  // Canonical task records are the source of truth; recover links even after a crash between writes.
  const tasks=await this.db.list<AgentTask>(this.owner,"tasks",{limit:1000});
  return turns.map(turn=>({...turn,taskIds:[...new Set([...turn.taskIds,...tasks.filter(task=>task.tenantId===this.tenantId&&task.assignedBy===this.owner&&task.state.projectId===turn.projectId&&task.state.codeCampaignId===campaign.id&&task.state.codeMacroturnId===turn.id).map(task=>task.id)])]}));
 }
 async getCampaign(campaignId:string){
  this.scope();
  const r=this.bound(campaignRow.parse(await this.db.get(this.owner,campaignKind,campaignId)));
  if(r.id!==campaignId)throw Error("CODE_CAMPAIGN_BINDING_MISMATCH");
  return r;
 }
 async createCampaign(raw:unknown,requestId:string){
  const input=campaignInput.parse(raw);
  await this.project(input.projectId);
  const campaignId=hash([this.tenantId,this.owner,"campaign",id.parse(requestId)]);
  const now=new Date().toISOString();
  const row:CodeCampaign={...input,id:campaignId,tenantId:this.tenantId,owner:this.owner,version:1,state:"planned",createdAt:now,updatedAt:now};
  if(await this.db.insertIfAbsent(this.owner,campaignKind,row))return row;
  const prior=await this.getCampaign(campaignId);
  if(Object.keys(input).some(k=>prior[k as keyof typeof input]!==input[k as keyof typeof input]))throw Error("CODE_CAMPAIGN_IDEMPOTENCY_CONFLICT");
  return prior;
 }
 async setCampaignState(campaignId:string,expectedVersion:number,next:CodeCampaign["state"]){
  const prior=await this.getCampaign(campaignId);
  const transitions:Record<CodeCampaign["state"],CodeCampaign["state"][]>={planned:["active","closed"],active:["paused","closed"],paused:["active","closed"],closed:[]};
  if(prior.version!==expectedVersion||!transitions[prior.state].includes(next))throw Error("CODE_CAMPAIGN_TRANSITION_DENIED");
  if(next==="active")await this.project(prior.projectId);
  const saved=await this.db.compareAndSwap<CodeCampaign>(this.owner,campaignKind,campaignId,{version:expectedVersion,state:prior.state},{version:expectedVersion+1,state:next,updatedAt:new Date().toISOString()});
  if(!saved)throw Error("CODE_CAMPAIGN_VERSION_CONFLICT");
  return this.bound(campaignRow.parse(saved));
 }
 async getMacroturn(turnId:string){
  this.scope();
  const r=this.bound(turnRow.parse(await this.db.get(this.owner,turnKind,turnId)));
  if(r.id!==turnId)throw Error("CODE_MACROTURN_BINDING_MISMATCH");
  const campaign=await this.getCampaign(r.campaignId);
  if(campaign.projectId!==r.projectId)throw Error("CODE_MACROTURN_BINDING_MISMATCH");
  return r;
 }
 // Resolve only persisted planning records; this is not execution authorization.
 async resolveGitTarget(campaignId:string,turnId:string){
  const turn=await this.getMacroturn(turnId);
  const campaign=await this.getCampaign(campaignId);
  if(turn.campaignId!==campaign.id||turn.projectId!==campaign.projectId)throw Error("CODE_MACROTURN_BINDING_MISMATCH");
  if(campaign.state!=="active")throw Error("CODE_CAMPAIGN_NOT_ACTIVE");
  await this.project(campaign.projectId);
  return codeGitTarget.parse({repositoryId:campaign.repositoryId,branch:campaign.branch,expectedHead:turn.expectedHead});
 }
 async planMacroturn(raw:unknown){
  const input=turnInput.parse(raw);
  const campaign=await this.getCampaign(input.campaignId);
  await this.project(campaign.projectId);
  const turnId=hash([this.tenantId,this.owner,campaign.id,input.ordinal]);
  const existing=await this.db.get(this.owner,turnKind,turnId);
  if(existing){const prior=await this.getMacroturn(turnId);if(prior.objective!==input.objective||prior.expectedHead!==input.expectedHead)throw Error("CODE_MACROTURN_ORDINAL_CONFLICT");return prior;}
  if(campaign.state!=="active")throw Error("CODE_CAMPAIGN_NOT_ACTIVE");
  const now=new Date().toISOString();
  const row:CodeMacroturn={...input,id:turnId,tenantId:this.tenantId,owner:this.owner,projectId:campaign.projectId,version:1,taskIds:[],createdAt:now,updatedAt:now};
  if(await this.db.insertIfAbsent(this.owner,turnKind,row))return row;
  const prior=await this.getMacroturn(turnId);
  if(prior.objective!==input.objective||prior.expectedHead!==input.expectedHead)throw Error("CODE_MACROTURN_ORDINAL_CONFLICT");
  return prior;
 }
 async linkTask(turnId:string,taskId:string,expectedVersion:number){
  const turn=await this.getMacroturn(turnId);
  const task=await this.db.get<AgentTask>(this.owner,"tasks",taskId);
  if(!task||task.id!==taskId||task.tenantId!==this.tenantId||task.assignedBy!==this.owner||task.state.projectId!==turn.projectId||task.state.codeCampaignId!==turn.campaignId||task.state.codeMacroturnId!==turn.id)throw Error("CODE_TASK_BINDING_MISMATCH");
  if(turn.taskIds.includes(taskId))return turn;
  if(turn.version!==expectedVersion||turn.taskIds.length>=1000)throw Error("CODE_MACROTURN_VERSION_CONFLICT");
  const saved=await this.db.compareAndSwap<CodeMacroturn>(this.owner,turnKind,turnId,{version:expectedVersion},{version:expectedVersion+1,taskIds:[...turn.taskIds,taskId],updatedAt:new Date().toISOString()});
  if(!saved)throw Error("CODE_MACROTURN_VERSION_CONFLICT");
  return this.bound(turnRow.parse(saved));
 }
}
