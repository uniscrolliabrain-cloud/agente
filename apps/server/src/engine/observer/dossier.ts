import type {DiagnosticEvidence} from "./diagnostic-session.ts";
import {digest} from "../cognition/v2/storage.ts";

type Stage="human"|"fast"|"slow"|"kernel"|"business"|"representation";
type Statement={stage:Stage;code:string;classification:"recorded"|"derived"|"missing";refs:string[]};
type Gap={stage:Stage;code:string;classification:"missing";refs:string[]};
/** Deterministic read projection, not a second evidence store.
 * A recorded statement describes what the retained record says, not independent
 * verification of an external effect. Free-form model output is never a fact. */
export function buildObserverDossier(evidence:DiagnosticEvidence){
  const statements:Statement[]=[],gaps:Gap[]=[];
  const add=(stage:Stage,code:string,classification:Statement["classification"],refs:string[])=>{
    statements.push({stage,code,classification,refs:[...new Set(refs)].sort()});
  };
  const gap=(stage:Stage,code:string,refs:string[]=[])=>gaps.push({stage,code,classification:"missing",refs:[...new Set(refs)].sort()});
  add("human","human_input_event_bound","recorded",[evidence.inputEventId]);
  for(const prompt of evidence.prompts){
    const stage=prompt.lane;
    add(stage,"prompt_envelope_retained","recorded",[prompt.id]);
    if(prompt.snapshotStatus==="verified")add(stage,"snapshot_digest_matched","derived",[prompt.id,prompt.snapshotId]);
    else gap(stage,"snapshot_unavailable",[prompt.id,prompt.snapshotId]);
    if (prompt.snapshotStatus === "verified" && prompt.memoryCounts !== undefined) {
      add(stage,"snapshot_memory_counts_verified","derived",[prompt.id,prompt.snapshotId]);
    }
  }
  if(evidence.promptsIncomplete!==false||evidence.prompts.length===100){
    gap("fast","prompt_read_incomplete");gap("slow","prompt_read_incomplete");
  }
  if(evidence.fastEvent){
    const event=evidence.fastEvent;
    add("fast","prompt_rendered_event_recorded","recorded",[event.eventId]);
    if(event.retention==="event-only")gap("fast","prompt_envelope_unavailable",[event.eventId,event.promptId]);
    else add("fast","prompt_event_envelope_binding_matched","derived",[event.eventId,event.promptId]);
  }else gap("fast","prompt_rendered_event_unavailable");
  if(evidence.receipt)add("fast","server_consumer_receipt_recorded","recorded",[evidence.receipt.id]);
  else gap("fast","server_receipt_missing");
  gap("fast","browser_delivery_not_established");
  if(!evidence.slow){gap("slow","slow_source_unavailable");gap("kernel","kernel_source_unavailable");}
  else{
    const slow=evidence.slow;
    if(slow.truncated)gap("slow","slow_read_incomplete");
    for(const job of slow.jobs){
      add("slow","job_"+job.state,"recorded",[job.id]);
      if(job.proposalDigest)add("slow","proposal_digest_recorded","recorded",[job.id]);
      if(job.state === "completed" && job.proposalDigest && job.memoryCounts !== undefined)
        add("slow","proposal_memory_counts_verified","derived",[job.id]);
      if(job.capture)add("slow","proposal_capture_recorded","recorded",[job.id,job.capture.proposalEventId,job.capture.cardId,job.capture.thoughtId]);
      if(job.runtimeReceipt)add("slow","slow_terminal_receipt_"+job.runtimeReceipt.state,"recorded",[job.id,job.runtimeReceipt.id]);
      if(!job.runtimeReceipt&&["completed","failed","cancelled"].includes(job.state))gap("slow","terminal_receipt_missing",[job.id]);
      if(job.runtimeReceipt&&!job.runtimeReceipt.projected)gap("slow","outcome_projection_unverified",[job.runtimeReceipt.id]);
      if(job.projection){
        add("slow","graph_projection_read","recorded",[job.projection.cardId]);
        if(job.projection.truncated)gap("slow","graph_neighborhood_truncated",[job.projection.cardId]);
      }
    }
    if(!slow.jobs.length)gap("slow","no_matching_job_found");
    if(!slow.kernelEvents)gap("kernel","kernel_events_unavailable");
    else if(!slow.kernelEvents.length)gap("kernel","no_matching_kernel_event_found");
    for(const event of slow.kernelEvents??[])add("kernel","audit_event_"+event.type,"recorded",[event.id]);
    if(slow.kernelEventsTruncated)gap("kernel","kernel_read_incomplete");
  }
  if(!evidence.business)gap("business","business_source_unavailable");
  else{
    if(evidence.business.truncated)gap("business","business_read_incomplete");
    if(!evidence.business.tasks.length)gap("business","no_matching_task_found");
    for(const task of evidence.business.tasks){
      add("business","task_origin_binding_recorded","recorded",[task.taskId]);
      if(task.truncated)gap("business","task_receipts_incomplete",[task.taskId]);
      if(!task.receipts.length)gap("business","no_matching_claim_found",[task.taskId]);
      for(const receipt of task.receipts){
        const refs=[task.taskId,receipt.id];
        add("business","claim_"+receipt.status,"recorded",refs);
        const effect=receipt.effectState??"uncertain";
        const code=receipt.dispatch==="not_dispatched"
          ? receipt.status==="failed" && receipt.confirmation==="unconfirmed" && (effect==="no_effect_declared" || effect==="uncertain")
            ? "pre_dispatch_failure_recorded" : "effect_uncertain"
          : effect==="adapter_confirmed"&&receipt.status==="done"&&receipt.confirmation==="adapter_confirmed"?"adapter_confirmation_recorded":
          effect==="accepted_unconfirmed"&&receipt.status==="accepted"?"provider_acceptance_unconfirmed":
          effect==="no_effect_declared"&&receipt.status==="failed"?"no_effect_declared_by_adapter":
          effect==="pending"&&receipt.status==="claimed"?"claim_pending":"effect_uncertain";
        add("business",code,"derived",refs);
        if(code==="effect_uncertain"||code==="provider_acceptance_unconfirmed"||code==="claim_pending")gap("business","external_effect_unconfirmed",refs);
      }
    }
    gap("business","complete_task_to_sop_causality_not_established");
  }
  if(!evidence.representations)gap("representation","representation_source_unavailable");
  else{
    if(evidence.representations.truncated)gap("representation","representation_read_incomplete");
    if(!evidence.representations.receipts.length)gap("representation","no_matching_selection_found");
    for(const receipt of evidence.representations.receipts){
      add("representation","selection_receipt_recorded","recorded",[receipt.id]);
      if(receipt.publicationState)add("representation","publication_"+receipt.publicationState,"derived",[receipt.id]);
      gap("representation","render_and_current_permission_not_established",[receipt.id]);
    }
  }
  return {schemaVersion:"1.0" as const,sourceDigest:digest(evidence),coverage:"partial" as const,authority:"none" as const,
    modelAnswerClassification:"unverified-interpretation" as const,statements,gaps};
}
