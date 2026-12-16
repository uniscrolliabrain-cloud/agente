import assert from "node:assert/strict";
import { buildCapabilityInstallations } from "../../apps/server/src/capability-installations.ts";
import { test } from "node:test";
import { CapabilityRegistry, TenantScopedCapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { isGoogleDriveReadCapability, createGoogleReadPackage, type GoogleReadAuthorization } from "../../apps/server/src/engine/capabilities/google-read-package.ts";
import { installGoogleReadPackage } from "../../apps/server/src/engine/capabilities/google-read-install.ts";
import { CapabilityRunner } from "../../apps/server/src/engine/execution/capability-runner.ts";
import { OperationExecutor, singleStep } from "../../apps/server/src/engine/authority/operations.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentRole, AgentTask } from "../../packages/domain/src/agent.ts";
import type { TaskContext } from "../../apps/server/src/engine/worker.ts";
import type { ToolExecutor } from "../../apps/server/src/engine/execution/tool-executors.ts";

test("installed Drive read passes the existing governed operation circuit, with denial and revocation", async()=>{
  let calls=0, allowed=true, revoked=false, revokeDuringRead=false;
  const auth:GoogleReadAuthorization={
    async resolve(ctx){
      return {tenantId:ctx.tenantId,actorId:ctx.actorId,connectionId:"drive-a",revision:"g1",client:{
        async listDriveFiles(){calls++;if(revokeDuringRead)revoked=true;return [{id:"f1",name:"Fixture",mimeType:"text/plain"}];},
        async readDriveFile(){throw Error("unexpected read");},
      }};
    },
    async current(){return !revoked;},
  };
  const registry=new CapabilityRegistry(), executors=new Map<string,ToolExecutor>();
  const pin=digest(createGoogleReadPackage(auth).manifest);
  const target={registry,executors};
  assert.deepEqual(await installGoogleReadPackage(target,auth,{mode:"live",capabilityMode:"tenant"}),[]);
  await assert.rejects(installGoogleReadPackage(target,auth,{mode:"live",capabilityMode:"legacy",manifestDigest:pin}),/GOOGLE_READ_GOVERNED_LIVE_REQUIRED/);
  await assert.rejects(installGoogleReadPackage(target,auth,{mode:"live",capabilityMode:"tenant",manifestDigest:"0".repeat(64)}),/PACKAGE_DIGEST_MISMATCH/);
  assert.equal(executors.size,0);
  await installGoogleReadPackage(target,auth,{mode:"live",capabilityMode:"tenant",manifestDigest:pin});
  const contract=(await registry.get("search_drive_files"))!;
  const provider=new TenantScopedCapabilityRegistry({async resolve(tenantId){
    return {version:1,capabilities:tenantId==="a"?[contract]:[]};
  }},0);
  const runner=new CapabilityRunner(registry,executors,{
    async canExecuteTool(){return {allowed};},async canExecuteAction(){return {allowed};},
  },async()=>({name:"reader",active:true} as AgentRole),undefined,"governed_v2",undefined,provider);
  const execution={tenantId:"a",owner:"alice",actorId:"alice",roleId:"reader",role:"agent" as const,requestId:"task-a",taskId:"task-a"};
  const step={id:"run",title:"Drive",capabilityId:contract.id,dependsOn:[],status:"pending" as const,inputs:{query:"fixture"}};
  const options={expectedContractDigest:digest(contract)};
  allowed=false;
  await assert.rejects(runner.readWithResult(execution,step,options),/authz denied/);
  allowed=true;
  await assert.rejects(runner.readWithResult({...execution,tenantId:"b"},step,options),/not found/);
  assert.equal(calls,0);
  revokeDuringRead=true;
  await assert.rejects(runner.readWithResult(execution,step,options),/GOOGLE_READ_REVOKED/);
  revoked=false;revokeDuringRead=false;
  let task={id:"task-a",tenantId:"a",assignedBy:"alice",state:{roleId:"reader",operation:{
    decisionId:"d1",procedure:singleStep(contract.id,2),digests:{[contract.id]:digest(contract)},input:{query:"fixture"},
    operation:contract.id,requiresApproval:false,reads:[contract.id],step:0,results:{},
  }},evidence:[],plan:[{id:"run",title:"Drive",status:"pending"}]} as unknown as AgentTask;
  const events:string[]=[];
  const ctx:TaskContext={signal:new AbortController().signal,async guard(){},async guardEffect(){},
    async checkpoint(patch){task={...task,...patch};return task;},
    async event(kind){events.push(kind);},async busEvent(){}};
  const op=new OperationExecutor({runner,requiresFreshReadAuthorization:isGoogleDriveReadCapability,store:{
    async get<T>(){return {status:"accepted",taskId:"task-a",tenantId:"a",owner:"alice",roleId:"reader"} as T;},
    async compareAndSwap<T>(){return null as T|null;},
  }});
  const result=await op.execute("alice",task,ctx);
  assert.equal(result.status,"succeeded");
  assert.equal(calls,2);
  assert.equal(events.includes("result"),true);
  const saved=task.state.operation as {step:number;results:Record<string,{value:{source:{connectionId:string}};contractDigest:string}>};
  assert.equal(saved.step,1);
  assert.equal(saved.results.run.value.source.connectionId,"drive-a");
  assert.equal(saved.results.run.contractDigest,digest(contract));
  assert.equal(result.evidence?.[0]?.excerpt,"External read completed; access to content requires fresh authorization.");
  revoked=true;
  await assert.rejects(op.execute("alice",task,ctx),/EXTERNAL_READ_CHECKPOINT_REAUTH_REQUIRED/);
  assert.equal(calls,2,"resuming must not redispatch or expose previous read");

});

test("Google native package uses the common deployment pin map, without provider calls",async()=>{
 const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>();
 const auth:GoogleReadAuthorization={async resolve(){throw Error("unexpected");},async current(){return false;}};
 const manifest=createGoogleReadPackage(auth).manifest;
 const pins=JSON.stringify([{packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest)}]);
 const [installation]=buildCapabilityInstallations(pins);
 assert.equal(installation.packageName,manifest.packageName);
 const target={registry,executors};
 await assert.rejects(installation.install(target),/GOOGLE_READ_TRUSTED_CONTEXT_REQUIRED/);
 assert.equal(executors.size,0);
 const context={mode:"live" as const,capabilityMode:"tenant",google:{async connection(){throw Error("unexpected");},async accessToken(){throw Error("unexpected");}},authorizeWorkspaceRead:async()=>false};
 assert.deepEqual(await installation.install(target,context),["read_drive_file","search_drive_files"]);
 assert.equal(executors.size,2);
});


test("native Drive installer rejects conflicting pin sources before registry mutation",async()=>{
 const auth:GoogleReadAuthorization={async resolve(){throw Error("unexpected");},async current(){return false;}};
 const manifest=createGoogleReadPackage(auth).manifest;
 const pin={packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest)};
 const target={registry:new CapabilityRegistry(),executors:new Map<string,ToolExecutor>()};
 const options={mode:"live",capabilityMode:"tenant",pin};
 await assert.rejects(installGoogleReadPackage(target,auth,{...options,manifestDigest:"0".repeat(64)}),/GOOGLE_READ_PIN_IDENTITY_MISMATCH/);
 await assert.rejects(installGoogleReadPackage(target,auth,{...options,pin:{...pin,origin:"connector:other"}}),/GOOGLE_READ_PIN_IDENTITY_MISMATCH/);
 assert.equal(target.executors.size,0);
 assert.deepEqual(await installGoogleReadPackage(target,auth,{...options,manifestDigest:pin.manifestDigest}),["read_drive_file","search_drive_files"]);
});


test("Drive operation denies downstream consumption and optional bypass before dispatch",async()=>{
 const contractId="read_drive_file";
 let calls=0;
 const runner={async readWithResult(){calls++;throw Error("unexpected");},async runWithResult(){calls++;throw Error("unexpected");}};
 const op=new OperationExecutor({runner,requiresFreshReadAuthorization:isGoogleDriveReadCapability,store:{
   async get<T>(){return {status:"accepted",taskId:"t",tenantId:"a",owner:"alice",roleId:"reader"} as T;},
   async compareAndSwap<T>(){return null as T|null;},
 }});
 const procedure=singleStep(contractId,2);
 const state={decisionId:"d",procedure,digests:{[contractId]:"a".repeat(64)},input:{fileId:"f"},operation:contractId,requiresApproval:false,reads:[contractId],step:0,results:{}};
 const task={id:"t",tenantId:"a",assignedBy:"alice",state:{roleId:"reader",operation:state},evidence:[],plan:[]} as unknown as AgentTask;
 const ctx:TaskContext={signal:new AbortController().signal,async guard(){},async checkpoint(){throw Error("unexpected checkpoint");},async event(){},async busEvent(){}};
 const composite={...procedure,steps:[...procedure.steps,{id:"save",capabilityId:"save_artifact",input:{},required:true}]};
 for(const changed of [{...state,procedure:composite},{...state,procedure:{...procedure,steps:procedure.steps.map(step=>({...step,required:false}))}},{...state,reads:[]}]){
   await assert.rejects(op.execute("alice",{...task,state:{...task.state,operation:changed}},ctx),/EXTERNAL_READ_STANDALONE_REQUIRED/);
 }
 assert.equal(calls,0);
});


test("both native Drive exports consume the C8 installer and governed tenant runner without live credentials",async()=>{
 const auth:GoogleReadAuthorization={async resolve(ctx){return {tenantId:ctx.tenantId,actorId:ctx.actorId,connectionId:"fixture-drive",revision:"g1",client:{
 async listDriveFiles(){return [{id:"f",name:"Fixture",mimeType:"text/plain"}];},
 async readDriveFile(fileId){return {file:{id:fileId,name:"Fixture",mimeType:"text/plain"},text:"synthetic-content"};}
 }};},async current(){return true;}};
 const registry=new CapabilityRegistry(),executors=new Map<string,ToolExecutor>();
 const manifest=createGoogleReadPackage(auth).manifest;
 assert.deepEqual(await installGoogleReadPackage({registry,executors},auth,{mode:"live",capabilityMode:"tenant",manifestDigest:digest(manifest)}),["read_drive_file","search_drive_files"]);
 const contracts=await Promise.all(manifest.capabilities.map(c=>registry.get(c.id)));
 assert.ok(contracts.every(Boolean));
 const provider=new TenantScopedCapabilityRegistry({async resolve(tenantId){return {version:1,capabilities:tenantId==="a"?manifest.capabilities:[]};}},0);
 let allowed=true;
 const runner=new CapabilityRunner(registry,executors,{async canExecuteTool(){return {allowed};},async canExecuteAction(){return {allowed};}},async()=>({name:"reader",active:true} as AgentRole),undefined,"governed_v2",undefined,provider);
 for(const contract of manifest.capabilities){
   const ctx={tenantId:"a",owner:"alice",actorId:"alice",roleId:"reader",role:"agent" as const,requestId:"req-"+contract.id,taskId:"task-"+contract.id};
   const step={id:"run",title:"Drive",capabilityId:contract.id,dependsOn:[],status:"pending" as const,inputs:contract.id==="read_drive_file"?{fileId:"f"}:{query:"fixture"}};
   const options={expectedContractDigest:digest(contract)};
   const result=await runner.readWithResult(ctx,step,options);
   assert.equal(result.contractDigest,digest(contract));
   const value=result.value as {source:{connectionId:string;tenantId:string};text?:string;files?:unknown[]};
   assert.equal(value.source.connectionId,"fixture-drive");
   assert.equal(value.source.tenantId,"a");
   if(contract.id==="read_drive_file")assert.equal(value.text,"synthetic-content");
   else assert.equal(value.files?.length,1);
   allowed=false;
   await assert.rejects(runner.readWithResult(ctx,step,options),/authz denied/);
   allowed=true;
   const controller=new AbortController();controller.abort();
   await assert.rejects(runner.readWithResult(ctx,step,{...options,signal:controller.signal}));
 }
});
