import type { InterlocutorPresenter } from "../ports.ts";
import { EventType, type BaseEvent } from "@ag-ui/core";
import { INTERLOCUTOR_EVENT_NAME, interlocutorPresentationSchema, transferProposalSchema, transferDecisionSchema, transferReceiptSchema, interlocutorCandidateSchema, type InterlocutorRef, type TransversalErrorCode, type InterlocutorPresentation } from "../../../../../../packages/domain/src/transversal.ts";

const reasons: Record<TransversalErrorCode,string> = {
  TRANSVERSAL_DISABLED:"La comunicación transversal no está disponible.",
  TARGET_NOT_FOUND:"No encuentro a esa persona.",
  TARGET_AMBIGUOUS:"Hay varias personas con ese nombre.",
  TARGET_DISABLED:"Esa persona no está activa en esta empresa.",
  TARGET_NOT_AUTHORIZED:"No tienes acceso a esa persona.",
  SAME_INTERLOCUTOR:"Ya estás hablando con esa persona.",
  TENANT_MISMATCH:"No puedo realizar ese cambio.",
  IDENTITY_REVOKED:"Tu acceso ya no está disponible.",
  HUMAN_UNAVAILABLE:"Esa persona no está disponible.",
  POLICY_DENIED:"No puedo autorizar ese cambio.",
  STALE_REVISION:"La conversación ha cambiado; vuelve a solicitarlo.",
  CONTEXT_BUDGET:"No puedo trasladar el contexto disponible.",
  CLASSIFIER_UNAVAILABLE:"No he podido interpretar tu solicitud."
};
function same(a:InterlocutorRef,b:InterlocutorRef):boolean {
  if(a.kind==="persona") return b.kind==="persona" && a.personaId===b.personaId;
  if(a.kind==="human") return b.kind==="human" && a.actorId===b.actorId;
  return b.kind==="home";
}
function requireFact(ok:unknown): asserts ok {
  if(!ok) throw Error("TRANSVERSAL_PRESENTATION_EVIDENCE_REQUIRED");
}
export class DeterministicInterlocutorPresenter implements InterlocutorPresenter {
  present(input: Parameters<InterlocutorPresenter["present"]>[0]): InterlocutorPresentation {
    const {threadId,phase}=input;
    const proposal=input.proposal===null?null:transferProposalSchema.parse(input.proposal);
    const decision=input.decision===null?null:transferDecisionSchema.parse(input.decision);
    const receipt=input.receipt===null?null:transferReceiptSchema.parse(input.receipt);
    const target=input.target===null?null:interlocutorCandidateSchema.parse(input.target);
    if(proposal) requireFact(proposal.threadId===threadId);
    if(decision) requireFact(proposal && decision.proposalId===proposal.proposalId);
    if(target && proposal) requireFact(same(target.ref,proposal.to));
    if(receipt) requireFact(proposal && decision && receipt.proposalId===proposal.proposalId && receipt.decisionId===decision.decisionId && receipt.tenantId===proposal.tenantId && receipt.threadId===threadId && same(receipt.from,proposal.from) && same(receipt.to,proposal.to));
    const name=target?.display.displayName ?? (proposal?.to.kind==="home"?"el chat":"el interlocutor");
    let line:string;
    let options:InterlocutorPresentation["options"]=[];
    let reason:InterlocutorPresentation["reason"]=null;
    let revision:number|null=null;
    switch(phase){
      case "resolving":
        requireFact(proposal?.intent.classifier==="jev" && !decision && !receipt);
        line="Identificando interlocutor…"; break;
      case "clarify":
        requireFact(decision?.status==="clarify" && !receipt);
        requireFact(decision.options.every((option,i,all)=>all.findIndex(other=>same(other.ref,option.ref))===i));
        options=decision.options;
        line="¿Con quién quieres hablar?"; break;
      case "denied":
        requireFact(decision?.status==="denied" && !receipt);
        reason=decision.reason; line=reasons[reason]; break;
      case "connecting":
        requireFact(decision?.status==="allowed" && !receipt && proposal && (target || proposal.to.kind==="home"));
        line="Conectando con "+name+"…"; break;
      case "connected":
      case "returned":
        requireFact(decision?.status==="allowed" && receipt?.state==="applied" && proposal && (target || proposal.to.kind==="home"));
        requireFact(receipt.revisionBefore===proposal.expectedRevision && receipt.revisionAfter===receipt.revisionBefore+1);
        requireFact(phase==="returned"?proposal.reason==="return_request":proposal.reason!=="return_request");
        revision=receipt.revisionAfter;
        line=phase==="returned"?"De vuelta con "+name+".":name+" está contigo."; break;
      default: throw Error("INVALID_PRESENTATION_PHASE");
    }
    const showTarget=phase==="connecting"||phase==="connected"||phase==="returned";
    return interlocutorPresentationSchema.parse({schemaVersion:1,threadId,proposalId:proposal?.proposalId??null,phase,to:showTarget?proposal?.to??null:null,display:showTarget?target?.display??null:null,line,options,reason,revision,authority:"none"});
  }
  toAgUi(presentation:InterlocutorPresentation): ReturnType<InterlocutorPresenter["toAgUi"]> {
    const value=interlocutorPresentationSchema.parse(presentation);
    const success=value.phase==="connected"||value.phase==="returned";
    const visible=success||value.phase==="connecting";
    requireFact(success ? value.revision!==null : value.revision===null);
    if (value.phase==="opens") requireFact(value.to!==null && value.proposalId===null);
    else requireFact(visible ? value.to!==null && value.proposalId!==null && (value.to.kind==="home" || value.display!==null) : value.to===null && value.display===null);
    requireFact(value.phase==="denied" ? value.reason!==null : value.reason===null);
    requireFact(value.phase==="clarify" ? value.options.length>=2 : value.options.length===0);
    const event={type:EventType.CUSTOM,name:INTERLOCUTOR_EVENT_NAME,value} as const;
    const checked:BaseEvent=event;
    void checked;
    return event;
  }
}
