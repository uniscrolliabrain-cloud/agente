// C4/C5 consumer. No authority, tenant, actor or clock supplied by browser.
import {isRealSession,apiFetch,captureSession,ApiError} from "./client";
import {authorityDecisionSchema,operationProposalSchema,pendingReviewPageSchema,pendingReviewViewSchema,reviewCursorSchema,reviewPayloadSchema,REVIEW_PAGE_LIMIT,type AuthorityDecision,type PendingReviewView,type ReviewCursor,type ReviewPayload} from "@agente/domain/operation-proposal";
import {z} from "zod";
import { txt } from "../i18n";
const shape=operationProposalSchema.shape;
const draftSchema=z.strictObject({schemaVersion:z.literal(2),id:shape.id,target:shape.target,input:shape.input,rationale:shape.rationale,evidence:shape.evidence,idempotencyKey:shape.idempotencyKey,executorRoleId:z.string().min(1).max(200),surface:z.string().min(1).max(100)});
export type HumanOperationDraft=z.input<typeof draftSchema>;
function scope(){
 const s=captureSession();
 if(!isRealSession(s.session))throw new ApiError(403,txt("Operación real no disponible"));
 return {s,tenant:s.session.tenantId};
}
export function validateOperationDecision(raw:unknown,proposalId:string):AuthorityDecision{
 const d=authorityDecisionSchema.parse(raw);
 if(d.proposalId!==proposalId)throw Error(txt("Decisión de otra propuesta"));
 return d;
}
export function decisionLabel(d:AuthorityDecision){
 return d.status==="accepted"?txt("Admisión registrada; efecto no confirmado"):d.status==="pending_approval"?txt("Revisión pendiente"):"Denegada";
}
export async function submitOperation(raw:HumanOperationDraft,signal:AbortSignal){
 const {s,tenant}=scope(),draft=draftSchema.parse(raw);
 if(draft.evidence.some(e=>e.tenantId!==tenant))throw new ApiError(403,txt("Evidencia de otra empresa"));
 // Same id and idempotencyKey must be retained for explicit reconciliation.
 const result=await apiFetch<unknown>("/api/operations",{method:"POST",body:draft,signal,headers:{"X-Tenant-Id":tenant}});
 s.assertCurrent();signal.throwIfAborted();
 return validateOperationDecision(result,draft.id);
}
// PendingReviewView (shared domain contract): the list is metadata only; the payload travels when a review is opened.
const digestSchema=pendingReviewViewSchema.shape.id;
export type ReviewSnapshot=PendingReviewView;
export type {ReviewCursor};
export function validateReview(raw:unknown,tenant:string,now=Date.now()):ReviewSnapshot{
 const review=pendingReviewViewSchema.parse(raw);
 if(review.tenantId!==tenant)throw new ApiError(403,txt("Revisión de otra empresa"));
 if(!Number.isFinite(Date.parse(review.expiresAt))||Date.parse(review.expiresAt)<=now)throw new ApiError(409,txt("Revisión caducada"));
 return review;
}
export async function listOperationReviews(cursor:ReviewCursor|null,signal:AbortSignal){
 const {s,tenant}=scope(),query=new URLSearchParams({limit:String(REVIEW_PAGE_LIMIT)});
 if(cursor){const c=reviewCursorSchema.parse(cursor);query.set("cursorUpdatedAt",c.updatedAt);query.set("cursorId",c.id);}
 const raw=await apiFetch<unknown>("/api/operations/reviews?"+query,{signal,headers:{"X-Tenant-Id":tenant}});
 s.assertCurrent();signal.throwIfAborted();
 const page=pendingReviewPageSchema.parse(raw);
 if(new Set(page.items.map(row=>row.id)).size!==page.items.length)throw Error("Revisiones duplicadas");
 if(cursor&&page.nextCursor&&cursor.id===page.nextCursor.id&&cursor.updatedAt===page.nextCursor.updatedAt)throw Error(txt("Cursor de revisión repetido"));
 return {items:page.items.map(row=>validateReview(row,tenant)),nextCursor:page.nextCursor};
}
export type {ReviewPayload};
/** APROBAR_VIENDO_V1 - la revisión con lo que se va a hacer, tal cual. Sin contenido solo se puede rechazar. */
export async function openOperationReview(id:string,signal:AbortSignal):Promise<{review:ReviewSnapshot;payload:ReviewPayload|null}>{
 const {s,tenant}=scope(),reviewId=digestSchema.parse(id);
 const raw=await apiFetch<{review?:unknown;payload?:unknown}>("/api/operations/reviews/"+encodeURIComponent(reviewId),{signal,headers:{"X-Tenant-Id":tenant}});
 s.assertCurrent();signal.throwIfAborted();
 // The server returns review:null once it is decided or expired.
 if(!raw?.review)throw new ApiError(409,txt("La revisión ya no está pendiente"));
 const review=validateReview(raw.review,tenant);
 if(review.id!==reviewId)throw Error(txt("Revisión distinta a la solicitada"));
 const payload=review.content.payloadAvailable?reviewPayloadSchema.safeParse(raw.payload).data??null:null;
 return {review,payload};
}
export async function readOperationReview(id:string,signal:AbortSignal){return (await openOperationReview(id,signal)).review;}
export const rejectOperationReview=(snapshot:ReviewSnapshot,signal:AbortSignal)=>decideReview(snapshot,"reject",signal);
/** Solo con el contenido que se ha enseñado: la huella de la revisión impide que se apruebe otra cosa. */
export function approveOperationReview(snapshot:ReviewSnapshot,seen:ReviewPayload,signal:AbortSignal){
 if(!snapshot.content.payloadAvailable||!reviewPayloadSchema.safeParse(seen).success)throw new ApiError(409,txt("No se puede aprobar sin ver lo que se va a hacer"));
 return decideReview(snapshot,"approve",signal);
}
async function decideReview(snapshot:ReviewSnapshot,decision:"approve"|"reject",signal:AbortSignal){
 const {s,tenant}=scope(),review=validateReview(snapshot,tenant);
 const current=await readOperationReview(review.id,signal);
 s.assertCurrent();signal.throwIfAborted();
 if(current.revision!==review.revision||current.proposalId!==review.proposalId)throw new ApiError(409,txt("Revisión modificada; vuelve a consultarla"));
 const raw=await apiFetch<unknown>("/api/operations/reviews/"+encodeURIComponent(review.id)+"/decide",{method:"POST",body:{revision:review.revision,decision},signal,headers:{"X-Tenant-Id":tenant}});
 s.assertCurrent();signal.throwIfAborted();
 return validateOperationDecision(raw,review.proposalId);
}
