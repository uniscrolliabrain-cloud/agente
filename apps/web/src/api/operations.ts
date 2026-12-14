// C4/C5 consumer. No authority, tenant, actor or clock supplied by browser.
import {apiFetch,captureSession,ApiError,isSyntheticWorkspace} from "./client";
import {authorityDecisionSchema,operationProposalSchema,type AuthorityDecision} from "@agente/domain/operation-proposal";
import {z} from "zod";
const shape=operationProposalSchema.shape;
const draftSchema=z.strictObject({schemaVersion:z.literal(2),id:shape.id,target:shape.target,input:shape.input,rationale:shape.rationale,evidence:shape.evidence,idempotencyKey:shape.idempotencyKey,executorRoleId:z.string().min(1).max(200),surface:z.string().min(1).max(100)});
export type HumanOperationDraft=z.input<typeof draftSchema>;
function scope(){
 const s=captureSession();
 if(!s.session?.tenantId||s.session.mode!=="live"||isSyntheticWorkspace())throw new ApiError(403,"Operación real no disponible");
 return {s,tenant:s.session.tenantId};
}
export function validateOperationDecision(raw:unknown,proposalId:string):AuthorityDecision{
 const d=authorityDecisionSchema.parse(raw);
 if(d.proposalId!==proposalId)throw Error("Decisión de otra propuesta");
 return d;
}
export function decisionLabel(d:AuthorityDecision){
 return d.status==="accepted"?"Admisión registrada; efecto no confirmado":d.status==="pending_approval"?"Revisión pendiente":"Denegada";
}
export async function submitOperation(raw:HumanOperationDraft,signal:AbortSignal){
 const {s,tenant}=scope(),draft=draftSchema.parse(raw);
 if(draft.evidence.some(e=>e.tenantId!==tenant))throw new ApiError(403,"Evidencia de otra empresa");
 // Same id and idempotencyKey must be retained for explicit reconciliation.
 const result=await apiFetch<unknown>("/api/operations",{method:"POST",body:draft,signal});
 s.assertCurrent();signal.throwIfAborted();
 return validateOperationDecision(result,draft.id);
}
// Review reads and approval require AG03's exact server-issued snapshot contract.
// Do not derive a review from ActionProposal or accept a caller-assembled payload.
export function reviewAvailability(){
 return {status:"unavailable" as const,reason:"Pendiente del contrato de lectura exacta de revisión"};
}
