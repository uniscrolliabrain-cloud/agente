import type { TransversalPorts, TransversalOrchestrator } from "../../../apps/server/src/engine/transversal/ports.ts";
import type { TurnOrchestration, TransferProposal } from "../../../packages/domain/src/transversal.ts";

// Test adapter ONLY. Replace with AG11's real orchestrator for integration.
// This is not a production router or proof that AG11 works.
export function referenceOrchestrator(p: TransversalPorts): TransversalOrchestrator {
  return { async orchestrateTurn(i,t) {
    const s=await p.threads.read(i,t.threadId);
    const candidates=await p.directory.list(i);
    const intent=await p.classifier.classify(i,{text:t.text,current:s.current,names:candidates.map(c=>c.display.displayName),signal:t.signal});
    const result: TurnOrchestration={schemaVersion:1,intent,presentations:[],nextInterlocutor:s.current,revision:s.revision,profileDigest:s.profileDigest,bridge:null,errand:null,humanMessage:null,continueWithFast:true,facts:[],reply:null,authority:"none"};
    const explicit=t.selectedPersonaId;
    if(!explicit && intent.kind==="none") return result;
    const target=explicit ? candidates.find(c=>c.ref.kind==="persona"&&c.ref.personaId===explicit) : undefined;
    const mention=intent.mentions[0]?.text;
    const resolved=explicit ? (target?{status:"resolved" as const,candidate:target}:{status:"not_found" as const,mention:explicit}) : mention?await p.directory.resolve(i,mention):null;
    if(!resolved || resolved.status!=="resolved") {
      const phase=resolved?.status==="ambiguous"?"clarify":"denied";
      const presentation=p.presenter.present({threadId:t.threadId,proposal:null,phase,target:null,decision:null,receipt:null});
      result.presentations.push({...presentation,options:resolved?.status==="ambiguous"?resolved.candidates:[],reason:phase==="denied"?"TARGET_NOT_FOUND":null});
      return {...result,continueWithFast:false};
    }
    const c=resolved.candidate;
    if(!explicit && intent.kind==="errand") {
      result.errand=await p.errands.propose(i,{threadId:t.threadId,originRunId:t.runId,from:s.current,assignee:c.ref,instruction:intent.errandText??t.text,bridge:null});
      return result;
    }
    if(!explicit && c.ref.kind==="human") {
      const a=await p.humans.availability(i,c.ref.actorId);
      if(!a.acceptsMessages)return {...result,continueWithFast:false};
      result.humanMessage=await p.humans.send(i,{toActorId:c.ref.actorId,text:t.text,idempotencyKey:t.runId,draftedBy:s.current});
      return result;
    }
    const proposal:TransferProposal={schemaVersion:1,proposalId:p.clock.id("proposal"),idempotencyKey:t.runId,tenantId:i.tenantId,actorId:i.actorId,threadId:t.threadId,originRunId:t.runId,from:s.current,to:c.ref,reason:intent.kind==="return"?"return_request":"human_request",intent,expectedRevision:s.revision,createdAt:p.clock.now().toISOString(),authority:"none"};
    const decision=await p.authority.decide(i,proposal);
    if(decision.status!=="allowed"){
      result.presentations.push(p.presenter.present({threadId:t.threadId,proposal,phase:decision.status==="clarify"?"clarify":"denied",target:c,decision,receipt:null}));
      return {...result,continueWithFast:false};
    }
    result.presentations.push(p.presenter.present({threadId:t.threadId,proposal,phase:"connecting",target:c,decision,receipt:null}));
    const receipt=await p.threads.apply(i,proposal,decision);
    if(receipt.state!=="applied")return {...result,continueWithFast:false};
    result.bridge=await p.bridge.build(i,{threadId:t.threadId,receipt,budgetBytes:16000});
    result.presentations.push(p.presenter.present({threadId:t.threadId,proposal,phase:intent.kind==="return"?"returned":"connected",target:c,decision,receipt}));
    const next=await p.threads.read(i,t.threadId);
    await p.events.emit(i,"conversation.routed",{receiptId:receipt.receiptId,threadId:t.threadId});
    return {...result,nextInterlocutor:next.current,revision:next.revision,profileDigest:next.profileDigest};
  }};
}
