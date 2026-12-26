import { digest } from "../cognition/v2/storage.ts";
import { sopSchema,extensionSopToolSchema,type SOP } from "../../../../../packages/domain/src/sop.ts";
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
    if(extensionSopToolSchema.safeParse(id).success&&!c.sopGovernedPath)throw new AppError("SOP_GOVERNED_ADAPTER_REQUIRED",409);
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
const directReadOnly=new Set(["ask_user","read_workspace","read_mail_thread","inspect_pdf","recall_memory","query_business",
  // CODE_RUN_GOVERNED_V1 - lectura del estado durable de un run ya lanzado.
  "code_await"]);
// Structural on purpose: the catalog computes the path from contracts, so this
// type cannot depend on the catalog snapshot type (cycle).
type PathEntry={capabilityId:string;requiresApproval:boolean;idempotency:string;sideEffects:readonly {kind:string;target?:string}[];executorInstalled?:boolean;risk?:string;kind?:string};
function directSopEligible(entry:PathEntry) {
  return directReadOnly.has(entry.capabilityId)&&!entry.requiresApproval&&entry.idempotency==="idempotent"&&
    entry.sideEffects.every(e=>e.kind==="read");
}
export function assertDirectSopStepSupported(entry:PathEntry) {
  if(!directSopEligible(entry))throw new AppError("SOP_GOVERNED_ADAPTER_REQUIRED",409);
}

/** First effect adapter connected to the existing runner, not the direct switch. */
// CODE_RUN_GOVERNED_V1 - adaptadores conectados al runner con claim y recibo, y
// el unico destino de escritura que cada uno puede declarar.
const governedAdapters:Record<string,string>={save_artifact:"artifacts",code_run:"code-workspace"};
export function isGovernedSopAdapter(entry:PathEntry) {
  const target=governedAdapters[entry.capabilityId];
  return target!==undefined&&!entry.requiresApproval&&entry.sideEffects.length>0&&
    entry.sideEffects.every(e=>e.kind==="write"&&e.target===target);
}

/** Only pure, low-risk, idempotent extension tools with a mounted executor.
 * Provider reads and any write remain excluded until their authority binding
 * is available; a contract declaring an effect cannot use this path. */
export function isGovernedSopRead(entry:PathEntry) {
  return extensionSopToolSchema.safeParse(entry.capabilityId).success &&
    entry.executorInstalled===true && entry.kind==="tool" && entry.risk==="low" &&
    !entry.requiresApproval && entry.idempotency==="idempotent" && entry.sideEffects.length===0;
}

/** SOP_GOVERNED_PATH_V1 - la misma decision que aplica el executor, expuesta al
 * catalogo y al compilador (C14): "sintaxis valida" no es "ejecutable". */
export function governedSopPath(entry:PathEntry):"runner"|"direct"|null {
  return isGovernedSopAdapter(entry)||isGovernedSopRead(entry)?"runner":directSopEligible(entry)?"direct":null;
}
