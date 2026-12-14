// AUTHORITY_GATE_V1 (C5) - la puerta unica del kernel (DISENO-KERNEL §2, pieza 4).
//
// Decide propuestas C4 y nunca ejecuta: si permite, encola una tarea durable que
// ejecuta el runtime. No conoce clientes ni proveedores: todo lo concreto llega
// por los puertos (objetivo resuelto, reglas, actores, tareas) y por los datos.
// Ids deterministas: repetir una propuesta reproduce la misma decision, revision
// y tarea aunque dos peticiones compitan.
import { createHash } from "node:crypto";
import { AppError } from "../../errors.ts";
import { operationProposalSchema, type AuthorityDecision, type OperationProposal, type OperationTarget } from "../../../../../packages/domain/src/operation-proposal.ts";
import type { AuthorityPort } from "./contract.ts";
import type { PolicyContext } from "../authz/pdp.ts";
import { evaluateAuthority, type Risk } from "./policy.ts";
import { defaultAuthorityRules } from "./defaults.ts";

export const KERNEL_OWNER = "kernel";
const REVIEW_TTL_MS = 24 * 60 * 60 * 1000;

/** Objetivo instalado y publicado, resuelto por el registro de la empresa. */
export interface ResolvedTarget {
  kind: "capability" | "sop";
  id: string;
  /** Digest del contrato o de la definicion publicada: se fija en la decision. */
  digest: string;
  tags: string[];
  risk: Risk;
  effects: string[];
  requiresApproval: boolean;
  /** Operacion ligada a la aprobacion (`kind` del registro de revision). */
  operation: string;
  /** Procedimiento v2 (datos) y digest de cada contrato que usa, si el objetivo es un proceso. */
  procedure?: import("../../../../../packages/domain/src/kernel-contracts.ts").Procedure;
  digests?: Record<string, string>;
  /** Capacidades del objetivo sin efectos ni aprobacion (se leen sin claim). */
  reads?: string[];
}
/** Trusted host identity only; never supplied by a proposal, LLM or package payload. */
export interface ReviewConnection {
  provider: string;
  account: string;
  connectionId: string;
  connectionGeneration: string;
}
export interface ReviewConnectionRequest {
  tenantId: string;
  principal: string;
  target: ResolvedTarget;
  input: Record<string, unknown>;
}
export interface ReviewBindingV1 {
  version: 1;
  purpose: "operation.execute";
  tenantId: string;
  actorId: string;
  principal: string;
  roleId: string;
  expiresAt: string;
  connection: ReviewConnection | null;
}
export interface PendingReviewView {
  id: string;
  proposalId: string;
  tenantId: string;
  revision: string;
  expiresAt: string;
  status: "awaiting_review";
  content: {
    capabilityId: string;
    operation: string;
    roleId: string;
    principal: string;
    inputDigest: string;
    purpose: "operation.execute";
    connection: ReviewConnection | null;
    payloadAvailable: false;
  };
}
export interface ReviewCursor { updatedAt: string; id: string }
export interface ReleasedReviewRequest {
  tenantId: string; principal: string; roleId: string; taskId: string; reviewId: string;
  decisionId: string; input?: unknown; capabilityId?: string; stepId?: string;
}
export interface GateTask { taskId: string }
export interface GatePorts {
  /** Host-side resolver must select the exact provider/account for this scoped operation.
   * Missing, ambiguous, revoked or unversioned connections return null. */
  resolveReviewConnection?(request: ReviewConnectionRequest): Promise<ReviewConnection | null>;
  resolveTarget(tenantId: string, owner: string, target: OperationTarget): Promise<ResolvedTarget | null>;
  validateInput(tenantId: string, target: ResolvedTarget, input: Record<string, unknown>): Promise<boolean>;
  /** Miembro activo de la empresa y sus roles; null si no lo es. */
  member(tenantId: string, actorId: string): Promise<{ roles: string[]; canApprove: boolean } | null>;
  executorRole(tenantId: string, roleId: string, target: ResolvedTarget): Promise<boolean>;
  slowProposalCurrent?(proposal: OperationProposal): Promise<boolean>;
  slowTargets?(tenantId: string): Promise<ResolvedTarget[]>;
  rules(tenantId: string): Promise<unknown[]>;
  /** Disparador activo que coincide con la propuesta; devuelve su principal. */
  trigger(tenantId: string, triggerId: string, target: OperationTarget): Promise<{ principal?: string } | null>;
  store: {
    transaction<T>(work: () => Promise<T>): Promise<T>;
    listPaged?<T>(owner: string, kind: string, options: { limit: number; cursorUpdatedAt?: string; cursorId?: string }): Promise<{data:T;updatedAt:string}[]>;
    get<T>(owner: string, kind: string, id: string): Promise<T | null>;
    insertIfAbsent<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T | null>;
    compareAndSwap<T>(owner: string, kind: string, id: string, expected: Record<string, unknown>, patch: Record<string, unknown>): Promise<T | null>;
  };
  /** Encola la tarea durable. `held`: no arranca hasta `release`. Idempotente por `key`. */
  enqueue(req: { key: string; tenantId: string; owner: string; roleId: string; target: ResolvedTarget;
    proposal: OperationProposal; held: boolean }): Promise<GateTask>;
  /** Suelta la tarea retenida y le liga la aprobacion. */
  release(owner: string, taskId: string, approvalId: string): Promise<void>;
  audit(tenantId: string, event: string, data: Record<string, unknown>): Promise<void>;
  now(): Date;
}

interface DecisionRecord {
  id: string; tenantId: string; owner: string; requestDigest: string; proposalId: string;
  proposerKind?: OperationProposal["proposer"]["kind"];
  target: ResolvedTarget; roleId?: string; status: AuthorityDecision["status"];
  reviewBinding?: ReviewBindingV1;
  reviewId?: string; revision?: string; taskId?: string; releasedAt?: string | null; reason?: string; ruleIds: string[];
}
interface ReviewRecord {
  id: string; tenantId: string; status: string; kind: string; capabilityId: string; data: unknown;
  hash: string; revision: string; principal: string; expiresAt: string; title: string;
  operationDecisionId: string; taskId?: string; approvedBy?: string; decidedAt?: string;
  reviewBinding?: ReviewBindingV1;
  connectionProvider?: string; connectionAccount?: string;
  connectionId?: string; connectionGeneration?: string;
}

export const digest = (value: unknown) => createHash("sha256").update(canonical(value)).digest("hex");
function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  return `{${Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
}

/** Only direct capability reviews bind one external account. Composed steps
 * require their own contract and must not inherit a parent review. */
function needsConnection(target: ResolvedTarget): boolean {
  return target.kind === "capability" && target.effects.includes("external_write");
}
function validConnection(value: ReviewConnection | null | undefined): value is ReviewConnection {
  return !!value && [value.provider, value.account, value.connectionId, value.connectionGeneration]
    .every(v => typeof v === "string" && v.length <= 512 && v.trim().length > 0 && v === v.trim());
}
function revisionFor(record: Pick<DecisionRecord,"id"|"requestDigest"|"owner"|"roleId">,
  target: ResolvedTarget, input: unknown, binding?: ReviewBindingV1): string {
  return digest({ decisionId: record.id, requestDigest: record.requestDigest, principal: record.owner,
    target, input, roleId: record.roleId, ...(binding ? { reviewBinding: binding } : {}) });
}
function flatConnection(binding: ReviewBindingV1) {
  const c = binding.connection;
  return c ? {connectionProvider:c.provider, connectionAccount:c.account,
    connectionId:c.connectionId, connectionGeneration:c.connectionGeneration} : {};
}
/** Recompute the review from durable proposal and decision, not caller fields. */
function reviewMatches(record: DecisionRecord, review: ReviewRecord, target: ResolvedTarget,
  proposal: OperationProposal): boolean {
  const binding = record.reviewBinding;
  if (review.id !== record.reviewId || review.tenantId !== record.tenantId ||
      review.principal !== record.owner || review.operationDecisionId !== record.id ||
      review.kind !== target.operation || review.capabilityId !== target.id ||
      review.hash !== record.revision || review.revision !== record.revision ||
      digest(review.data) !== digest(proposal.input)) return false;
  if (binding) {
    if (binding.version !== 1 || binding.purpose !== "operation.execute" ||
        binding.tenantId !== record.tenantId || binding.principal !== record.owner ||
        binding.roleId !== record.roleId || binding.expiresAt !== review.expiresAt ||
        typeof binding.actorId !== "string" || !binding.actorId ||
        (proposal.proposer.kind !== "system" && binding.actorId !== proposal.proposer.actorId) ||
        digest(review.reviewBinding) !== digest(binding) ||
        (needsConnection(target) ? !validConnection(binding.connection) : binding.connection !== null))
      return false;
    const c = binding.connection;
    if (review.connectionProvider !== c?.provider || review.connectionAccount !== c?.account ||
        review.connectionId !== c?.connectionId || review.connectionGeneration !== c?.connectionGeneration)
      return false;
  } else {
    // Older external reviews must be renewed; never attach a new account
    // to an already reviewed hash. Legacy local reviews keep their old hash.
    if (needsConnection(target) || review.reviewBinding || review.connectionId ||
        review.connectionGeneration || review.connectionProvider || review.connectionAccount) return false;
  }
  return revisionFor(record, target, proposal.input, binding) === record.revision;
}

export class AuthorityGate implements AuthorityPort {
  constructor(private readonly ports: GatePorts) {}

  private async requireReviewReader(ctx: PolicyContext): Promise<void> {
    if (ctx.actor.kind !== "human" || ctx.actor.active !== true ||
        ctx.actor.tenantId !== ctx.tenantId || ctx.actor.id !== ctx.actor.userId ||
        !(await this.ports.member(ctx.tenantId, ctx.actor.id))?.canApprove)
      throw new AppError("REVIEW_APPROVER_DENIED",403);
  }

  private async readPendingReview(ctx: PolicyContext, reviewId: string): Promise<PendingReviewView | null> {
    const p = this.ports;
    const pointer = await p.store.get<{id:string;decisionId:string;owner:string}>(KERNEL_OWNER,"operation-reviews",reviewId);
    if (!pointer || pointer.id !== reviewId) return null;
    const record = await p.store.get<DecisionRecord>(KERNEL_OWNER,"operation-decisions",pointer.decisionId);
    if (!record || record.tenantId !== ctx.tenantId || record.owner !== pointer.owner ||
        record.reviewId !== reviewId || record.status !== "pending_approval" || !record.roleId) return null;
    const review = await p.store.get<ReviewRecord>(pointer.owner,"actions",reviewId);
    if (!review || review.status !== "awaiting_review" || !Number.isFinite(Date.parse(review.expiresAt)) ||
        Date.parse(review.expiresAt) <= p.now().getTime()) return null;
    const raw = await p.store.get<{proposal:unknown}>(KERNEL_OWNER,"operation-proposals",record.id);
    const parsed = operationProposalSchema.safeParse(raw?.proposal);
    if (!parsed.success) return null;
    const proposal = parsed.data;
    const {createdAt:_created,...request} = proposal;
    if (proposal.tenantId !== record.tenantId || digest(request) !== record.requestDigest ||
        proposal.executorRoleId !== record.roleId || !reviewMatches(record,review,record.target,proposal)) return null;
    const target = await p.resolveTarget(ctx.tenantId,record.owner,proposal.target);
    if (!target || digest(target) !== digest(record.target) ||
        !await p.member(ctx.tenantId,record.owner) || !await p.executorRole(ctx.tenantId,record.roleId,target)) return null;
    if (needsConnection(target)) {
      const current = await p.resolveReviewConnection?.({tenantId:record.tenantId,principal:record.owner,target,input:proposal.input});
      if (!validConnection(current) || digest(current) !== digest(record.reviewBinding?.connection)) return null;
    }
    // Read projection carries exact revision and account metadata, never arbitrary
    // inputs, credentials or rationale. A typed payload view is a separate contract.
    return {id:review.id,proposalId:record.proposalId,tenantId:record.tenantId,
      revision:review.revision,expiresAt:review.expiresAt,status:"awaiting_review",
      content:{capabilityId:review.capabilityId,operation:review.kind,roleId:record.roleId,
        principal:record.owner,inputDigest:digest(proposal.input),purpose:"operation.execute",
        connection:record.reviewBinding?.connection ?? null,payloadAvailable:false}};
  }

  async pendingReview(ctx: PolicyContext, reviewId: string): Promise<PendingReviewView> {
    await this.requireReviewReader(ctx);
    const result = await this.readPendingReview(ctx,reviewId);
    await this.requireReviewReader(ctx);
    if (!result) throw new AppError("Review not found",404);
    return result;
  }

  async pendingReviews(ctx: PolicyContext, limit: number, cursor?: ReviewCursor) {
    await this.requireReviewReader(ctx);
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100)
      throw new AppError("REVIEW_LIMIT_INVALID",422);
    const p = this.ports;
    if (!p.store.listPaged) throw new AppError("REVIEWS_UNAVAILABLE",503);
    // KERNEL_OWNER is resolved by TenantScopedStore under the authenticated
    // tenant scope. Cursor follows the index, not the filtered DTO array.
    const rows = await p.store.listPaged<{id:string;decisionId:string;owner:string}>(KERNEL_OWNER,"operation-reviews",
      {limit:limit+1,...(cursor?{cursorUpdatedAt:cursor.updatedAt,cursorId:cursor.id}:{})});
    const items: PendingReviewView[] = [];
    for (const {data} of rows.slice(0,limit)) {
      const review = await this.readPendingReview(ctx,data.id);
      if (review) items.push(review);
    }
    await this.requireReviewReader(ctx);
    const last = rows[Math.min(limit,rows.length)-1];
    return {items,nextCursor:rows.length>limit&&last?{updatedAt:last.updatedAt,id:last.data.id}:null};
  }

  /** Shared release/dispatch guard. Re-read all durable evidence and live
   * authority; a released task is not a permanent grant. No effect here. */
  async assertReleasedReview(req: ReleasedReviewRequest): Promise<ReviewConnection | null> {
    const p = this.ports;
    const record = await p.store.get<DecisionRecord>(KERNEL_OWNER,"operation-decisions",req.decisionId);
    const review = await p.store.get<ReviewRecord>(req.principal,"actions",req.reviewId);
    const pointer = await p.store.get<{id:string;decisionId:string;owner:string}>(KERNEL_OWNER,"operation-reviews",req.reviewId);
    if (!record || !review || !pointer || pointer.id !== req.reviewId ||
        pointer.decisionId !== req.decisionId || pointer.owner !== req.principal ||
        record.id !== req.decisionId || record.status !== "accepted" || record.taskId !== req.taskId ||
        record.tenantId !== req.tenantId || record.owner !== req.principal || record.roleId !== req.roleId ||
        record.reviewId !== req.reviewId || review.taskId !== req.taskId ||
        !["executing","succeeded"].includes(review.status))
      throw new AppError("OPERATION_REVIEW_BINDING_MISMATCH",409);
    const row = await p.store.get<{proposal:unknown}>(KERNEL_OWNER,"operation-proposals",record.id);
    const parsed = operationProposalSchema.safeParse(row?.proposal);
    if (!parsed.success) throw new AppError("PROPOSAL_MISSING",409);
    const proposal = parsed.data;
    const {createdAt:_created,...request} = proposal;
    const target = await p.resolveTarget(req.tenantId,req.principal,proposal.target);
    if (!target || digest(target) !== digest(record.target) || proposal.id !== record.proposalId ||
        proposal.tenantId !== req.tenantId || proposal.executorRoleId !== req.roleId ||
        digest(request) !== record.requestDigest || !reviewMatches(record,review,target,proposal) ||
        (req.input !== undefined && digest(req.input) !== digest(proposal.input)))
      throw new AppError("APPROVAL_BINDING_CHANGED",409);
    // A direct capability review is a single reviewed effect. It cannot
    // authorize a different capability or a second claim under another step.
    if (req.capabilityId !== undefined &&
        (target.kind !== "capability" || target.id !== req.capabilityId || req.stepId !== "run"))
      throw new AppError("REVIEW_STEP_BINDING_MISMATCH",409);
    const now = p.now().getTime();
    const expires = Date.parse(review.expiresAt), decided = Date.parse(review.decidedAt ?? "");
    if (!Number.isFinite(expires) || !Number.isFinite(decided) || decided >= expires ||
        decided > now || expires <= now)
      throw new AppError("REVIEW_EXPIRED",409);
    if (!review.approvedBy || !(await p.member(req.tenantId,review.approvedBy))?.canApprove)
      throw new AppError("REVIEW_APPROVER_DENIED",403);
    const member = await p.member(req.tenantId,req.principal);
    if (!member || !await p.executorRole(req.tenantId,req.roleId,target) ||
        !await p.validateInput(req.tenantId,target,proposal.input))
      throw new AppError("OPERATION_AUTHORITY_REVOKED",403);
    if (proposal.proposer.kind === "system") {
      const trigger = await p.trigger(req.tenantId,proposal.proposer.triggerId,proposal.target);
      if (trigger?.principal !== req.principal) throw new AppError("TRIGGER_CHANGED",409);
    } else {
      if (proposal.proposer.actorId !== req.principal) throw new AppError("PROPOSER_MISMATCH",409);
      if (proposal.proposer.kind === "slow" && !await p.slowProposalCurrent?.(proposal))
        throw new AppError("SLOW_PROVENANCE_DENIED",409);
    }
    const rules = await p.rules(req.tenantId);
    const verdict = evaluateAuthority(rules.length ? rules : defaultAuthorityRules(req.tenantId),{
      tenantId:req.tenantId,proposer:proposal.proposer.kind,actorId:req.principal,roles:member.roles,
      triggerId:proposal.proposer.kind === "system" ? proposal.proposer.triggerId : undefined,
      target:{kind:target.kind,id:target.id,tags:target.tags,risk:target.risk,effects:target.effects}
    });
    if (verdict.effect === "deny") throw new AppError("POLICY_DENIED",403);
    let connection: ReviewConnection | null = null;
    if (needsConnection(target)) {
      const current = await p.resolveReviewConnection?.({tenantId:req.tenantId,principal:req.principal,target,input:proposal.input});
      if (!validConnection(current) || digest(current) !== digest(record.reviewBinding?.connection))
        throw new AppError("REVIEW_CONNECTION_CHANGED",409);
      connection = current;
    }
    // Reject concurrent changes during asynchronous verification.
    if (digest(await p.store.get(KERNEL_OWNER,"operation-decisions",record.id)) !== digest(record) ||
        digest(await p.store.get(req.principal,"actions",review.id)) !== digest(review) ||
        p.now().getTime() >= expires)
      throw new AppError("APPROVAL_CHANGED_BEFORE_DISPATCH",409);
    return connection;
  }

  async slowCatalog(tenantId: string, actorId: string, roleId: string) {
    const p = this.ports;
    const member = await p.member(tenantId, actorId);
    if (!member || !p.slowTargets) return [];
    const stored = await p.rules(tenantId);
    const rules = stored.length ? stored : defaultAuthorityRules(tenantId);
    const targets = await p.slowTargets(tenantId);
    const catalog: { id: string; contractDigest: string }[] = [];
    for (const target of targets) {
      if (!await p.executorRole(tenantId, roleId, target)) continue;
      const verdict = evaluateAuthority(rules, { tenantId, proposer: "slow", actorId, roles: member.roles,
        target: { kind: target.kind, id: target.id, tags: target.tags, risk: target.risk, effects: target.effects } });
      if (verdict.effect === "deny") continue;
      catalog.push({ id: target.id, contractDigest: target.digest });
      if (catalog.length === 20) break;
    }
    return catalog;
  }

  async authorize(raw: OperationProposal, ctx: PolicyContext): Promise<AuthorityDecision> {
    const p = this.ports;
    const proposal = operationProposalSchema.parse(raw);
    // Reject foreign tenants before touching globally indexed proposal state.
    if (proposal.tenantId !== ctx.tenantId || ctx.actor.tenantId !== ctx.tenantId)
      return { status: "denied", proposalId: proposal.id, reason: "TENANT_MISMATCH" };
    if (ctx.actor.active !== true)
      return { status: "denied", proposalId: proposal.id, reason: "PRINCIPAL_NOT_MEMBER" };
    if (proposal.proposer.kind === "human" &&
        (ctx.actor.kind !== "human" || ctx.actor.id !== proposal.proposer.actorId))
      return { status: "denied", proposalId: proposal.id, reason: "PROPOSER_MISMATCH" };
    if (proposal.proposer.kind === "slow") {
      if (ctx.actor.kind !== "agent" || ctx.actor.id !== proposal.proposer.actorId || ctx.actor.roleId !== proposal.executorRoleId)
        return { status: "denied", proposalId: proposal.id, reason: "PROPOSER_MISMATCH" };
      if (!await p.slowProposalCurrent?.(proposal))
        return { status: "denied", proposalId: proposal.id, reason: "SLOW_PROVENANCE_DENIED" };
    }
    const decisionId = digest([proposal.tenantId, proposal.idempotencyKey]);
    const { createdAt: _c, ...request } = proposal;
    const requestDigest = digest(request);
    const existing = await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", decisionId);
    if (existing) {
      if (existing.tenantId !== ctx.tenantId || (existing.owner && existing.owner !== ctx.actor.id))
        return { status: "denied", proposalId: proposal.id, reason: "REPLAY_PRINCIPAL_MISMATCH" };
      if (existing.owner && !await p.member(ctx.tenantId, existing.owner))
        return { status: "denied", proposalId: proposal.id, reason: "PRINCIPAL_NOT_MEMBER" };
      return this.replay(existing, requestDigest);
    }
    // La propuesta original se guarda para revalidarla al aprobar.
    const persisted = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-proposals", { id: decisionId, proposal });
    if (!persisted) {
      const prior = await p.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", decisionId);
      if (!prior) throw new AppError("PROPOSAL_MISSING", 409);
      const { createdAt: _priorCreated, ...priorRequest } = prior.proposal;
      if (digest(priorRequest) !== requestDigest) throw new AppError("OPERATION_IDEMPOTENCY_CONFLICT", 409);
    }

    const deny = async (reason: string, ruleIds: string[] = [], target?: ResolvedTarget) => {
      const record: DecisionRecord = { id: decisionId, tenantId: proposal.tenantId, owner: "", requestDigest,
        proposalId: proposal.id, target: target ?? ({} as ResolvedTarget), status: "denied", reason, ruleIds };
      const saved = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-decisions", record);
      if (!saved) return this.replay((await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", decisionId))!, requestDigest);
      await p.audit(proposal.tenantId, "kernel.operation.denied", { decisionId, reason, ruleIds });
      return { status: "denied" as const, proposalId: proposal.id, reason };
    };

    if (proposal.tenantId !== ctx.tenantId) return deny("TENANT_MISMATCH");
    // Principal: en nombre de quien se trabaja. El humano es el de la sesion;
    // Slow trabaja para el humano del job; un disparador, para su principal.
    let principal: string | undefined;
    if (proposal.proposer.kind === "human") {
      if (ctx.actor.kind !== "human" || ctx.actor.id !== proposal.proposer.actorId) return deny("PROPOSER_MISMATCH");
      principal = proposal.proposer.actorId;
    } else if (proposal.proposer.kind === "slow") {
      principal = proposal.proposer.actorId;
    } else {
      const trigger = await p.trigger(proposal.tenantId, proposal.proposer.triggerId, proposal.target);
      if (!trigger) return deny("TRIGGER_UNAVAILABLE");
      principal = trigger.principal;
      if (!principal) return deny("TRIGGER_PRINCIPAL_REQUIRED");
    }
    const member = await p.member(proposal.tenantId, principal);
    if (!member) return deny("PRINCIPAL_NOT_MEMBER");

    const target = await p.resolveTarget(proposal.tenantId, principal, proposal.target);
    if (!target) return deny("TARGET_NOT_INSTALLED");
    if (proposal.proposer.kind === "slow" && target.kind === "sop" && !target.procedure)
      return deny("SLOW_GOVERNED_PROCEDURE_REQUIRED", [], target);
    if (!await p.validateInput(proposal.tenantId, target, proposal.input)) return deny("INPUT_INVALID", [], target);
    const roleId = proposal.executorRoleId;
    if (!roleId) return deny("EXECUTOR_ROLE_REQUIRED", [], target);
    if (!await p.executorRole(proposal.tenantId, roleId, target)) return deny("EXECUTOR_ROLE_DENIED", [], target);

    const stored = await p.rules(proposal.tenantId);
    const verdict = evaluateAuthority(stored.length ? stored : defaultAuthorityRules(proposal.tenantId), {
      tenantId: proposal.tenantId, proposer: proposal.proposer.kind, actorId: principal, roles: member.roles,
      triggerId: proposal.proposer.kind === "system" ? proposal.proposer.triggerId : undefined,
      target: { kind: target.kind, id: target.id, tags: target.tags, risk: target.risk, effects: target.effects },
    });
    if (verdict.effect === "deny") return deny("POLICY_DENIED", verdict.ruleIds, target);
    // Do not admit a direct external write that its executor could run without
    // an approval. Compositions retain their own per-step gates.
    if (needsConnection(target) && !target.requiresApproval)
      return deny("EXTERNAL_APPROVAL_CONTRACT_REQUIRED",verdict.ruleIds,target);
    // Un contrato que exige aprobacion la exige siempre: ninguna regla la quita.
    const review = verdict.effect === "review" || target.requiresApproval || proposal.proposer.kind === "slow";

    const base = { id: decisionId, tenantId: proposal.tenantId, owner: principal, requestDigest,
      proposalId: proposal.id, proposerKind: proposal.proposer.kind, target, roleId, ruleIds: verdict.ruleIds };
    let binding: ReviewBindingV1 | undefined;
    if (review) {
      let connection: ReviewConnection | null = null;
      if (needsConnection(target)) {
        const resolved = await p.resolveReviewConnection?.({tenantId:proposal.tenantId,principal,target,input:proposal.input});
        if (!validConnection(resolved)) return deny("REVIEW_CONNECTION_UNAVAILABLE",verdict.ruleIds,target);
        // Keep only the four allowed fields; never persist opaque host objects.
        connection = {provider:resolved.provider,account:resolved.account,connectionId:resolved.connectionId,
          connectionGeneration:resolved.connectionGeneration};
      }
      binding = {version:1,purpose:"operation.execute",tenantId:proposal.tenantId,
        actorId:ctx.actor.id,principal,roleId,expiresAt:new Date(p.now().getTime()+REVIEW_TTL_MS).toISOString(),connection};
    }
    if (binding) {
      const reviewBinding = binding;
      return p.store.transaction(async () => {
        const revision = revisionFor(base,target,proposal.input,reviewBinding);
        const reviewId = digest([decisionId, "review"]);
        const record: ReviewRecord = {
          id: reviewId, tenantId: proposal.tenantId, status: "awaiting_review", kind: target.operation,
          capabilityId: target.id, data: proposal.input, hash: revision, revision, principal,
          expiresAt: reviewBinding.expiresAt, reviewBinding, ...flatConnection(reviewBinding),
          title: proposal.rationale.slice(0, 200), operationDecisionId: decisionId,
        };
        // Claim the decision first inside the atomic transaction. A competing
        // admission may observe a different credential generation or expiry:
        // it must replay the winner, never insert a mismatched review.
        const saved = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-decisions",
          { ...base, status: "pending_approval", reviewId, revision, reviewBinding } satisfies DecisionRecord);
        if (!saved) {
          const winner = await p.store.get<DecisionRecord>(KERNEL_OWNER,"operation-decisions",decisionId);
          if (!winner) throw new AppError("REVIEW_DECISION_RACE",409);
          return this.replay(winner,requestDigest);
        }
        const inserted = await p.store.insertIfAbsent(principal,"actions",record);
        const indexed = await p.store.insertIfAbsent(KERNEL_OWNER,"operation-reviews",{id:reviewId,decisionId,owner:principal});
        if (!inserted || !indexed) throw new AppError("REVIEW_PERSISTENCE_CONFLICT",409);
        await p.audit(proposal.tenantId,"kernel.operation.review_opened",{decisionId,reviewId});
        return { status: "pending_approval", proposalId: proposal.id, reviewId, revision };
      });
    }
    // The worker must only observe the task after the accepted decision is durable.
    return p.store.transaction(async () => {
      const task = await p.enqueue({ key: decisionId, tenantId: proposal.tenantId, owner: principal,
        roleId, target, proposal, held: false });
      const saved = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-decisions",
        { ...base, status: "accepted", taskId: task.taskId } satisfies DecisionRecord);
      if (!saved) return this.replay((await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", decisionId))!, requestDigest);
      await p.audit(proposal.tenantId, "kernel.operation.accepted", { decisionId, taskId: task.taskId });
      return { status: "accepted", proposalId: proposal.id, receiptId: decisionId, taskId: task.taskId };
    });
  }

  async decide(reviewId: string, revision: string, decision: "approve" | "reject", ctx: PolicyContext): Promise<AuthorityDecision> {
    const p = this.ports;
    const pointer = await p.store.get<{ decisionId: string; owner: string }>(KERNEL_OWNER, "operation-reviews", reviewId);
    const record = pointer && await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", pointer.decisionId);
    const review = pointer && await p.store.get<ReviewRecord>(pointer.owner, "actions", reviewId);
    // Una revision de otra empresa no existe para quien pregunta.
    if (!pointer || !record || !review || record.tenantId !== ctx.tenantId || review.tenantId !== ctx.tenantId ||
        pointer.owner !== record.owner || record.reviewId !== reviewId || review.id !== reviewId)
      throw new AppError("Review not found", 404);
    if (review.revision !== revision || record.revision !== revision) throw new AppError("REVIEW_REVISION_MISMATCH", 409);
    if (ctx.actor.kind !== "human") throw new AppError("REVIEW_REQUIRES_HUMAN", 403);
    if (!ctx.actor.active || ctx.actor.tenantId !== ctx.tenantId || ctx.actor.id !== ctx.actor.userId)
      throw new AppError("REVIEW_APPROVER_DENIED", 403);
    const approver = await p.member(ctx.tenantId, ctx.actor.id);
    if (!approver?.canApprove) throw new AppError("REVIEW_APPROVER_DENIED", 403);
    const recovering = review.status === "executing" && Boolean(review.taskId);
    if (record.status === "denied" ||
        (record.status === "accepted" && (record.releasedAt || !recovering || decision === "reject")))
      return this.view(record);
    const at = p.now().toISOString();
    const close = async (status: "denied", reason: string) => {
      // A bound task can only be resumed with current authority. Never rewrite
      // an accepted review to say that an effect could not have happened.
      if (recovering) throw new AppError(reason, 409);
      const rejected = await p.store.compareAndSwap(pointer.owner, "actions", reviewId, { status: "awaiting_review" },
        { status: "rejected", approvedBy: ctx.actor.id, decidedAt: at });
      if (!rejected) return this.view((await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id))!);
      const done = await p.store.compareAndSwap<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id,
        { status: "pending_approval" }, { status, reason });
      await p.audit(ctx.tenantId, "kernel.operation.denied", { decisionId: record.id, reason });
      return this.view(done ?? (await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id))!);
    };
    if (decision === "reject") return close("denied", "REVIEW_REJECTED");
    const approvedAt = recovering ? Date.parse(review.decidedAt ?? "") : Date.parse(at);
    const expiresAt = Date.parse(review.expiresAt);
    if (!Number.isFinite(approvedAt) || !Number.isFinite(expiresAt) || approvedAt >= expiresAt)
      return close("denied", "REVIEW_EXPIRED");
    if (recovering && (!review.approvedBy || !(await p.member(ctx.tenantId, review.approvedBy))?.canApprove))
      throw new AppError("REVIEW_APPROVER_DENIED", 403);

    // Revalidar en el momento de aprobar: el objetivo o la politica pudieron cambiar.
    const proposal = (await p.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", record.id))?.proposal;
    if (!proposal) throw new AppError("PROPOSAL_MISSING", 409);
    if (proposal.proposer.kind === "slow" && !await p.slowProposalCurrent?.(proposal))
      return close("denied", "SLOW_PROVENANCE_DENIED");
    const target = await p.resolveTarget(record.tenantId, record.owner, proposal.target);
    if (!target || digest(target) !== digest(record.target)) return close("denied", "TARGET_CHANGED");
    const { createdAt: _created, ...request } = proposal;
    if (proposal.tenantId !== record.tenantId || digest(request) !== record.requestDigest ||
        proposal.executorRoleId !== record.roleId ||
        !reviewMatches(record,review,target,proposal))
      return close("denied", "APPROVAL_BINDING_CHANGED");
    if (needsConnection(target)) {
      const current = await p.resolveReviewConnection?.({tenantId:record.tenantId,principal:record.owner,target,input:proposal.input});
      if (!validConnection(current) || digest(current) !== digest(record.reviewBinding?.connection))
        return close("denied","REVIEW_CONNECTION_CHANGED");
    }
    if (proposal.proposer.kind === "system") {
      const trigger = await p.trigger(record.tenantId, proposal.proposer.triggerId, proposal.target);
      if (trigger?.principal !== record.owner) return close("denied", "TRIGGER_CHANGED");
    } else if (proposal.proposer.actorId !== record.owner) {
      return close("denied", "PROPOSER_MISMATCH");
    }
    if (!record.roleId || !await p.executorRole(record.tenantId, record.roleId, target))
      return close("denied", "EXECUTOR_ROLE_DENIED");
    if (!await p.validateInput(record.tenantId, target, proposal.input))
      return close("denied", "INPUT_INVALID");
    const member = await p.member(record.tenantId, record.owner);
    if (!member) return close("denied", "PRINCIPAL_NOT_MEMBER");
    const stored = await p.rules(record.tenantId);
    const verdict = evaluateAuthority(stored.length ? stored : defaultAuthorityRules(record.tenantId), {
      tenantId: record.tenantId, proposer: proposal.proposer.kind, actorId: record.owner, roles: member.roles,
      triggerId: proposal.proposer.kind === "system" ? proposal.proposer.triggerId : undefined,
      target: { kind: target.kind, id: target.id, tags: target.tags, risk: target.risk, effects: target.effects },
    });
    if (verdict.effect === "deny") return close("denied", "POLICY_DENIED");

    let bound = review;
    if (!recovering) {
      // The durable review binds the original task before the decision can release it.
      const task = await p.enqueue({ key: record.id, tenantId: record.tenantId, owner: record.owner,
        roleId: record.roleId, target, proposal, held: true });
      const saved = await p.store.compareAndSwap<ReviewRecord>(pointer.owner, "actions", reviewId,
        { status: "awaiting_review", hash: revision, revision, tenantId:record.tenantId,
          principal:record.owner,operationDecisionId:record.id,
          ...(record.reviewBinding ? { reviewBinding:record.reviewBinding, ...flatConnection(record.reviewBinding) } : {}) },
        { status: "executing", approvedBy: ctx.actor.id, decidedAt: at, taskId: task.taskId });
      if (!saved) return this.view((await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id))!);
      bound = saved;
    }
    const taskId = bound.taskId;
    if (!taskId) throw new AppError("DECISION_BINDING_CONFLICT", 409);
    const accepted = record.status === "accepted" ? record :
      await p.store.compareAndSwap<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id,
        { status: "pending_approval", revision, reviewId }, { status: "accepted", taskId, releasedAt: null }) ??
      await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id);
    if (!accepted || accepted.status !== "accepted" || accepted.taskId !== taskId ||
        accepted.reviewId !== reviewId || accepted.requestDigest !== record.requestDigest)
      throw new AppError("DECISION_BINDING_CONFLICT", 409);
    if (accepted.releasedAt) return this.view(accepted);
    if (proposal.proposer.kind === "slow" && !await p.slowProposalCurrent?.(proposal))
      throw new AppError("SLOW_PROVENANCE_DENIED", 409);
    if (!bound.approvedBy || !(await p.member(ctx.tenantId, bound.approvedBy))?.canApprove ||
        !await p.member(ctx.tenantId, record.owner)) throw new AppError("REVIEW_APPROVER_DENIED", 403);
    await this.assertReleasedReview({tenantId:record.tenantId,principal:record.owner,
      roleId:record.roleId!,taskId,reviewId,decisionId:record.id,input:proposal.input});
    await p.release(record.owner, taskId, reviewId);
    // Older accepted rows may not have a release marker. The release port is
    // idempotent on the same bound task, and the next retry will see the marker.
    const expected = { status: "accepted", taskId, reviewId, ...(accepted.releasedAt === null ? { releasedAt: null } : {}) };
    const marked = await p.store.compareAndSwap<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id,
      expected, { releasedAt: p.now().toISOString() });
    if (marked) await p.audit(ctx.tenantId, "kernel.operation.approved", { decisionId: record.id, reviewId, taskId });
    return this.view(marked ?? accepted);
  }

  private replay(existing: DecisionRecord, requestDigest: string): AuthorityDecision {
    if (existing.requestDigest !== requestDigest) throw new AppError("OPERATION_IDEMPOTENCY_CONFLICT", 409);
    return this.view(existing);
  }
  private view(r: DecisionRecord): AuthorityDecision {
    if (r.status === "accepted") return { status: "accepted", proposalId: r.proposalId, receiptId: r.id, taskId: r.taskId };
    if (r.status === "pending_approval") return { status: "pending_approval", proposalId: r.proposalId, reviewId: r.reviewId!, revision: r.revision! };
    return { status: "denied", proposalId: r.proposalId, reason: r.reason ?? "DENIED" };
  }
}
