// C4/C5 consumer. No authority, tenant, actor or clock supplied by browser.
import {apiFetch,captureSession,ApiError,isSyntheticWorkspace} from "./client";
import {authorityDecisionSchema,operationProposalSchema,type AuthorityDecision} from "@agente/domain/operation-proposal";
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
// D02 producer contract: AG1 P03 23eb04fdeec291208658f2b23a09dafeef3beff3.
// A metadata-only review is not sufficient for an informed approval.
export function validateReview(raw:unknown,tenant:string,now=Date.now()):ReviewSnapshot{
 const review=reviewSchema.parse(raw);
 if(review.tenantId!==tenant)throw new ApiError(403,"Revisión de otra empresa");
 if(Date.parse(review.expiresAt)<=now)throw new ApiError(409,"Revisión caducada");
 return review;
}
export async function decideOperationReview(raw:ReviewSnapshot,decision:"approve"|"reject",signal:AbortSignal){
 const {s,tenant}=scope(),review=validateReview(raw,tenant);
 if(decision!=="approve"&&decision!=="reject")throw Error("Decisión inválida");
 // The D02 producer currently provides metadata only, not the exact payload.
 if(decision==="approve"&&review.content.payloadAvailable!==true)throw new ApiError(409,"Contenido exacto no disponible para aprobación");
 const result=await apiFetch<unknown>("/api/operations/reviews/"+encodeURIComponent(review.id)+"/decide",{method:"POST",body:{revision:review.revision,decision},signal});
 s.assertCurrent();signal.throwIfAborted();
 return validateOperationDecision(result,review.proposalId);
}
const digestSchema=z.string().regex(/^[a-f0-9]{64}$/);
const cursorSchema=z.strictObject({updatedAt:z.string().datetime({offset:true}),id:digestSchema});
export type ReviewCursor=z.infer<typeof cursorSchema>;
const reviewPageSchema=z.strictObject({items:z.array(reviewSchema).max(100),nextCursor:cursorSchema.nullable()});
const metadataSchema=z.object({capabilityId:z.string().min(1).max(200).optional(),operation:z.string().min(1).max(200),roleId:z.string().min(1).max(200),inputDigest:digestSchema,payloadAvailable:z.literal(false)});
export function validateReviewPage(raw:unknown,tenant:string,previous:ReviewCursor|null=null){
 const page=reviewPageSchema.parse(raw);
 if(new Set(page.items.map(row=>row.id)).size!==page.items.length)throw Error("Revisiones duplicadas");
 if(previous&&page.nextCursor&&previous.id===page.nextCursor.id&&previous.updatedAt===page.nextCursor.updatedAt)throw Error("Cursor de revisión repetido");
 return {items:page.items.map(row=>({...validateReview(row,tenant),content:metadataSchema.parse(row.content)})),nextCursor:page.nextCursor};
}
export async function listOperationReviews(cursor:ReviewCursor|null,signal:AbortSignal){
 const {s,tenant}=scope(),query=new URLSearchParams({limit:"50"});
 if(cursor){const c=cursorSchema.parse(cursor);query.set("cursorUpdatedAt",c.updatedAt);query.set("cursorId",c.id);}
 const raw=await apiFetch<unknown>("/api/operations/reviews?"+query,{signal});
 s.assertCurrent();signal.throwIfAborted();return validateReviewPage(raw,tenant,cursor);
}
const catalogSchema=z.strictObject({tenantId:shape.tenantId,roleId:z.string().min(1).max(200),bundleVersion:z.union([z.string().min(1),z.number().int().positive()]),publicationDigest:digestSchema.optional(),authority:z.literal("none"),capabilities:z.array(z.strictObject({id:z.string().min(1).max(200),contractDigest:digestSchema,risk:z.string().min(1),effects:z.array(z.string()),reviewRequired:z.boolean()}))});
export async function listEffectiveCapabilities(roleId:string,signal:AbortSignal){
 const {s,tenant}=scope();const role=z.string().min(1).max(200).parse(roleId);
 const raw=await apiFetch<unknown>("/api/operations/capabilities?"+new URLSearchParams({roleId:role}),{signal});
 s.assertCurrent();signal.throwIfAborted();const catalog=catalogSchema.parse(raw);
 if(catalog.tenantId!==tenant||catalog.roleId!==role||new Set(catalog.capabilities.map(c=>c.id)).size!==catalog.capabilities.length)throw Error("Catálogo no verificable");
 return catalog;
}
export function reviewAvailability(){return {status:"unavailable" as const,reason:"La revisión exacta del contenido y su vinculación a la tarea todavía no están disponibles"};}
