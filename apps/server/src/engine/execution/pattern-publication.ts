import { digest as canonicalDigest } from "../cognition/v2/storage.ts";
import type { EventBus } from "../events/bus.ts";
import type { Store } from "../../db.ts";
import { sopSchema } from "../../../../../packages/domain/src/sop.ts";
import type { PatternCompiler } from "./pattern-compiler.ts";

type Draft = Awaited<ReturnType<PatternCompiler["compile"]>>;
type Record = {id:string;tenantId:string;actorId:string;draft:Draft};
type Publication = {id:string;tenantId:string;owner:string;actorId:string;approvalId:string;sopId:string;sopVersion:number;procedureDigest:string;state:string;capabilityRevisions:Draft["capabilityRevisions"];capabilityIdentities:Draft["capabilityIdentities"];capabilityDigests:Draft["capabilityDigests"];bundleRevision:Draft["bundleRevision"];publicationDigest:Draft["publicationDigest"];patternDigests:Draft["patternDigests"]};
const dependencies=(d:Draft)=>({capabilityRevisions:d.capabilityRevisions,capabilityIdentities:d.capabilityIdentities,capabilityDigests:d.capabilityDigests,bundleRevision:d.bundleRevision,publicationDigest:d.publicationDigest,patternDigests:d.patternDigests});
type Scope = {tenantId:string;actorId:string;owner:string};
type Ports = {
  assertApproved(scope:Scope,digest:string,approvalId:string):Promise<void>;
  compiler:PatternCompiler;
};

// Trusted composition only. Publication is staging, not execution or activation.
export async function stageApprovedPattern(db:Store,scope:Scope,input:unknown,
  digest:string,approvalId:string,ports:Ports) {
  if (!/^[a-f0-9]{64}$/.test(digest) || !approvalId || !scope.tenantId || !scope.actorId || !scope.owner)
    throw Error("PATTERN_PUBLICATION_INVALID");
  await ports.assertApproved(scope,digest,approvalId);
  return db.transaction(async tx=>{
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
      ["pattern-publication:"+scope.tenantId+":"+scope.owner]);
    const record = await tx.get<Record>(scope.tenantId,"pattern-drafts",digest);
    if (!record || record.actorId !== scope.actorId || record.tenantId !== scope.tenantId ||
        record.draft.digest !== digest || record.draft.sop.active !== false) throw Error("PATTERN_DRAFT_NOT_FOUND");
    const current = await ports.compiler.compile(scope.tenantId,input);
    if (current.digest !== digest || canonicalDigest(record.draft)!==canonicalDigest(current)) throw Error("PATTERN_APPROVAL_STALE");
    const sop = sopSchema.parse({...current.sop,active:false});
    await ports.assertApproved(scope,digest,approvalId);
    const publication={
      id:digest,owner:scope.owner,actorId:scope.actorId,tenantId:scope.tenantId,
      approvalId,sopId:sop.id,sopVersion:sop.version,...dependencies(current),
      procedureDigest:canonicalDigest(sop), state:"staged",authority:"none"
    };
    const existing=await tx.get(scope.owner,"sops",sop.id);
    const prior=await tx.get(scope.tenantId,"pattern-publications",digest);
    if(prior){
      if(!existing||canonicalDigest(prior)!==canonicalDigest(publication)||canonicalDigest(existing)!==canonicalDigest(sop))
        throw Error("PATTERN_PUBLICATION_CONFLICT");
    }else{
      if(existing||!await tx.insertIfAbsent(scope.owner,"sops",sop))throw Error("PATTERN_SOP_ALREADY_EXISTS");
      if(!await tx.insertIfAbsent(scope.tenantId,"pattern-publications",publication))throw Error("PATTERN_PUBLICATION_CONFLICT");
    }
    if((await ports.compiler.compile(scope.tenantId,input)).digest!==digest)throw Error("PATTERN_APPROVAL_STALE");
    await ports.assertApproved(scope,digest,approvalId);
    return {sop,digest,state:"staged" as const,authority:"none" as const};
  });
}

/** Separate activation approval binds the exact staged procedure and its
 * dependency revisions. Activation does not grant execution authority. */
export async function activateApprovedPattern(db:Store,scope:Scope,input:unknown,
  draftDigest:string,approvalId:string,ports:Ports & {bus:EventBus}) {
  if (!/^[a-f0-9]{64}$/.test(draftDigest) || !approvalId || !scope.tenantId || !scope.actorId || !scope.owner)
    throw Error("PATTERN_ACTIVATION_INVALID");
  return db.transaction(async tx=>{
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
      ["pattern-publication:"+scope.tenantId+":"+scope.owner]);
    const publication=await tx.get<Publication>(scope.tenantId,"pattern-publications",draftDigest);
    if(!publication || publication.id!==draftDigest || publication.tenantId!==scope.tenantId ||
      publication.owner!==scope.owner || publication.actorId!==scope.actorId || publication.state!=="staged" ||
      publication.approvalId===approvalId) throw Error("PATTERN_ACTIVATION_DENIED");
    const current=await ports.compiler.compile(scope.tenantId,input);
    if(current.digest!==draftDigest || current.sop.id!==publication.sopId ||
      current.sop.version!==publication.sopVersion) throw Error("PATTERN_ACTIVATION_STALE");
    const draft=await tx.get<Record>(scope.tenantId,"pattern-drafts",draftDigest);
    if(!draft||draft.tenantId!==scope.tenantId||draft.actorId!==scope.actorId||canonicalDigest(draft.draft)!==canonicalDigest(current))
      throw Error("PATTERN_DRAFT_NOT_FOUND");
    for(const [key,value] of Object.entries(dependencies(current))){
      if(canonicalDigest(publication[key as keyof Publication]??null)!==canonicalDigest(value??null))
        throw Error("PATTERN_DEPENDENCY_DRIFT");
    }
    const stored=sopSchema.parse(await tx.get(scope.owner,"sops",publication.sopId));
    if(stored.active || canonicalDigest(stored)!==publication.procedureDigest ||
      canonicalDigest(current.sop)!==publication.procedureDigest) throw Error("PATTERN_PROCEDURE_DRIFT");
    const activationDigest=canonicalDigest({purpose:"pattern-activation",scope,draftDigest,procedureDigest:publication.procedureDigest});
    await ports.assertApproved(scope,activationDigest,approvalId);
    const sop=sopSchema.parse({...stored,active:true});
    const event=await ports.bus.emit(scope.actorId,"sop.pattern.activated",
      {kind:"context",id:"pattern-publication"},
      {sopId:sop.id,sopVersion:sop.version,draftDigest,activationDigest,approvalId},
      {tenantId:scope.tenantId,actorId:scope.actorId,actorKind:"human",correlationId:"pattern:"+draftDigest,causal:{kind:"root"}});
    if(!event.id || !event.pendingCommit || event.error || event.tenantId!==scope.tenantId)
      throw Error("PATTERN_ACTIVATION_EVENT_NOT_STAGED");
    // Guard both records against concurrent writers outside the publication lock.
    // The full expected SOP is checked, and the publication must still be staged.
    const changedSop=await tx.compareAndSwap<typeof sop>(scope.owner,"sops",sop.id,stored,{active:true});
    if(!changedSop || canonicalDigest(changedSop)!==canonicalDigest(sop)) throw Error("PATTERN_PROCEDURE_CONFLICT");
    const changedPublication=await tx.compareAndSwap<Publication>(scope.tenantId,"pattern-publications",draftDigest,
      publication,{state:"active",activationApprovalId:approvalId,activationDigest,activationEventId:event.id});
    if(!changedPublication || changedPublication.state!=="active") throw Error("PATTERN_ACTIVATION_CONFLICT");
    if((await ports.compiler.compile(scope.tenantId,input)).digest!==draftDigest)throw Error("PATTERN_ACTIVATION_STALE");
    await ports.assertApproved(scope,activationDigest,approvalId);
    return {sop,activationDigest,activationEventId:event.id,authority:"none" as const};
  });
}

/** Read-only reconciliation after an uncertain transaction result.
 * A stored active flag is not sufficient: the exact SOP and committed event
 * must agree. The trusted event reader must validate the tenant and payload.
 */
export async function reconcilePatternActivation(db:Store,scope:Scope,draftDigest:string,
  authorize:(scope:Scope)=>Promise<void>,
  verifyCommittedEvent:(scope:Scope,eventId:string,expected:{draftDigest:string;activationDigest:string;approvalId:string;sopId:string;sopVersion:number})=>Promise<boolean>) {
  if (!scope.tenantId || !scope.owner || !scope.actorId || !/^[a-f0-9]{64}$/.test(draftDigest))
    throw Error("PATTERN_RECONCILIATION_INVALID");
  await authorize(scope);
  const p=await db.get<Publication & {activationDigest?:string;activationApprovalId?:string;activationEventId?:string}>(scope.tenantId,"pattern-publications",draftDigest);
  if (!p || p.id!==draftDigest || p.tenantId!==scope.tenantId || p.owner!==scope.owner || p.actorId!==scope.actorId)
    throw Error("PATTERN_PUBLICATION_NOT_FOUND");
  const raw=await db.get(scope.owner,"sops",p.sopId);
  const parsed=sopSchema.safeParse(raw);
  const uncertain=()=>({state:"uncertain" as const,authority:"none" as const});
  if (!parsed.success || parsed.data.version!==p.sopVersion ||
      canonicalDigest({...parsed.data,active:false})!==p.procedureDigest) return uncertain();
  let state:"staged"|"active";
  if (p.state==="staged" && !parsed.data.active) state="staged";
  else {
    if (p.state!=="active" || !parsed.data.active || !p.activationEventId || !p.activationDigest ||
        !p.activationApprovalId || p.activationApprovalId===p.approvalId ||
        p.activationDigest!==canonicalDigest({purpose:"pattern-activation",scope,draftDigest,procedureDigest:p.procedureDigest}))
      return uncertain();
    if (!await verifyCommittedEvent(scope,p.activationEventId,{draftDigest,activationDigest:p.activationDigest,
      approvalId:p.activationApprovalId,sopId:p.sopId,sopVersion:p.sopVersion})) return uncertain();
    state="active";
  }
  const current=await db.get(scope.tenantId,"pattern-publications",draftDigest);
  const currentSop=await db.get(scope.owner,"sops",p.sopId);
  await authorize(scope);
  if (!current || !currentSop || canonicalDigest(current)!==canonicalDigest(p) ||
      canonicalDigest(currentSop)!==canonicalDigest(raw)) return uncertain();
  return {state,authority:"none" as const};
}
