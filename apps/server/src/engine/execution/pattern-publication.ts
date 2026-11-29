import { digest as canonicalDigest } from "../cognition/v2/storage.ts";
import type { EventBus } from "../events/bus.ts";
import type { Store } from "../../db.ts";
import { sopSchema } from "../../../../../packages/domain/src/sop.ts";
import type { PatternCompiler } from "./pattern-compiler.ts";

type Draft = Awaited<ReturnType<PatternCompiler["compile"]>>;
type Record = {id:string;tenantId:string;actorId:string;draft:Draft};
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
    const existing = await tx.get(scope.owner,"sops",sop.id);
    if (existing) throw Error("PATTERN_SOP_ALREADY_EXISTS");
    if (!await tx.insertIfAbsent(scope.owner,"sops",sop)) throw Error("PATTERN_SOP_ALREADY_EXISTS");
    if (!await tx.insertIfAbsent(scope.tenantId,"pattern-publications",{
      id:digest,owner:scope.owner,actorId:scope.actorId,tenantId:scope.tenantId,
      approvalId,sopId:sop.id,sopVersion:sop.version,capabilityRevisions:current.capabilityRevisions, capabilityIdentities:current.capabilityIdentities,
      procedureDigest:canonicalDigest(sop), state:"staged",authority:"none"
    })) throw Error("PATTERN_PUBLICATION_CONFLICT");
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
    const publication=await tx.get<{id:string;tenantId:string;owner:string;actorId:string;approvalId:string;sopId:string;sopVersion:number;procedureDigest:string;state:string}>(scope.tenantId,"pattern-publications",draftDigest);
    if(!publication || publication.id!==draftDigest || publication.tenantId!==scope.tenantId ||
      publication.owner!==scope.owner || publication.actorId!==scope.actorId || publication.state!=="staged" ||
      publication.approvalId===approvalId) throw Error("PATTERN_ACTIVATION_DENIED");
    const current=await ports.compiler.compile(scope.tenantId,input);
    if(current.digest!==draftDigest || current.sop.id!==publication.sopId ||
      current.sop.version!==publication.sopVersion) throw Error("PATTERN_ACTIVATION_STALE");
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
    await tx.put(scope.owner,"sops",sop);
    await tx.put(scope.tenantId,"pattern-publications",{...publication,state:"active",activationApprovalId:approvalId,activationDigest,activationEventId:event.id});
    await ports.assertApproved(scope,activationDigest,approvalId);
    return {sop,activationDigest,activationEventId:event.id,authority:"none" as const};
  });
}