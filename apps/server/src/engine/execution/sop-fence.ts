import { digest } from "../cognition/v2/storage.ts";
import { sopSchema,type SOP } from "../../../../../packages/domain/src/sop.ts";
import type { PatternCatalog } from "./pattern-catalog.ts";
import { AppError } from "../../errors.ts";

type Snapshot=Awaited<ReturnType<PatternCatalog["snapshot"]>>;
type Entry=Snapshot["entries"][number];
export function sopCapabilityFence(sop:SOP,snapshot:Snapshot) {
  const ids=[...new Set(sop.steps.map(s=>s.tool))].sort();
  const entries=new Map(snapshot.entries.map(c=>[c.capabilityId,c]));
  const capabilityDigests=ids.map(id=>{
    const c=entries.get(id);
    if(!c||!c.sopCompatible||!sop.allowedTools.includes(id))throw new AppError("SOP_CAPABILITY_UNAVAILABLE",409);
    return [id,c.contractDigest];
  });
  return {bundleRevision:snapshot.bundleRevision,publicationDigest:snapshot.publicationDigest,capabilityDigests};
}
export function assertSopFence(expected:ReturnType<typeof sopCapabilityFence>,actual:ReturnType<typeof sopCapabilityFence>) {
  if(digest(expected)!==digest(actual))throw new AppError("SOP_CAPABILITY_REVISION_CHANGED",409);
}
export function assertPatternProcedure(publication:unknown,scope:{tenantId:string;owner:string;sopId:string},sop:SOP,
  fence:ReturnType<typeof sopCapabilityFence>) {
  const p=publication as Record<string,unknown>|null;
  if(!p||p.tenantId!==scope.tenantId||p.owner!==scope.owner||p.sopId!==scope.sopId||
    p.state!=="active"||p.authority!=="none"||typeof p.activationApprovalId!=="string"||!p.activationApprovalId||
    p.activationApprovalId===p.approvalId||typeof p.activationEventId!=="string"||!p.activationEventId||
    typeof p.activationDigest!=="string"||!/^[a-f0-9]{64}$/.test(p.activationDigest)||
    p.sopVersion!==sop.version||p.procedureDigest!==digest(sopSchema.parse({...sop,active:false}))||
    digest(p.capabilityDigests??null)!==digest(fence.capabilityDigests)||
    p.bundleRevision!==fence.bundleRevision||p.publicationDigest!==fence.publicationDigest)
    throw new AppError("SOP_PATTERN_PUBLICATION_STALE",409);
}
/** Direct legacy switch has no general durable effect-claim contract. Until
 * an adapter is routed through that boundary only explicitly read-only or
 * interaction tools may run on this governed path. */
const directReadOnly=new Set(["ask_user","read_workspace","read_mail_thread","inspect_pdf","recall_memory","query_business"]);
export function assertDirectSopStepSupported(entry:Entry) {
  if(!directReadOnly.has(entry.capabilityId)||entry.requiresApproval||entry.idempotency!=="idempotent"||
    entry.sideEffects.some(e=>e.kind!=="read"))
    throw new AppError("SOP_GOVERNED_ADAPTER_REQUIRED",409);
}

/** First effect adapter connected to the existing runner, not the direct switch. */
export function isGovernedSopAdapter(entry:Entry) {
  return entry.capabilityId==="save_artifact"&&!entry.requiresApproval&&entry.sideEffects.length>0&&
    entry.sideEffects.every(e=>e.kind==="write"&&e.target==="artifacts");
}
