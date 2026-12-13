import {randomUUID} from "node:crypto";
import {z} from "zod";
import type {Store} from "../../db.ts";
import {digest} from "../cognition/v2/storage.ts";
import type {ObserverEgressPolicy} from "./admission.ts";

const id=z.string().min(1).max(200);
export const observerCorpusSchema=z.strictObject({threadId:id,runId:id,inputEventId:id});
export type ObserverCorpus=z.infer<typeof observerCorpusSchema>;
export type ObserverPurpose="observer"|"observer-semantic";
const hash=z.string().regex(/^[a-f0-9]{64}$/);
export const observerConsentSchema=z.strictObject({id:hash,tenantId:id,actorId:id,policyRevision:id,
  provider:z.literal("google"),purpose:z.enum(["observer","observer-semantic"]),corpus:observerCorpusSchema,
  generation:z.uuid(),enabled:z.boolean(),expiresAt:z.iso.datetime()});
type Scope={tenantId:string;actorId:string;policyRevision:string;corpus:ObserverCorpus};
type Request=Parameters<ObserverEgressPolicy["admit"]>[0];
export const observerConsentId=(scope:Scope,purpose:ObserverPurpose)=>digest([scope.tenantId,scope.actorId,purpose,scope.corpus.threadId,scope.corpus.runId,scope.corpus.inputEventId]);

export function createObserverEgressPolicy(db:Store,authorize:(request:Scope)=>Promise<void>,purpose:ObserverPurpose="observer"){
  async function current(request:Scope,store:Store=db){
    await authorize(request);
    const corpus=observerCorpusSchema.parse(request.corpus),id=observerConsentId({...request,corpus},purpose);
    const parsed=observerConsentSchema.safeParse(await store.get(request.tenantId,"observer-egress-consent",id));
    if(!parsed.success)throw Error("OBSERVER_EGRESS_DENIED");
    const consent=parsed.data;
    if(consent.id!==id||consent.tenantId!==request.tenantId||consent.actorId!==request.actorId||
       consent.policyRevision!==request.policyRevision||consent.purpose!==purpose||digest(consent.corpus)!==digest(corpus)||
       !consent.enabled||Date.parse(consent.expiresAt)<=Date.now())throw Error("OBSERVER_EGRESS_DENIED");
    return consent;
  }
  async function assertPinned(request:Scope&{consentDigest:string},store:Store=db){
    if(!hash.safeParse(request.consentDigest).success||digest(await current(request,store))!==request.consentDigest)
      throw Error("OBSERVER_CONSENT_CHANGED");
  }
  const policy:ObserverEgressPolicy={
    async assertCurrent(request){await assertPinned(request);},
    async admit(request:Request){
      const id=randomUUID();
      await db.transaction(async tx=>{
        await assertPinned(request,tx);
        const record={id,tenantId:request.tenantId,actorId:request.actorId,policyRevision:request.policyRevision,
          corpus:request.corpus,payloadDigest:request.payloadDigest,consentDigest:request.consentDigest,purpose,provider:"google",
          state:"admitted",createdAt:new Date().toISOString()};
        if(!await tx.insertIfAbsent(request.tenantId,"observer-egress-admission",record))throw Error("OBSERVER_ADMISSION_CONFLICT");
        await assertPinned(request,tx);
      });
      return async state=>{
        // A terminal receipt is accounting, not authority to disclose a response.
        if(state==="provider_completed")await assertPinned(request);
        const saved=await db.compareAndSwap(request.tenantId,"observer-egress-admission",id,
          {state:"admitted",payloadDigest:request.payloadDigest,consentDigest:request.consentDigest},
          {state,finishedAt:new Date().toISOString()});
        if(!saved&&state==="provider_completed")throw Error("OBSERVER_ADMISSION_NOT_ACTIVE");
        // Completion of inference does not imply authorization to release it.
        // If a later fence fails, downgrade only our exact completed admission.
        if(!saved&&state==="response_withheld")
          await db.compareAndSwap(request.tenantId,"observer-egress-admission",id,
            {state:"provider_completed",payloadDigest:request.payloadDigest,consentDigest:request.consentDigest},
            {state:"response_withheld",finishedAt:new Date().toISOString()});
      };
    },
  };
  return {...policy,async pin(request:Scope){return digest(await current(request));}};
}
