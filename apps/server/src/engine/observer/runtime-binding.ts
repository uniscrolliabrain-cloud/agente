import {randomUUID} from "node:crypto";
import {ObserverHistory} from "./history.ts";
import {z} from "zod";
import type {CognitionV2Runtime} from "../cognition/v2/runtime.ts";
import {currentTenantScope} from "../../tenant-scope.ts";
import {composeObserver} from "./composition.ts";
import {createObserverAdmission} from "./admission.ts";
import {createObserverEgressPolicy,observerConsentId,observerConsentSchema,observerCorpusSchema,type ObserverCorpus} from "./egress-policy.ts";
import {digest} from "../cognition/v2/storage.ts";
import type {DiagnosticPorts} from "./diagnostic-session.ts";

export function bindObserver(runtime:CognitionV2Runtime,
  limits:{capacity:number;dailyLimit:number},env:NodeJS.ProcessEnv=process.env,transport?:typeof fetch){
  const authorize=async(identity:Parameters<DiagnosticPorts["authorize"]>[0])=>{
    const scope=currentTenantScope();
    if(!scope||scope.tenantId!==identity.tenantId||scope.actorId!==identity.actorId||identity.actorId!==identity.owner)
      throw Error("OBSERVER_SCOPE_DENIED");
    await runtime.context.assertAuthorized(identity);
  };
  if(env.OBSERVER_SEMANTIC_ENABLED!==undefined&&!["true","false",""].includes(env.OBSERVER_SEMANTIC_ENABLED))
    throw Error("OBSERVER_PROFILE_INVALID");
  const semantic=env.OBSERVER_SEMANTIC_ENABLED==="true";
  const purpose=semantic?"observer-semantic":"observer";
  const assertAdmin=async(tenantId:string,actorId:string)=>{
    const membership=await runtime.memberships.findMembership(actorId,tenantId);
    if(!membership||!["owner","admin"].includes(membership.role))throw Error("OBSERVER_ADMIN_REQUIRED");
  };
  const policy=createObserverEgressPolicy(runtime.db,async request=>{
    const identity=await runtime.identity(request.tenantId,request.actorId,request.actorId,"chat");
    if(identity.policyRevision!==request.policyRevision)throw Error("OBSERVER_POLICY_CHANGED");
    await authorize(identity);await assertAdmin(identity.tenantId,identity.actorId);
  },purpose);
  const history=new ObserverHistory(runtime.db,authorize);
  const read:DiagnosticPorts["read"]=async(identity,query)=>{
    if(!semantic)return runtime.turnEvidence.read(identity,query);
    const evidence=await runtime.turnEvidence.readConversation(identity,query);
    if(!evidence)return null;
    const {humanText,assistantText,fastPromptEvent:_fastPromptEvent,...metadata}=evidence;
    return {...metadata,conversation:{humanText,assistantText}};
  };
  const session=composeObserver({authorize,read,assertCurrent:policy.assertCurrent,admission:createObserverAdmission(runtime.db,policy,limits),env,transport});
  const identityForScope=async()=>{
    const scope=currentTenantScope();if(!scope)throw Error("OBSERVER_SCOPE_DENIED");
    const identity=await runtime.identity(scope.tenantId,scope.actorId,scope.actorId,"chat");
    await authorize(identity);return identity;
  };
  const checkCorpus=async(identity:Awaited<ReturnType<typeof identityForScope>>,corpus:ObserverCorpus)=>{
    const evidence=await runtime.turnEvidence.read(identity,corpus);
    if(!evidence||evidence.runKey!==digest([identity.tenantId,identity.actorId,corpus.threadId,corpus.runId])||
      evidence.inputEventId!==corpus.inputEventId)throw Error("OBSERVER_EVIDENCE_UNAVAILABLE");
    await authorize(identity);
  };
  return {
    async consent(input:unknown){
      const identity=await identityForScope();
      const parsed=z.discriminatedUnion("enabled",[
        z.strictObject({enabled:z.literal(true),expiresAt:z.iso.datetime(),corpus:observerCorpusSchema,purpose:z.enum(["observer","observer-semantic"])}),
        z.strictObject({enabled:z.literal(false),corpus:observerCorpusSchema,purpose:z.enum(["observer","observer-semantic"])})
      ]).parse(input);
      if(parsed.enabled&&parsed.purpose!==purpose)throw Error("OBSERVER_CONSENT_INVALID");
      const corpus=parsed.corpus;
      const expiresAt=parsed.enabled?Date.parse(parsed.expiresAt):Date.now();
      if(!Number.isFinite(expiresAt)||(parsed.enabled&&(expiresAt<=Date.now()||expiresAt>Date.now()+30*86400000)))
        throw Error("OBSERVER_CONSENT_INVALID");
      if(parsed.enabled){await assertAdmin(identity.tenantId,identity.actorId);await checkCorpus(identity,corpus);}
      const scope={...identity,corpus};
      const consent=observerConsentSchema.parse({id:observerConsentId(scope,parsed.purpose),tenantId:identity.tenantId,
        actorId:identity.actorId,policyRevision:identity.policyRevision,provider:"google",purpose:parsed.purpose,corpus,
        generation:randomUUID(),enabled:parsed.enabled,expiresAt:new Date(expiresAt).toISOString()});
      await runtime.db.transaction(async tx=>{
        await tx.nextSequence(identity.tenantId,"observer-consent:"+consent.id);
        await authorize(identity);
        if(parsed.enabled){await assertAdmin(identity.tenantId,identity.actorId);await checkCorpus(identity,corpus);}
        await tx.put(identity.tenantId,"observer-egress-consent",consent);
        await authorize(identity);
      });
      return {purpose:consent.purpose,corpus,enabled:consent.enabled,expiresAt:consent.expiresAt};
    },
    async history(threadId:string){
      const identity=await identityForScope();
      return history.list(identity,threadId,async row=>{
        if(row.purpose!==purpose)return false;
        const corpus={threadId:row.threadId,runId:row.runId,inputEventId:row.inputEventId};
        try{
          const scope={...identity,corpus};
          if(await policy.pin(scope)!==row.consentDigest)return false;
          const current=await read(identity,corpus);
          if(!current||digest(current)!==row.evidenceDigest)return false;
          return await policy.pin(scope)===row.consentDigest;
        }catch{return false;}
      });
    },
    async ask(input:unknown,signal:AbortSignal){
      signal.throwIfAborted();
      const identity=await identityForScope();
      const {purpose:requestedPurpose,...query}=observerCorpusSchema.extend({question:z.string().trim().min(1).max(4000),purpose:z.enum(["observer","observer-semantic"])}).parse(input);
      if(requestedPurpose!==purpose)throw Error("OBSERVER_EGRESS_DENIED");
      const {question,...corpus}=query;
      const scope={...identity,corpus};
      const consentDigest=await policy.pin(scope);
      const guard=async()=>{
        signal.throwIfAborted();
        if(await policy.pin(scope)!==consentDigest)throw Error("OBSERVER_CONSENT_CHANGED");
        signal.throwIfAborted();
      };
      await guard();
      const result=await session.ask(identity,query,signal,consentDigest);
      await guard();
      const messageId=await history.append(identity,query,result,{purpose,consentDigest},guard,signal);
      await guard();
      return {...result,corpus,purpose,messageId};
    },
  };
}
