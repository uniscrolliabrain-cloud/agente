import assert from "node:assert/strict";
import {test} from "node:test";
import {randomUUID} from "node:crypto";
import {createObserverEgressPolicy,observerConsentId,observerConsentSchema} from "../apps/server/src/engine/observer/egress-policy.ts";
import {ObserverHistory} from "../apps/server/src/engine/observer/history.ts";
import {bindObserver} from "../apps/server/src/engine/observer/runtime-binding.ts";
import {runInTenantScope} from "../apps/server/src/tenant-scope.ts";
import {digest} from "../apps/server/src/engine/cognition/v2/storage.ts";
import type {Store} from "../apps/server/src/db.ts";
import type {CognitionV2Runtime} from "../apps/server/src/engine/cognition/v2/runtime.ts";
import type {CognitiveIdentity} from "../packages/domain/src/cognition-v2.ts";

const identity:CognitiveIdentity={tenantId:"tenant",actorId:"actor",owner:"actor",purpose:"chat",policyRevision:"revision"};
const corpus={threadId:"thread",runId:"run",inputEventId:"event"};
const scope={...identity,corpus};
const future=()=>new Date(Date.now()+60000).toISOString();
function fixture(){
  const rows=new Map<string,Record<string,unknown>>();
  const key=(owner:string,kind:string,id:string)=>JSON.stringify([owner,kind,id]);
  const db={
    get:async(owner:string,kind:string,id:string)=>structuredClone(rows.get(key(owner,kind,id))??null),
    put:async(owner:string,kind:string,row:Record<string,unknown>&{id:string})=>{rows.set(key(owner,kind,row.id),structuredClone(row));return row;},
    insertIfAbsent:async(owner:string,kind:string,row:Record<string,unknown>&{id:string})=>{
      const k=key(owner,kind,row.id);if(rows.has(k))return false;rows.set(k,structuredClone(row));return true;
    },
    compareAndSwap:async(owner:string,kind:string,id:string,expected:Record<string,unknown>,patch:Record<string,unknown>)=>{
      const k=key(owner,kind,id),current=rows.get(k);if(!current||!Object.entries(expected).every(([k,v])=>current[k]===v))return false;
      rows.set(k,{...current,...patch});return true;
    },
    nextSequence:async()=>1,
    transaction:async<T>(fn:(tx:Store)=>Promise<T>)=>{
      const snapshot=structuredClone(rows);
      try{return await fn(db as unknown as Store);}catch(error){rows.clear();for(const [k,v] of snapshot)rows.set(k,v);throw error;}
    },
    select:async()=>[...rows.entries()].filter(([k])=>JSON.parse(k)[1]==="observer-history").map(([k,data])=>({id:JSON.parse(k)[2],data:structuredClone(data)})),
  };
  return {db:db as unknown as Store,rows,put:db.put};
}
async function grant(f:ReturnType<typeof fixture>,overrides:Record<string,unknown>={}){
  const row=observerConsentSchema.parse({id:observerConsentId(scope,"observer"),tenantId:scope.tenantId,actorId:scope.actorId,
    policyRevision:scope.policyRevision,corpus,provider:"google",purpose:"observer",generation:randomUUID(),
    enabled:true,expiresAt:future(),...overrides});
  await f.put(scope.tenantId,"observer-egress-consent",row);
  return row;
}
test("consent is exact per turn, actor, company, purpose and policy revision",async()=>{
  const f=fixture(),policy=createObserverEgressPolicy(f.db,async()=>{});
  await assert.rejects(policy.pin(scope),/OBSERVER_EGRESS_DENIED/);
  await grant(f);const consentDigest=await policy.pin(scope);
  const request={...scope,consentDigest,payloadDigest:"a".repeat(64)};
  await policy.assertCurrent(request);
  for(const changed of [{...scope,tenantId:"other"},{...scope,actorId:"other"},{...scope,policyRevision:"changed"},
    {...scope,corpus:{...corpus,runId:"other"}}])await assert.rejects(policy.pin(changed),/OBSERVER_EGRESS_DENIED/);
  await assert.rejects(createObserverEgressPolicy(f.db,async()=>{},"observer-semantic").pin(scope),/OBSERVER_EGRESS_DENIED/);
});
test("revocation and regrant invalidate the original admission; late response remains withheld",async()=>{
  const f=fixture(),policy=createObserverEgressPolicy(f.db,async()=>{});
  await grant(f);const request={...scope,consentDigest:await policy.pin(scope),payloadDigest:"a".repeat(64)};
  const finish=await policy.admit(request);
  await grant(f,{enabled:false});await assert.rejects(policy.assertCurrent(request),/OBSERVER_EGRESS_DENIED/);
  await grant(f);await assert.rejects(policy.assertCurrent(request),/OBSERVER_CONSENT_CHANGED/);
  await assert.rejects(finish("provider_completed"),/OBSERVER_CONSENT_CHANGED/);
  await finish("response_withheld");
  const admission=[...f.rows.values()].find(r=>r.payloadDigest===request.payloadDigest);
  assert.equal(admission?.state,"response_withheld");
  assert.notEqual(await policy.pin(scope),request.consentDigest);
});
test("expired and legacy unscoped consent do not authorize egress",async()=>{
  const f=fixture(),policy=createObserverEgressPolicy(f.db,async()=>{});
  await f.put(scope.tenantId,"observer-egress-consent",{id:observerConsentId(scope,"observer"),tenantId:scope.tenantId,
    actorId:scope.actorId,enabled:true,expiresAt:future()});
  await assert.rejects(policy.pin(scope),/OBSERVER_EGRESS_DENIED/);
  await grant(f,{expiresAt:new Date(Date.now()-1000).toISOString()});
  await assert.rejects(policy.pin(scope),/OBSERVER_EGRESS_DENIED/);
});
test("history is withheld after consent loss and write rolls back on late cancellation",async()=>{
  const f=fixture(),policy=createObserverEgressPolicy(f.db,async()=>{}),history=new ObserverHistory(f.db,async()=>{});
  await grant(f);const consentDigest=await policy.pin(scope),request={...scope,consentDigest,payloadDigest:"b".repeat(64)};
  const guard=()=>policy.assertCurrent(request);
  const query={...corpus,question:"diagnostic question"};
  const result={answer:"diagnostic answer",evidence:{id:"evidence"}};
  const consent={consentDigest,purpose:"observer" as const};
  const signal=new AbortController().signal;
  await history.append(identity,query,result,consent,guard,signal);
  const verify=async()=>{try{await guard();return true;}catch{return false;}};
  assert.equal((await history.list(identity,corpus.threadId,verify)).messages.length,1);
  await grant(f,{enabled:false});
  assert.equal((await history.list(identity,corpus.threadId,verify)).messages.length,0);
  await grant(f);const nextDigest=await policy.pin(scope);
  const controller=new AbortController();let checks=0;
  await assert.rejects(history.append(identity,query,result,{...consent,consentDigest:nextDigest},async()=>{
    if(++checks===3)controller.abort();
  },controller.signal));
  assert.equal([...f.rows.values()].filter(r=>r.answer===result.answer).length,1);
});
test("runtime denies non-admin grant and missing or foreign corpus before transport",async()=>{
  const f=fixture();let role="member",calls=0;
  const evidence={schemaVersion:"1.0",runKey:digest([identity.tenantId,identity.actorId,corpus.threadId,corpus.runId]),
    inputEventId:corpus.inputEventId,prompts:[],coverage:"partial"};
  const runtime={db:f.db,identity:async()=>identity,context:{assertAuthorized:async()=>{}},
    memberships:{findMembership:async()=>({role})},turnEvidence:{read:async(_identity:unknown,q:typeof corpus)=>
      q.threadId===corpus.threadId&&q.runId===corpus.runId&&q.inputEventId===corpus.inputEventId?evidence:null}} as unknown as CognitionV2Runtime;
  const observer=bindObserver(runtime,{capacity:1,dailyLimit:5},{OBSERVER_LLM_ENABLED:"true",OBSERVER_LLM_API_KEY:"fake-key",
    OBSERVER_LLM_MODEL:"gemini-test"},async()=>{calls++;throw Error("transport must not run");});
  const run=<T>(fn:()=>Promise<T>)=>runInTenantScope({tenantId:identity.tenantId,actorId:identity.actorId},fn);
  const input={enabled:true,purpose:"observer",corpus,expiresAt:future()};
  await assert.rejects(run(()=>observer.consent(input)),/OBSERVER_ADMIN_REQUIRED/);
  role="admin";
  await assert.rejects(run(()=>observer.consent({...input,corpus:{...corpus,threadId:"foreign"}})),/OBSERVER_EVIDENCE_UNAVAILABLE/);
  await assert.rejects(run(()=>observer.ask({...corpus,purpose:"observer",question:"test"},new AbortController().signal)),/OBSERVER_EGRESS_DENIED/);
  await run(()=>observer.consent(input));
  await assert.rejects(run(()=>observer.ask({...corpus,runId:"foreign",purpose:"observer",question:"test"},new AbortController().signal)),/OBSERVER_EGRESS_DENIED/);
  await run(()=>observer.consent({enabled:false,purpose:"observer",corpus}));
  await assert.rejects(run(()=>observer.ask({...corpus,purpose:"observer",question:"test"},new AbortController().signal)),/OBSERVER_EGRESS_DENIED/);
  assert.equal(calls,0);
});
