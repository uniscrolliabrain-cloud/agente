import assert from "node:assert/strict";
import {test} from "node:test";
import {createHash,randomBytes,randomUUID} from "node:crypto";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {EventType,type BaseEvent,type RunAgentInput} from "@ag-ui/core";
import type {Observable} from "rxjs";
import {createStore} from "../apps/server/src/db.ts";
import {createApp} from "../apps/server/src/app.ts";
import {UserService} from "../apps/server/src/users.ts";
import {TenantService} from "../apps/server/src/engine/tenant.ts";
import {runInTenantScope} from "../apps/server/src/tenant-scope.ts";
import {CapabilityRegistry} from "../apps/server/src/engine/capabilities/registry.ts";
import {bootstrapCapabilities} from "../apps/server/src/engine/capabilities/bootstrap.ts";
import {compileTenantDomain} from "../scripts/lib/viva-domain-plan.ts";
import {applyProvision} from "../scripts/provision-vertical-slice.ts";
import type {VerticalSliceBundle} from "../scripts/lib/vertical-slice-bundle.ts";
import {compileActor,canonical,sha256} from "../packages/domain/src/actors/compiler.ts";
import {founderDigitalPositions} from "../packages/domain/src/actors/founder-organization.ts";
import {agentPersonaSchema} from "../packages/domain/src/agent-persona.ts";
import {agentRoleSchema,type AgentTask} from "../packages/domain/src/agent.ts";
import {sopSchema} from "../packages/domain/src/sop.ts";
import {testConfig} from "./helpers/config.ts";
import {digest} from "../apps/server/src/engine/cognition/v2/storage.ts";

function makeBundle(input: {
  suffix: string;
  displayName: string;
  version?: number;
  operationKey?: string;
  templateId?: string;
  slug?: string;
}): VerticalSliceBundle {
  const { suffix } = input;
  const slug = input.slug ?? `agencia-${suffix}`;
  return {
    schema: "VERTICAL_SLICE_BUNDLE_V1",
    version: input.version ?? 1,
    template: {
      id: input.templateId ?? `tpl_${suffix}aaaaaaaaaaaaaaa`,
      slug,
      name: input.displayName,
    },
    operationKey: input.operationKey ?? `op_${suffix}bbbbbbbbbbbbbbb`,
    zone: "eu-west",
    profile: {
      displayName: input.displayName,
      offer: `Captacion de leads de ${input.displayName}`,
      tone: "Directo, sin jerga",
    },
    installationMode: "existing-owner",
    persons: [],
    memberships: [],
    automations: [],
    connections: [{ id: `conn_${suffix}_pipeline`, provider: "postgres", kind: "dataset" }],
  };
}


const collect=(events:Observable<BaseEvent>)=>new Promise<BaseEvent[]>((resolve,reject)=>{
  const all:BaseEvent[]=[];events.subscribe({next:e=>all.push(e),error:reject,complete:()=>resolve(all)});
});

/** Actual installer + server composition + worker, not a second runtime.
 * Only model inference and the operator's offline publication approval
 * decisions are fixtures. Local artifact effect, PDP and activation HTTP
 * decisions are real. No external provider or OAuth callback is asserted. */
test("VIVA C10 owner-to-dossier positive slice (synthetic, isolated, local effect)",{timeout:90000},async t=>{
  const directory=await mkdtemp(join(tmpdir(),"viva-c10-"));
  const old={...process.env};
  t.after(async()=>{for(const key of Object.keys(process.env))delete process.env[key];Object.assign(process.env,old);await rm(directory,{recursive:true,force:true});});
  for(const key of Object.keys(process.env))if(!["PATH","HOME","TMPDIR","TMP","TEMP","SYSTEMROOT","WINDIR","LANG","LC_ALL","TZ"].includes(key))delete process.env[key];
  const tenantId="agencia-c10";
  Object.assign(process.env,{WORKSPACE_MODE:"sample",ALLOW_NETWORK:"0",TASK_WORKER_ENABLED:"false",
    VIVA_DOMAIN_PUBLICATION_REQUIRED:"true",CAPABILITY_RUNNER_PROFILE:"governed_v2",COGNITION_V2_TENANTS:tenantId,
    OBSERVER_LLM_ENABLED:"false",AGENTE_OTEL_ENABLED:"false",AGENTE_SENTRY_ENABLED:"false",COPILOTKIT_TELEMETRY_DISABLED:"true"});
  t.mock.method(globalThis,"fetch",async()=>{throw Error("VIVA_C10_NETWORK_DENIED");});
  const db=await createStore({dataDir:join(directory,"db")});
  let server:Awaited<ReturnType<typeof createApp>>|undefined;
  const config=testConfig({dataDir:directory});
  try{
    const email="owner-c10@example.test",password=randomBytes(24).toString("base64url");
    const owner=await new UserService(db).create({email,password,name:"Synthetic owner",role:"admin",authProviderId:"synthetic-oauth:c10"});
    const tenants=new TenantService(db,config);
    // Existing principal and existing primary pointer, not a new account during install.
    await tenants.setMembership(owner.id,tenantId);
    const bundle=makeBundle({suffix:"c10",displayName:"Agntia synthetic C10",slug:tenantId});
    const registry=new CapabilityRegistry();bootstrapCapabilities(registry);
    const registered=await registry.list();
    assert.ok(registered.some(c=>c.id==="save_artifact"));
    const domain={tenantId,ontology:{version:1,tenantScope:tenantId,entities:["report"],relations:[],capabilities:["save_artifact"],frozen:true},
      entities:[],relations:[],capabilityIds:["save_artifact"]};
    const domainPlan=compileTenantDomain(domain,registered);
    const sopId="c10-local-report";
    const sourceCommit="b6b138c72b73c90e2abf00e2c33d7dc7c5887001";
    const profileBlobs = {
      laia:"f27e08b311f6531a8af6ebae252f4806482b5207", marcos:"3971a0b91c60e0768e00f27bc79c307d6c93d160",
      pedro:"efd0dced75900e8e55ac7ffa2c9c216aef1586f1", antonio:"576f0b526fb06cccd17d1d23a21ad5c5ff4e75e4",
      juan:"2bed00a32c45dc982ef31c757843b2281b82fef7",
    } as const;
    const candidates = await Promise.all(founderDigitalPositions.map(async ([,,identityId]) => {
      const folder = identityId === "agntia-juan-gestoria" ? "juan" : identityId.replace("agntia-", "") as keyof typeof profileBlobs;
      const profilePath = `clientes/agntia/personas/${folder}/persona.json`;
      const source = await readFile(new URL(`../${profilePath}`, import.meta.url));
      const blob = createHash("sha1").update(`blob ${source.length}\0`).update(source).digest("hex");
      assert.equal(blob, profileBlobs[folder], profilePath);
      const profile = agentPersonaSchema.parse(JSON.parse(source.toString("utf8")));
      const personaId = `c10-${profile.id}`;
      const files = new Map([
        ["identity.json", Buffer.from(JSON.stringify({personality:profile.personality,language:profile.language}))],
        ["professional.json", Buffer.from(JSON.stringify({role:profile.role,responsibilities:[],domainRefs:[],capabilityRefs:[],sopRefs:[],skillRefs:[]}))],
      ]);
      const manifest={schemaVersion:"1.0",identityId,revision:1,family:"agntia",status:"reviewed",displayName:profile.displayName,aliases:[],
        provenance:[{path:profilePath,commit:sourceCommit,blob}],
        components:{identity:{path:"identity.json",sha256:sha256(files.get("identity.json")!)},professional:{path:"professional.json",sha256:sha256(files.get("professional.json")!)}}};
      const request={tenantId,identityId,personaId,revision:1,digest:sha256(canonical(manifest)),assignments:[]};
      const read=async(path:string)=>{const bytes=files.get(path);if(!bytes)throw Error("SYNTHETIC_FILE_MISSING");return bytes;};
      const readSource=async()=>({blob,bytes:source});
      const plan=await compileActor(manifest,request,read,readSource);
      const publicationId=sha256(canonical([identityId,1,request.digest,personaId]));
      const approvalId=`c10-fixture-publication:${personaId}`;
      const approvalDigest=sha256(canonical({purpose:"actor-publication",operationKey:bundle.operationKey,plan}));
      return {manifest,request,read,readSource,publicationId,approvalId,approvalDigest,profile};
    }));
    const [main]=candidates;
    assert.ok(main);
    const { publicationId } = main;
    const { personaId } = main.request;
    const publicationIds=candidates.map(candidate=>candidate.publicationId).sort();
    // These are digest-bound approvals belonging only to the fixture tenant.
    for(const grant of [{id:"domain",digest:domainPlan.digest},...candidates.map(candidate=>({id:candidate.approvalId,digest:candidate.approvalDigest}))])
      await db.put("system","viva-c10-fixture-approvals",{...grant,tenantId,ownerId:owner.id,state:"approved"});
    const verifyGrant=async(id:string,tenant:string,expected:string)=>{
      const row=await db.get<{id:string;tenantId:string;ownerId:string;digest:string;state:string}>("system","viva-c10-fixture-approvals",id);
      assert.deepEqual(row,{id,tenantId:tenant,ownerId:owner.id,digest:expected,state:"approved"});
    };
    const sop=sopSchema.parse({id:sopId,name:"Informe local",active:true,allowedTools:["save_artifact"],
      steps:[{id:"save",title:"Informe sintético",tool:"save_artifact",params:{title:"C10 synthetic report",summary:"Local deterministic output",data:{fixture:true}}}],
      createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
    const options={owner:owner.id,existingOwnerEmail:email,sops:[sop],
      domainPublication:{input:domain,approvedDigest:domainPlan.digest,ports:{registered:async()=>registered,authorize:(tid:string,d:string)=>verifyGrant("domain",tid,d)}},
      actorCandidates:candidates.map(({manifest,request,read,readSource})=>({manifest,request,read,readSource})),actorPublications:{approvals:Object.fromEntries(candidates.map(candidate=>[candidate.request.identityId,candidate.approvalId])),
        assertApproved:async(scope:{tenantId:string;approvalId:string;digest:string})=>verifyGrant(scope.approvalId,scope.tenantId,scope.digest)}};
    t.diagnostic("01 existing owner, compiler, domain and actor publication");
    const installed=await applyProvision(db,config,bundle,options);
    assert.equal(installed.record.status,"complete");assert.equal(installed.record.actors.find(a=>a.personId==="owner")?.userId,owner.id);
    assert.equal((await tenants.findMembership(owner.id,tenantId))?.role,"owner");
    assert.deepEqual(installed.record.actorPublicationIds?.slice().sort(),publicationIds);
    for(const candidate of candidates)
      assert.deepEqual((await db.get<{activation:unknown}>("system","persona-instances",tenantId+":"+candidate.request.personaId))?.activation,{enabled:false,owners:[],sopIds:[]});
    const replay=await applyProvision(db,config,bundle,options);
    assert.deepEqual(replay.record.actorPublicationIds?.slice().sort(),publicationIds);assert.equal(replay.actorsCreated,0);
    // Trusted test fixture for an explicitly delegated operational role. Persona activation
    // alone does not grant this role or execute the procedure.
    const role=agentRoleSchema.parse({id:"c10-report-role",name:"Report role",active:true,sops:[sopId],
      allowedTools:["save_artifact"],permissions:[{resource:"action",actions:["execute"]}]});
    await db.put(tenantId+":"+tenantId,"agent-roles",role);
    const storedSop=await db.get(tenantId+":"+owner.id,"sops",sopId);
    assert.ok(storedSop,"installer must persist the actual SOP");
    let fastCalls=0,slowCalls=0;
    server=await createApp(db,config,{cognitionProvider:{
      stream:async(input,prompt,lane,signal,emit)=>{
        const selected = input.threadId === "c10-thread" ? main
          : candidates.find(candidate => input.threadId === `thread-${candidate.request.personaId}`);
        assert.ok(selected);
        assert.ok(prompt.includes(selected.profile.personality.tone));
        assert.equal(lane,"fast");signal.throwIfAborted();fastCalls++;
        emit({type:EventType.TEXT_MESSAGE_START,messageId:"c10-response",role:"assistant"});
        emit({type:EventType.TEXT_MESSAGE_CONTENT,messageId:"c10-response",delta:"Informe pendiente de ejecución autorizada."});
        emit({type:EventType.TEXT_MESSAGE_END,messageId:"c10-response"});
        return "Informe pendiente de ejecución autorizada.";
      },
      infer:async(input,signal)=>{signal.throwIfAborted();slowCalls++;return {title:"Propuesta C10",body:"Preparar informe local",epistemic:"hypothesis",evidence:input.evidence};},
    }});
    const runtime=server.agent.cognitionV2;assert.ok(runtime);
    const app=server.app;
    const login=await app.request("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
    assert.equal(login.status,200);const {token}=await login.json() as {token:string};assert.ok(token);
    const http=async(path:string,method="GET",body?:unknown,expected=200)=>{
      const r=await app.request(path,{method,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json","X-Tenant-Id":tenantId},
        ...(body===undefined?{}:{body:JSON.stringify(body)})});
      const json=await r.json();assert.equal(r.status,expected,path+" "+JSON.stringify(json).slice(0,600));
      if(expected<400)assert.equal(r.headers.get("X-Tenant-Id"),tenantId);
      return json;
    };
    const me=await http("/api/auth/me");assert.ok(me);
    t.diagnostic("02 real HTTP approval and activation, shared journal");
    const activation={publicationId,approvalId:"actor-activation:c10",enabled:true,owners:[owner.id],sopIds:[sopId]};
    const pending=await http("/api/actor-activation/requests","POST",{...activation,reason:"Synthetic C10 operator approval"});
    assert.equal(pending.status,"pending");
    const decided=await http("/api/actor-activation/decisions","POST",{owner:owner.id,approvalId:activation.approvalId,digest:pending.payload.digest,decision:"approve"});
    assert.equal(decided.status,"approved");
    const activated=await http("/api/actor-activation/apply","POST",activation);
    assert.ok(activated.receiptId&&activated.eventId);
    const activationJournal=await db.rawQuery<{event:unknown}>("SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2",[tenantId,activated.eventId]);
    assert.equal(activationJournal.length,1,"activation must reach common durable journal");
    const identity=await runtime.identity(tenantId,owner.id,owner.id,"chat");
    const scope=<T>(fn:()=>T)=>runInTenantScope({tenantId,actorId:owner.id},fn);
    const drain=async()=>{for(let i=0;i<30;i++)if(!await runtime.projector.tick(tenantId))return;assert.fail("projection did not quiesce");};
    t.diagnostic("03 working memory, Fast and durable origin");
    const working=await http("/api/cognition-v2/working","POST",{body:"Synthetic authorized context"},202);
    await drain();
    const memory=await scope(()=>runtime.context.resolve(identity,working.id));assert.ok(memory);
    const input:RunAgentInput={threadId:"c10-thread",runId:randomUUID(),state:{personaId},context:[],tools:[],forwardedProps:{},
      messages:[{id:randomUUID(),role:"user",content:"Preparar un informe local"}]};
    const events=await collect(scope(()=>runtime.chat(owner.id,input)));
    assert.equal(events.at(-1)?.type,EventType.RUN_FINISHED);assert.equal(fastCalls,1);
    const journal=await scope(()=>runtime.humanTurns.thread(identity,input.threadId));
    assert.equal(journal.length,1);const origin={threadId:input.threadId,runId:input.runId,inputEventId:journal[0]!.event.id};
    assert.ok(await scope(()=>runtime.humanTurns.readReceipt(identity,origin.threadId,origin.runId,origin.inputEventId)));
    t.diagnostic("04 Slow proposal, kernel capture, graph");
    const snapshot=await scope(()=>runtime.context.getSnapshot(identity,{query:"Synthetic authorized context",maxTokens:4000,maxRefs:10}));
    const job=await http("/api/cognition-v2/slow","POST",{prompt:"Preparar propuesta",snapshotId:snapshot.id,key:"c10-slow",origin},202);
    assert.equal(await runtime.slow.tick(tenantId),true);assert.equal(slowCalls,1);await drain();
    const slow=await scope(()=>runtime.slow.readOrigin(identity,origin));
    assert.equal(slow.jobs.find(j=>j.id===job.id)?.state,"completed");
    assert.deepEqual(slow.jobs.find(j=>j.id===job.id)?.memoryCounts,{working:1});
    assert.ok(slow.jobs.find(j=>j.id===job.id)?.capture,"kernel capture must be recorded");
    const graph=await http("/api/cognition-v2/graph/"+encodeURIComponent("slow:"+job.id));assert.ok(graph);
    for (const candidate of candidates.slice(1)) {
      const extra = {publicationId:candidate.publicationId,approvalId:`actor-activation:${candidate.request.personaId}`,enabled:true,owners:[owner.id],sopIds:[]};
      const approval = await http("/api/actor-activation/requests","POST",{...extra,reason:"Synthetic founder roster approval"});
      await http("/api/actor-activation/decisions","POST",{owner:owner.id,approvalId:extra.approvalId,digest:approval.payload.digest,decision:"approve"});
      await http("/api/actor-activation/apply","POST",extra);
      const extraInput = {...input,threadId:`thread-${candidate.request.personaId}`,runId:randomUUID(),state:{personaId:candidate.request.personaId},
        messages:[{id:randomUUID(),role:"user" as const,content:"Consulta de prueba del perfil profesional"}]};
      const extraEvents = await collect(scope(()=>runtime.chat(owner.id,extraInput)));
      assert.equal(extraEvents.at(-1)?.type,EventType.RUN_FINISHED);
    }
    t.diagnostic("05 explicit human task request, real worker and local artifact effect");
    // This is a separate human admission, not automatic promotion of a Slow hypothesis.
    const task=await http("/api/agent/tasks","POST",{kind:"sop",prompt:"Execute approved local procedure",roleId:role.id,input:{sopId},origin},201);
    assert.ok(task.id);await server.agent.worker.tick();
    const done=await db.get<AgentTask>(tenantId+":"+owner.id,"tasks",task.id);
    assert.equal(done?.status,"succeeded",JSON.stringify({status:done?.status,state:done?.state}));
    const artifacts=await db.list<{id:string;taskId:string}>(tenantId+":"+owner.id,"agent-artifacts");
    assert.equal(artifacts.filter(a=>a.taskId===task.id).length,1);
    await server.agent.worker.tick();
    assert.equal((await db.list<{taskId:string}>(tenantId+":"+owner.id,"agent-artifacts")).filter(a=>a.taskId===task.id).length,1);
    await drain();
    t.diagnostic("06 professional screen and local Observer dossier");
    const view=await http("/api/cognition-v2/actors/"+personaId+"/screens/perfil");
    assert.equal(view.authority,"none");
    const dossier=await http("/api/cognition-v2/turn-dossier","POST",origin);
    assert.equal(dossier.authority,"none");assert.deepEqual(dossier.corpus,origin);
    assert.equal(dossier.dossier.modelAnswerClassification,"unverified-interpretation");
    assert.equal(dossier.evidence.business.tasks.find((x:{taskId:string})=>x.taskId===task.id)?.receipts[0]?.effectState,"adapter_confirmed");
    assert.ok(dossier.dossier.statements.some((s:{code:string})=>s.code==="adapter_confirmation_recorded"));
    assert.equal(dossier.evidence.conversation,undefined);
    assert.ok(dossier.dossier.statements.some((s:{code:string})=>s.code==="proposal_memory_counts_verified"));
    assert.ok(!JSON.stringify(dossier).includes("Synthetic authorized context"));
    // No false claim that a general representation policy exists.
    await http("/api/cognition-v2/representation/discover","POST",{family:"actor",key:main.request.identityId},503);
    assert.equal(fastCalls,5);assert.equal(slowCalls,1);
    t.diagnostic("07 negative boundaries in same composed slice");
    const denied=await app.request("/api/cognition-v2/turn-dossier",{method:"POST",
      headers:{Authorization:"Bearer "+token,"Content-Type":"application/json","X-Tenant-Id":"foreign-tenant"},body:JSON.stringify(origin)});
    assert.equal(denied.status,403);
    const queued=await http("/api/agent/tasks","POST",{kind:"sop",prompt:"Execute originally admitted definition",roleId:role.id,input:{sopId},origin},201);
    await db.put(tenantId+":"+owner.id,"sops",{...sop,name:"Changed after admission"});
    await server.agent.worker.tick();
    const changedTask=await db.get<AgentTask>(tenantId+":"+owner.id,"tasks",queued.id);
    assert.ok(changedTask);assert.notEqual(changedTask.status,"succeeded");
    assert.equal((await db.list<{taskId:string}>(tenantId+":"+owner.id,"agent-artifacts")).filter(a=>a.taskId===queued.id).length,0);
    await db.put(tenantId+":"+owner.id,"sops",sop);
    const disable={...activation,approvalId:"actor-activation:c10-revoke",enabled:false,owners:[],sopIds:[]};
    const disableRequest=await http("/api/actor-activation/requests","POST",{...disable,reason:"Synthetic C10 revocation"});
    await http("/api/actor-activation/decisions","POST",{owner:owner.id,approvalId:disable.approvalId,digest:disableRequest.payload.digest,decision:"approve"});
    await http("/api/actor-activation/apply","POST",disable);
    assert.equal(await scope(()=>runtime.verifyHumanOrigin(identity,origin)),false);
    const countBefore=await db.count(tenantId+":"+owner.id,"tasks");
    await assert.rejects(scope(()=>server!.agent.createTask(owner.id,{kind:"sop",prompt:"Revoked origin",roleId:role.id,input:{sopId}},undefined,false,origin)));
    assert.equal(await db.count(tenantId+":"+owner.id,"tasks"),countBefore);
  }finally{
    try{await server?.agent.stop();}finally{await db.close();}
  }
});

import {PolicyDecisionPoint} from "../apps/server/src/engine/authz/pdp.ts";
import {agentActor} from "../packages/domain/src/actor.ts";
test("governed PDP requires current exact operation, permission and role, including after asynchronous evaluation",async()=>{
  const actor=agentActor({tenantId:"A",actorId:"human",roleId:"role"});
  const role=agentRoleSchema.parse({id:"role",name:"Role",allowedTools:["save_artifact"],permissions:[{resource:"action",actions:["execute"]}]});
  let current=role,changeDuringEvaluation=false;
  const pdp=new PolicyDecisionPoint([],{
    requireExplicitAgentPermission:true,getAgentRole:async()=>current,
    engine:{can:async()=>{if(changeDuringEvaluation)current={...current,allowedTools:[]};return {allowed:true};}},
  });
  const can=(capabilityId?:string)=>pdp.can({tenantId:"A",actor},"execute","action",undefined,{ownerId:"human",capabilityId});
  assert.equal(await can("save_artifact"),"allow");
  assert.equal(await can("send_email"),"deny");
  assert.equal(await can(),"deny");
  assert.equal(await pdp.can({tenantId:"B",actor},"execute","action",undefined,{ownerId:"human",capabilityId:"save_artifact"}),"deny");
  changeDuringEvaluation=true;
  assert.equal(await can("save_artifact"),"deny");
  current={...role,permissions:[]};changeDuringEvaluation=false;
  assert.equal(await can("save_artifact"),"deny");
});
