import assert from "node:assert/strict";
import {test} from "node:test";
import {createHash,randomBytes,randomUUID} from "node:crypto";
import {mkdtemp,rm} from "node:fs/promises";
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
    OBSERVER_LLM_ENABLED:"false",AGENTE_OTEL_ENABLED:"false",AGENTE_SENTRY_ENABLED:"false"});
  t.mock.method(globalThis,"fetch",async()=>{throw Error("VIVA_C10_NETWORK_DENIED");});
  const databaseUrl = old.COGNITION_TEST_POSTGRES_URL;
  if (databaseUrl) {
    const fixture = new URL(databaseUrl);
    assert.ok(["127.0.0.1", "localhost"].includes(fixture.hostname) && fixture.pathname === "/agntia_cognition_test",
      "Run this fixture only against the dedicated local PostgreSQL test database");
  }
  const db=await createStore({dataDir:join(directory,"db"),databaseUrl});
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
    const personaId="c10-professional",identityId=personaId,sopId="c10-local-report";
    const source=Buffer.from("synthetic pinned C10 source");
    const blob=createHash("sha1").update("blob "+source.length+"\0").update(source).digest("hex");
    const files=new Map([
      ["identity.json",Buffer.from(JSON.stringify({personality:{tone:"Claro"}}))],
      ["professional.json",Buffer.from(JSON.stringify({role:"Asistente",responsibilities:[],domainRefs:[],capabilityRefs:[],sopRefs:[],skillRefs:[]}))],
    ]);
    const manifest={schemaVersion:"1.0",identityId,revision:1,family:"generic",status:"reviewed",displayName:"Profesional C10",aliases:[],
      provenance:[{path:"source/persona.json",commit:"a".repeat(40),blob}],
      components:{identity:{path:"identity.json",sha256:sha256(files.get("identity.json")!)},professional:{path:"professional.json",sha256:sha256(files.get("professional.json")!)}}};
    const request={tenantId,identityId,personaId,revision:1,digest:sha256(canonical(manifest)),assignments:[]};
    const read=async(path:string)=>{const bytes=files.get(path);if(!bytes)throw Error("SYNTHETIC_FILE_MISSING");return bytes;};
    const readSource=async()=>({blob,bytes:source});
    const plan=await compileActor(manifest,request,read,readSource);
    const publicationId=sha256(canonical([identityId,1,request.digest,personaId]));
    const publicationApprovalId="c10-fixture-publication";
    const publicationDigest=sha256(canonical({purpose:"actor-publication",operationKey:bundle.operationKey,plan}));
    // Explicit, digest-bound fixture decisions, never a permissive production callback.
    for(const grant of [{id:"domain",digest:domainPlan.digest},{id:publicationApprovalId,digest:publicationDigest}])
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
      actorCandidates:[{manifest,request,read,readSource}],actorPublications:{approvals:{[identityId]:publicationApprovalId},
        assertApproved:async(scope:{tenantId:string;approvalId:string;digest:string})=>verifyGrant(scope.approvalId,scope.tenantId,scope.digest)}};
    t.diagnostic("01 existing owner, compiler, domain and actor publication");
    const installed=await applyProvision(db,config,bundle,options);
    assert.equal(installed.record.status,"complete");assert.equal(installed.record.actors.find(a=>a.personId==="owner")?.userId,owner.id);
    assert.equal((await tenants.findMembership(owner.id,tenantId))?.role,"owner");
    assert.deepEqual(installed.record.actorPublicationIds,[publicationId]);
    assert.deepEqual((await db.get<{activation:unknown}>("system","persona-instances",tenantId+":"+personaId))?.activation,{enabled:false,owners:[],sopIds:[]});
    const replay=await applyProvision(db,config,bundle,options);
    assert.deepEqual(replay.record.actorPublicationIds,[publicationId]);assert.equal(replay.actorsCreated,0);
    // Trusted test fixture for an explicitly delegated operational role. Persona activation
    // alone does not grant this role or execute the procedure.
    const role=agentRoleSchema.parse({id:"c10-report-role",name:"Report role",active:true,sops:[sopId],
      allowedTools:["save_artifact"],permissions:[{resource:"action",actions:["execute"]}]});
    await db.put(tenantId+":"+tenantId,"agent-roles",role);
    process.env.COGNITION_V2_SLOW_EXECUTORS = JSON.stringify([{tenantId,actorId:owner.id,roleId:role.id}]);
    let saveArtifactDigest = "";
    const storedSop=await db.get(tenantId+":"+owner.id,"sops",sopId);
    assert.ok(storedSop,"installer must persist the actual SOP");
    let fastCalls=0,slowCalls=0;
    server=await createApp(db,config,{cognitionProvider:{
      stream:async(_input,_prompt,lane,signal,emit)=>{
        assert.equal(lane,"fast");signal.throwIfAborted();fastCalls++;
        emit({type:EventType.TEXT_MESSAGE_START,messageId:"c10-response",role:"assistant"});
        emit({type:EventType.TEXT_MESSAGE_CONTENT,messageId:"c10-response",delta:"Informe pendiente de ejecución autorizada."});
        emit({type:EventType.TEXT_MESSAGE_END,messageId:"c10-response"});
        return "Informe pendiente de ejecución autorizada.";
      },
      infer:async(input,signal)=>{
        signal.throwIfAborted();
        slowCalls++;
        assert.deepEqual(input.capabilities, [{id:"save_artifact",contractDigest:saveArtifactDigest}]);
        return {title:"Propuesta C10",body:"Preparar informe local",epistemic:"hypothesis",evidence:input.evidence,
          proposals: ["Aceptado", "Pendiente", "Revocado durante la espera"].map(title => ({
            target: {kind:"capability",capabilityId:"save_artifact",contractDigest:saveArtifactDigest},
            input: {title,summary:"Artefacto sintético",data:{fixture:true}},rationale:title,evidence:input.evidence,
          }))};
      },
    }});
    const contract = await server.agent.capabilities.get("save_artifact");
    assert.ok(contract);
    saveArtifactDigest = digest(contract);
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
    assert.ok(slow.jobs.find(j=>j.id===job.id)?.capture,"kernel capture must be recorded");
    const graph=await http("/api/cognition-v2/graph/"+encodeURIComponent("slow:"+job.id));assert.ok(graph);
    const graphQuery = {
      query: "query Observe($id: ID!) { neighbors(id: $id) { nodes { id title } edges { from { id } to { id } } } }",
      variables: { id: "slow:" + job.id }, operationName: "Observe",
    };
    const gql = await http("/api/cognition-v2/graphql", "POST", graphQuery);
    assert.deepEqual(gql.data.neighbors.nodes[0], { id: graph.nodes[0].id, title: graph.nodes[0].title });
    assert.ok(gql.data.neighbors.edges.some((edge:{to:{id:string}})=>edge.to.id===working.id));
    assert.equal((await http("/api/cognition-v2/graphql", "POST", { ...graphQuery, variables: { id: "foreign-root" } })).data.neighbors, null);
    for (const query of [
      "mutation { neighbors(id: \"x\") { truncated } }",
      "{ a: neighbors(id: \"x\") { truncated } b: neighbors(id: \"x\") { truncated } }",
      "{ neighbors(id: \"x\", depth: 4) { truncated } }",
      "{ neighbors(id: \"x\") { nodes { body } } }",
    ]) await http("/api/cognition-v2/graphql", "POST", { query }, 400);
    for (const [headers, expected] of [
      [{}, 401], [{ Authorization: "Bearer " + token, "X-Tenant-Id": "foreign-tenant" }, 403],
    ] as const) {
      const response = await app.request("/api/cognition-v2/graphql", { method: "POST",
        headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(graphQuery) });
      assert.equal(response.status, expected);
    }
    const submit = "/api/cognition-v2/slow/"+job.id+"/submit";
    await http(submit,"POST",{...origin,roleId:role.id},422);
    await http(submit,"POST",{...origin,runId:"wrong-origin"},409);
    // SLOW_AL_KERNEL_V1 - el worker lo lleva solo, una vez; pedirlo a mano devuelve lo mismo.
    const reviews = async () => (await db.list<{status:string;operationDecisionId?:string}>(tenantId+":"+owner.id,"actions")).filter(a=>a.status==="awaiting_review"&&a.operationDecisionId);
    assert.equal(await runtime.slow.deliverProposals(tenantId), true);
    assert.equal(await runtime.slow.deliverProposals(tenantId), false);
    assert.equal((await reviews()).length, 3);
    const { decisions } = await http(submit,"POST",origin);
    assert.equal((await reviews()).length, 3, "a mano no duplica");
    assert.deepEqual(decisions.map((decision:{status:string})=>decision.status),["pending_approval","pending_approval","pending_approval"]);
    assert.deepEqual((await http(submit,"POST",origin)).decisions,decisions);
    assert.equal(await db.count(tenantId+":"+owner.id,"tasks"),0);
    const [approvedReview,pendingReview,revokedReview] = decisions;
    const decideOperation = (review: { reviewId: string; revision: string }) => http(
      `/api/operations/reviews/${review.reviewId}/decide`, "POST", {revision:review.revision,decision:"approve"});
    const admitted = await decideOperation(approvedReview);
    assert.equal(admitted.status,"accepted");
    await server.agent.worker.tick();
    const slowTask = await db.get<AgentTask>(tenantId+":"+owner.id,"tasks",admitted.taskId);
    assert.equal(slowTask?.status,"succeeded",slowTask?.error ?? undefined);
    assert.equal((await db.get<{status:string}>(tenantId+":"+owner.id,"actions",approvedReview.reviewId))?.status,"succeeded");
    // INT-3 - del resultado se llega a la conversación, a quien lo aprobó y a quien lo hizo; y de la conversación, al resultado.
    const receipt = await http(`/api/operations/receipts/${admitted.receiptId}`);
    assert.deepEqual([receipt.stage, receipt.proposedBy, receipt.principal, receipt.approvedBy, receipt.taskId], ["confirmed", "slow", owner.id, owner.id, admitted.taskId]);
    assert.deepEqual(receipt.cause, { conversationId: origin.threadId, ...origin });
    assert.deepEqual(slowTask?.state.humanOrigin, origin);
    const told = await db.rawQuery<{event:{type:string;owner:string;payload:Record<string,unknown>}}>("SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event->'payload'->'cause'->>'inputEventId'=$2 ORDER BY sequence",[tenantId,origin.inputEventId]);
    assert.deepEqual(told.filter(row=>row.event.payload.receiptId===admitted.receiptId).map(row=>[row.event.owner,row.event.payload.event,row.event.payload.approvedBy]),
      [[owner.id,"kernel.operation.review_opened",undefined],[owner.id,"kernel.operation.approved",owner.id]]);
    // Ni otro hilo ni otra persona ni otra empresa pueden hacer suya esa causa.
    const stored = await db.get<{proposal:Record<string,unknown>}>(tenantId+":kernel","operation-proposals",admitted.receiptId); assert.ok(stored);
    for (const cause of [{ ...origin, conversationId: "otro", threadId: "otro" }, { ...origin, conversationId: origin.threadId, inputEventId: "de-otra-persona" }])
      assert.equal(await runtime.slow.verifiesPublishedProposal({ ...stored.proposal, cause } as never), false);
    for (const proposer of [{ kind: "slow", actorId: "otra-persona", jobId: job.id }]) assert.equal(await runtime.slow.verifiesPublishedProposal({ ...stored.proposal, proposer } as never), false);
    assert.equal(await runtime.slow.verifiesPublishedProposal({ ...stored.proposal, tenantId: "foreign-tenant" } as never), false);
    assert.equal(await runtime.slow.verifiesPublishedProposal(stored.proposal as never), true);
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
    // No false claim that a general representation policy exists.
    await http("/api/cognition-v2/representation/discover","POST",{family:"actor",key:identityId},503);
    assert.equal(fastCalls,1);assert.equal(slowCalls,1);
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
    const revokedAdmission = await decideOperation(revokedReview);
    assert.equal(revokedAdmission.status,"accepted");
    const disable={...activation,approvalId:"actor-activation:c10-revoke",enabled:false,owners:[],sopIds:[]};
    const disableRequest=await http("/api/actor-activation/requests","POST",{...disable,reason:"Synthetic C10 revocation"});
    await http("/api/actor-activation/decisions","POST",{owner:owner.id,approvalId:disable.approvalId,digest:disableRequest.payload.digest,decision:"approve"});
    await http("/api/actor-activation/apply","POST",disable);
    assert.equal(await scope(()=>runtime.verifyHumanOrigin(identity,origin)),false);
    assert.equal((await decideOperation(pendingReview)).reason,"SLOW_PROVENANCE_DENIED");
    await server.agent.worker.tick();
    const revokedTask = await db.get<AgentTask>(tenantId+":"+owner.id,"tasks",revokedAdmission.taskId);
    assert.equal(revokedTask?.status,"failed");
    assert.equal((await db.list<{taskId:string}>(tenantId+":"+owner.id,"agent-artifacts")).filter(a=>a.taskId===revokedAdmission.taskId).length,0);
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
