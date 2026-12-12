// BUILD_SERVICE_APPLY_V1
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

export class BuildApplier {
  constructor(
    private readonly db: Store,
    private readonly bus?: EventBus,
  ) {}

  async apply(tenantId: string, buildId: string, actor: string): Promise<ApplyResult> {
    const scope=currentTenantScope();
    if(scope&&(scope.tenantId!==tenantId||scope.actorId!==actor))throw Error("BUILD_SCOPE_MISMATCH");
    const build = await this.db.get<BuildArtifactRecord>(tenantId, "build-specs", buildId);
    if (!build) throw new Error(`Build not found: ${buildId}`);
    if (build.tenantId !== tenantId || build.id !== buildId) throw new Error("BUILD_SCOPE_MISMATCH");
    if (build.status !== "approved") throw new Error(`Build ${buildId} not approved (status=${build.status})`);
    // BUILD_APPLIER_REVIEW_FENCE_V1: no native review-bound materialization
    // capability is mounted yet. Never use an approved flag as authority.
    // Keep the existing API signature; no direct writes to SOPs, roles,
    // capability declarations or schema. Publication must be wired by the
    // kernel owner using the existing C5/C6 path, not a local approval store.
    void this.bus;
    throw Error("BUILD_REVIEW_REQUIRED");
  }
}
