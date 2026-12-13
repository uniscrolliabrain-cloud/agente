// BUILD_SERVICE_APPLY_V2 — approved status alone is not authority.
import type { Store } from "../db.ts";
import { withTenantRls } from "../db-rls.ts";
import { currentTenantScope } from "../tenant-scope.ts";
import { readCompanySchema, writeCompanySchema } from "./business/company-schema-store.ts";
import type { EventBus } from "./events/index.ts";
import { canonical, sha256 } from "../../../../packages/domain/src/actors/compiler.ts";
import { sopSchema } from "../../../../packages/domain/src/sop.ts";
import { capabilityContractSchema } from "../../../../packages/domain/src/capability.ts";
import { agentRoleSchema } from "../../../../packages/domain/src/agent.ts";
import { runtimeViewSpecSchema } from "../../../../packages/domain/src/views.ts";
import { businessSchemaSchema } from "../../../../packages/domain/src/business.ts";

export interface BuildArtifactRecord {
  id: string;
  tenantId: string;
  owner: string;
  kind: "sop" | "capability" | "view" | "role" | "schema";
  status: "queued" | "running" | "ready_for_review" | "approved" | "applied" | "failed" | "escalated";
  payload: Record<string, unknown>;
  approvalId?: string;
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
export interface BuildApprovalScope {
  tenantId: string;
  owner: string;
  actor: string;
  approvalId: string;
  digest: string;
}
export interface BuildApprovalPort {
  // Trusted composition only: verify formal approval, fresh actor authority,
  // expiry and exact digest in the caller's transaction. No client boolean.
  assertApproved(scope: BuildApprovalScope, tx: Store): Promise<void>;
}
export function buildApprovalPayload(build: BuildArtifactRecord) {
  return { purpose: "build-apply", tenantId: build.tenantId, owner: build.owner,
    buildId: build.id, kind: build.kind, payload: build.payload };
}
export function buildDigest(build: BuildArtifactRecord): string {
  return sha256(canonical(buildApprovalPayload(build)));
}
const kinds = { sop: "sops", capability: "capability-declarations", view: "view-declarations",
  role: "agent-roles", schema: "business-schemas" } as const;

/** Id fijo del registro de esquema de empresa (no es un tenant). */
const SCHEMA_RECORD = { id: "default" } as const;

export function validateBuildArtifact(build: BuildArtifactRecord) {
  const raw = build.payload;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error("BUILD_PAYLOAD_INVALID");
  if (raw.tenantId !== undefined && raw.tenantId !== build.tenantId) throw Error("BUILD_SCOPE_MISMATCH");
  if (raw.owner !== undefined && raw.owner !== build.owner) throw Error("BUILD_OWNER_MISMATCH");
  const target = raw.id ?? (build.kind === "schema" ? SCHEMA_RECORD.id : build.id);
  if (typeof target !== "string" || !target.trim() || target.length > 200 || target.trim() !== target)
    throw Error("BUILD_TARGET_INVALID");
  const input = { ...raw, id: target };
  switch (build.kind) {
    case "sop": {
      // Defaults must not turn a publication into activation.
      if (raw.active === true) throw Error("BUILD_ACTIVATION_REQUIRES_GOVERNANCE");
      const sop = sopSchema.parse({ ...input, active: false, createdAt: raw.createdAt ?? build.createdAt,
        updatedAt: raw.updatedAt ?? build.updatedAt });
      if (sop.steps.some(step => !sop.allowedTools.includes(step.tool))) throw Error("BUILD_SOP_TOOL_DENIED");
      return { ...sop, active: false };
    }
    case "role":
      if (raw.active === true) throw Error("BUILD_ACTIVATION_REQUIRES_GOVERNANCE");
      return { ...agentRoleSchema.parse({ ...input, active: false }), active: false };
    case "capability":
      return { ...capabilityContractSchema.parse(input), active: false };
    case "view":
      return { ...runtimeViewSpecSchema.parse(input), id: target };
    case "schema": {
      if (target !== SCHEMA_RECORD.id) throw Error("BUILD_SCHEMA_SCOPE_MISMATCH");
      const schema = businessSchemaSchema.parse(raw);
      const types = new Set(schema.entities.map(entity => entity.type));
      if (types.size !== schema.entities.length ||
          new Set(schema.relations.map(relation => relation.type)).size !== schema.relations.length ||
          schema.relations.some(relation => !types.has(relation.from) || !types.has(relation.to)))
        throw Error("BUILD_SCHEMA_REFERENCE_INVALID");
      return { ...schema, id: target, tenantId: build.tenantId };
    }
    default: throw Error("BUILD_KIND_INVALID");
  }
}

interface BuildReceipt extends ApplyResult {
  id: string;
  tenantId: string;
  approvalId: string;
  digest: string;
  artifactDigest: string;
  eventId: string;
}

// BUILD_SERVICE_APPLY_V1 - aplica builds publicados al registro de la empresa.
export class BuildApplier {
  constructor(
    private readonly db: Store,
    private readonly bus?: EventBus,
    private readonly approval?: BuildApprovalPort,
  ) {}

  async apply(tenantId: string, buildId: string, actor: string): Promise<ApplyResult> {
    const scope = currentTenantScope();
    if (!tenantId || tenantId === "system" || tenantId.includes(":") || !actor ||
        (scope && (scope.tenantId !== tenantId || scope.actorId !== actor))) throw Error("BUILD_SCOPE_MISMATCH");
    const approval = this.approval;
    const bus = this.bus;
    if (!approval) throw Error("BUILD_APPROVAL_PORT_REQUIRED");
    if (!bus || !bus.usesTransactionStore(this.db)) throw Error("BUILD_EVENT_TRANSACTION_REQUIRED");
    // Match the native build writer's tenant-keyed legacy partition when RLS is off.
    // RLS requires an explicit physical key; migration of legacy rows belongs to AG5.
    const partition = this.db.recordsRls ? tenantId + ":" + tenantId : tenantId;
    return withTenantRls(this.db, tenantId, () => this.db.transaction(async tx => {
      await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", ["build-apply:" + tenantId]);
      const build = await tx.get<BuildArtifactRecord>(partition, "build-specs", buildId);
      if (!build || build.tenantId !== tenantId || build.id !== buildId || !build.owner)
        throw Error("BUILD_SCOPE_MISMATCH");
      if (!build.approvalId || !["approved", "applied"].includes(build.status)) throw Error("BUILD_NOT_APPROVED");
      const digest = buildDigest(build);
      const grant = { tenantId, owner: build.owner, actor, approvalId: build.approvalId, digest };
      await approval.assertApproved(grant, tx);
      const artifact = validateBuildArtifact(build);
      const target = artifact.id;
      const artifactDigest = sha256(canonical(artifact));
      const receipt = await tx.get<BuildReceipt>(partition, "build-apply-receipts", buildId);
      const readTarget = () => build.kind === "schema"
        ? readCompanySchema(tx, tenantId) : tx.get(partition, kinds[build.kind], target);
      if (receipt) {
        if (build.status !== "applied" || receipt.id !== buildId || receipt.buildId !== buildId ||
            receipt.tenantId !== tenantId || receipt.approvalId !== grant.approvalId ||
            receipt.digest !== digest || receipt.artifactDigest !== artifactDigest ||
            receipt.kind !== build.kind || receipt.target !== target || !receipt.eventId ||
            sha256(canonical(await readTarget())) !== artifactDigest) throw Error("BUILD_RECEIPT_DRIFT");
        return { buildId, kind: receipt.kind, target, appliedAt: receipt.appliedAt };
      }
      if (build.status !== "approved") throw Error("BUILD_RECEIPT_MISSING");
      if (await readTarget()) throw Error("BUILD_TARGET_EXISTS");
      const appliedAt = new Date().toISOString();
      // CAS before the effect, within the same transaction. A rollback undoes both.
      const claimed = await tx.compareAndSwap<BuildArtifactRecord>(partition, "build-specs", buildId,
        { status: "approved", approvalId: grant.approvalId, updatedAt: build.updatedAt, payload: build.payload },
        { status: "applied", updatedAt: appliedAt });
      if (!claimed) throw Error("BUILD_APPLY_RACE");
      if (build.kind === "schema") {
        await writeCompanySchema(tx, tenantId, { ...artifact, id: target, tenantId });
      } else if (!await tx.insertIfAbsent(partition, kinds[build.kind], artifact)) {
        throw Error("BUILD_TARGET_EXISTS");
      }
      const event = await bus.emit(tenantId, "build.applied", { kind: "system", id: buildId },
        { buildId, kind: build.kind, target, actor, action: "build.applied" }, { tenantId });
      if (!event.id || event.tenantId !== tenantId || !event.pendingCommit || event.commitOutcome)
        throw Error("BUILD_EVENT_NOT_STAGED");
      await approval.assertApproved(grant, tx);
      const result = { buildId, kind: build.kind, target, appliedAt };
      if (!await tx.insertIfAbsent<BuildReceipt>(partition, "build-apply-receipts",
        { ...result, id: buildId, tenantId, approvalId: grant.approvalId, digest, artifactDigest, eventId: event.id }))
        throw Error("BUILD_RECEIPT_RACE");
      return result;
    }));
  }
}
