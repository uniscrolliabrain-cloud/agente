// BUILD_SERVICE_APPLY_V1
import { readCompanySchema } from "./business/company-schema-store.ts";
import { withTenantRls } from "../db-rls.ts";
import type { Store } from "../db.ts";
import { normalizeCompanySchema } from "./business/company-schema-normalization.ts";
import { digest } from "./authority/gate.ts";
import { sopSchema } from "../../../../packages/domain/src/sop.ts";
import { capabilityContractSchema } from "../../../../packages/domain/src/capability.ts";
import { agentRoleSchema } from "../../../../packages/domain/src/agent.ts";
import { viewSpecSchema } from "../../../../packages/domain/src/workspace-spec.ts";
import { procedureSchema } from "../../../../packages/domain/src/kernel-contracts.ts";
import { currentTenantScope } from "../tenant-scope.ts";
import type { EventBus } from "./events/index.ts";

export interface BuildArtifactRecord {
  id: string;
  tenantId: string;
  owner: string;
  kind: "sop" | "capability" | "view" | "role" | "schema";
  status: "queued" | "running" | "ready_for_review" | "approved" | "applied" | "failed" | "escalated";
  payload: Record<string, unknown>;
  tests?: unknown[];
  logs?: string[];
  iterations?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApplyResult {
  buildId: string;
  kind: string;
  target: string;
  appliedAt: string;
}

/** Pure plan validation; never a grant or publication receipt. */
export function previewBuildArtifact(build: BuildArtifactRecord, tenantId:string) {
  if (!tenantId || tenantId === "system" || tenantId.includes(":") || build.tenantId !== tenantId || !build.id || !build.owner)
    throw Error("BUILD_SCOPE_MISMATCH");
  const raw=build.payload;
  if (!raw || typeof raw!=="object" || Array.isArray(raw)) throw Error("BUILD_PAYLOAD_INVALID");
  if (raw.tenantId!==undefined && raw.tenantId!==tenantId) throw Error("BUILD_SCOPE_MISMATCH");
  let payload: {id:string};
  switch(build.kind){
    case "schema":
      if(raw.id!=="default" || raw.tenantId!==tenantId) throw Error("BUILD_SCHEMA_SCOPE_MISMATCH");
      payload=normalizeCompanySchema(raw,tenantId);break;
    case "sop":
      // Never translate historical templates or grant execution here.
      payload=raw.schemaVersion===2?procedureSchema.parse(raw):sopSchema.parse(raw);break;
    case "capability": payload=capabilityContractSchema.parse(raw);break;
    case "role": payload=agentRoleSchema.parse(raw);break;
    case "view": {
      const view=viewSpecSchema.parse(raw);
      if(view.dataSource?.some(source=>source.tenantId!==tenantId))throw Error("BUILD_VIEW_SCOPE_MISMATCH");
      payload=view;break;
    }
    default: throw Error("BUILD_KIND_INVALID");
  }
  // Digest includes raw content (including fields normalized away), identity and kind.
  const plan={tenantId,buildId:build.id,owner:build.owner,kind:build.kind,target:payload.id,payloadDigest:digest(raw),authority:"none" as const};
  return {...plan,digest:digest(plan),installable:false as const};
}

/** Trusted composition port: implementation must consume the native kernel
 * review and verify current membership, exact request, expiry and revocation.
 * No implementation is installed by default. Never construct from HTTP data. */
export interface BuildReviewPort {
  assertApproved(tx:Store, input:{tenantId:string;actorId:string;buildId:string;planDigest:string;baseDigest:string;reviewId:string}):Promise<void>;
}
export type ReviewedBuildRequest={reviewId:string;planDigest:string;baseDigest:string};
export class BuildApplier {
  constructor(
    private readonly db: Store,
    private readonly bus?: EventBus,
    private readonly review?: BuildReviewPort,
  ) {}

  async apply(tenantId: string, buildId: string, actor: string, reviewed?:ReviewedBuildRequest): Promise<ApplyResult> {
    const scope=currentTenantScope();
    if(scope&&(scope.tenantId!==tenantId||scope.actorId!==actor))throw Error("BUILD_SCOPE_MISMATCH");
    const build = await this.db.get<BuildArtifactRecord>(tenantId, "build-specs", buildId);
    if (!build) throw new Error(`Build not found: ${buildId}`);
    if (build.tenantId !== tenantId || build.id !== buildId) throw new Error("BUILD_SCOPE_MISMATCH");
    if (build.status !== "approved") throw new Error(`Build ${buildId} not approved (status=${build.status})`);
    if(!this.review || !reviewed)throw Error("BUILD_REVIEW_REQUIRED");
    // Only the schema materializer has an existing canonical storage adapter.
    // Other kinds remain denied until their native publication ports are wired.
    if(build.kind!=="schema")throw Error("BUILD_NATIVE_PUBLICATION_REQUIRED");
    if(!scope || !this.bus || !this.bus.usesTransactionStore(this.db))throw Error("BUILD_TRANSACTION_CONTEXT_REQUIRED");
    if(!reviewed.reviewId || !/^[a-f0-9]{64}$/.test(reviewed.planDigest) || !/^[a-f0-9]{64}$/.test(reviewed.baseDigest))throw Error("BUILD_REVIEW_INVALID");
    const request={...reviewed,tenantId,actorId:actor,buildId};
    return withTenantRls(this.db,tenantId,()=>this.db.transaction(async tx=>{
      // Serialize schema publications; the build row is locked by the CAS below.
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",["company-schema:"+tenantId]);
      const current=await tx.get<BuildArtifactRecord>(tenantId,"build-specs",buildId);
      if(!current || current.id!==buildId || current.tenantId!==tenantId || current.kind!=="schema" || current.status!=="approved")throw Error("BUILD_CHANGED");
      const plan=previewBuildArtifact(current,tenantId);
      if(plan.digest!==request.planDigest)throw Error("BUILD_PLAN_CHANGED");
      const prior=await readCompanySchema(tx,tenantId);
      if(digest(prior)!==request.baseDigest)throw Error("BUILD_BASE_CHANGED");
      await this.review!.assertApproved(tx,request);
      const at=new Date().toISOString();
      const claimed=await tx.compareAndSwap(tenantId,"build-specs",buildId,{status:"approved",updatedAt:current.updatedAt,payload:current.payload},{status:"applied",updatedAt:at});
      if(!claimed)throw Error("BUILD_CHANGED");
      // Re-read exact bytes after CAS (JSONB containment is not equality).
      const locked=await tx.get<BuildArtifactRecord>(tenantId,"build-specs",buildId);
      if(!locked || previewBuildArtifact(locked,tenantId).digest!==plan.digest)throw Error("BUILD_PLAN_CHANGED");
      // Do not overwrite an existing schema: existing admin writers do not
      // share the advisory lock. Adoption/update needs a canonical CAS port.
      if(prior!==null)throw Error("BUILD_SCHEMA_UPDATE_REQUIRES_CAS");
      const payload=normalizeCompanySchema(current.payload,tenantId);
      const inserted=await tx.insertIfAbsent(tenantId+":"+tenantId,"business-schemas",payload);
      if(!inserted)throw Error("BUILD_BASE_CHANGED");
      const event=await this.bus!.emit(actor,"build.applied",{kind:"system",id:buildId},{buildId,kind:current.kind,target:plan.target,actor},{tenantId,actorId:actor,actorKind:"human",correlationId:"build:"+buildId,causal:{kind:"root"}});
      if(!event.id||!event.pendingCommit||event.error||event.tenantId!==tenantId)throw Error("BUILD_EVENT_NOT_STAGED");
      await this.review!.assertApproved(tx,request);
      const receipt={id:buildId,tenantId,actorId:actor,reviewId:request.reviewId,planDigest:plan.digest,baseDigest:request.baseDigest,eventId:event.id,kind:current.kind,target:plan.target,appliedAt:at};
      if(!await tx.insertIfAbsent(tenantId,"build-receipts",receipt))throw Error("BUILD_RECEIPT_CONFLICT");
      return {buildId,kind:current.kind,target:plan.target,appliedAt:at};
    }));
  }
}
