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
 const result=await apiFetch<unknown>("/api/operations",{method:"POST",body:draft,signal,headers:{"X-Tenant-Id":tenant}});
 s.assertCurrent();signal.throwIfAborted();
 return validateOperationDecision(result,draft.id);
}
// AG03 PendingReviewView: metadata only, never an informed approval payload.
const digestSchema=z.string().regex(/^[a-f0-9]{64}$/);
const connectionSchema=z.strictObject({provider:z.string().min(1),account:z.string().min(1),connectionId:z.string().min(1),connectionGeneration:z.string().min(1)});
const reviewSchema=z.strictObject({
 id:digestSchema,proposalId:shape.id,tenantId:shape.tenantId,revision:digestSchema,
 expiresAt:z.string().datetime({offset:true}),status:z.literal("awaiting_review"),
 content:z.strictObject({capabilityId:shape.id,operation:shape.id,roleId:shape.id,principal:shape.id,inputDigest:digestSchema,purpose:z.literal("operation.execute"),connection:connectionSchema.nullable(),payloadAvailable:z.literal(false)})
});
export type ReviewSnapshot=z.infer<typeof reviewSchema>;
const cursorSchema=z.strictObject({updatedAt:z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3,6}Z$/).refine(v=>Number.isFinite(Date.parse(v))),id:digestSchema});
export type ReviewCursor=z.infer<typeof cursorSchema>;
const pageSchema=z.strictObject({items:z.array(reviewSchema).max(25),nextCursor:cursorSchema.nullable()});
export function validateReview(raw:unknown,tenant:string,now=Date.now()):ReviewSnapshot{
 const review=reviewSchema.parse(raw);
 if(review.tenantId!==tenant)throw new ApiError(403,"Revisión de otra empresa");
 if(!Number.isFinite(Date.parse(review.expiresAt))||Date.parse(review.expiresAt)<=now)throw new ApiError(409,"Revisión caducada");
 return review;
}
export async function listOperationReviews(cursor:ReviewCursor|null,signal:AbortSignal){
 const {s,tenant}=scope(),query=new URLSearchParams({limit:"25"});
 if(cursor){const c=cursorSchema.parse(cursor);query.set("cursorUpdatedAt",c.updatedAt);query.set("cursorId",c.id);}
 const raw=await apiFetch<unknown>("/api/operations/reviews?"+query,{signal,headers:{"X-Tenant-Id":tenant}});
 s.assertCurrent();signal.throwIfAborted();
 const page=pageSchema.parse(raw);
 if(new Set(page.items.map(row=>row.id)).size!==page.items.length)throw Error("Revisiones duplicadas");
 if(cursor&&page.nextCursor&&cursor.id===page.nextCursor.id&&cursor.updatedAt===page.nextCursor.updatedAt)throw Error("Cursor de revisión repetido");
 return {items:page.items.map(row=>validateReview(row,tenant)),nextCursor:page.nextCursor};
}
export async function readOperationReview(id:string,signal:AbortSignal){
 const {s,tenant}=scope(),reviewId=digestSchema.parse(id);
 const raw=await apiFetch<unknown>("/api/operations/reviews/"+encodeURIComponent(reviewId),{signal,headers:{"X-Tenant-Id":tenant}});
 s.assertCurrent();signal.throwIfAborted();
 const review=validateReview(raw,tenant);
 if(review.id!==reviewId)throw Error("Revisión distinta a la solicitada");
 return review;
}
export async function rejectOperationReview(snapshot:ReviewSnapshot,signal:AbortSignal){
 const {s,tenant}=scope(),review=validateReview(snapshot,tenant);
 const current=await readOperationReview(review.id,signal);
 s.assertCurrent();signal.throwIfAborted();
 if(current.revision!==review.revision||current.proposalId!==review.proposalId)throw new ApiError(409,"Revisión modificada; vuelve a consultarla");
 const raw=await apiFetch<unknown>("/api/operations/reviews/"+encodeURIComponent(review.id)+"/decide",{method:"POST",body:{revision:review.revision,decision:"reject"},signal,headers:{"X-Tenant-Id":tenant}});
 s.assertCurrent();signal.throwIfAborted();
 return validateOperationDecision(raw,review.proposalId);
}
// No approve method until AG03 supplies a typed, exact, informed payload view.
