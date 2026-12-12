// C4/C5 consumer. No authority, tenant, actor or clock supplied by browser.
import {apiFetch,captureSession,ApiError,isSyntheticWorkspace} from "./client";
import {authorityDecisionSchema,operationProposalSchema,type OperationProposal,type AuthorityDecision} from "@agente/domain/operation-proposal";
import {z} from "zod";
const shape=operationProposalSchema.shape;
const draftSchema=z.strictObject({schemaVersion:z.literal(2),id:shape.id,target:shape.target,input:shape.input,rationale:shape.rationale,evidence:shape.evidence,idempotencyKey:shape.idempotencyKey,executorRoleId:z.string().min(1).max(200),surface:z.string().min(1).max(100)});
export type HumanOperationDraft=z.input<typeof draftSchema>;
const reviewSchema=z.strictObject({id:z.string().regex(/^[a-f0-9]{64}$/),proposalId:shape.id,tenantId:shape.tenantId,revision:z.string().regex(/^[a-f0-9]{64}$/),expiresAt:z.string().datetime({offset:true}),status:z.literal("awaiting_review"),content:z.record(z.string(),z.unknown())});
export type ReviewSnapshot=z.infer<typeof reviewSchema>;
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
// K-REV01 has no read route at the pinned base. This shape is an internal
// consumer boundary, NOT an assertion that the backend already returns it.
export function validateReview(raw:unknown,tenant:string,now=Date.now()):ReviewSnapshot{
 const review=reviewSchema.parse(raw);
 if(review.tenantId!==tenant)throw new ApiError(403,"Revisión de otra empresa");
 if(Date.parse(review.expiresAt)<=now)throw new ApiError(409,"Revisión caducada");
 return review;
}
export async function decideOperationReview(raw:ReviewSnapshot,decision:"approve"|"reject",signal:AbortSignal){
 const {s,tenant}=scope(),review=validateReview(raw,tenant);
 if(decision!=="approve"&&decision!=="reject")throw Error("Decisión inválida");
 const result=await apiFetch<unknown>("/api/operations/reviews/"+encodeURIComponent(review.id)+"/decide",{method:"POST",body:{revision:review.revision,decision},signal});
 s.assertCurrent();signal.throwIfAborted();
 return validateOperationDecision(result,review.proposalId);
}
export function reviewAvailability(){return {status:"unavailable" as const,reason:"K-REV01: listado autorizado de revisiones todavía no disponible"};}
