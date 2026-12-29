// AUTHORITY_GATE_V1 (C5) - la puerta unica del kernel (DISENO-KERNEL §2, pieza 4).
//
// Decide propuestas C4 y nunca ejecuta: si permite, encola una tarea durable que
// ejecuta el runtime. No conoce clientes ni proveedores: todo lo concreto llega
// por los puertos (objetivo resuelto, reglas, actores, tareas) y por los datos.
// Ids deterministas: repetir una propuesta reproduce la misma decision, revision
// y tarea aunque dos peticiones compitan.
import { createHash } from "node:crypto";
import { AppError } from "../../errors.ts";
import { operationProposalSchema, pendingReviewViewSchema, reviewPayloadSchema, type PendingReviewPage, type PendingReviewView, type ReviewCursor, type AuthorityDecision, type OperationProposal, type OperationTarget } from "../../../../../packages/domain/src/operation-proposal.ts";
import type { AuthorityPort } from "./contract.ts";
import type { PolicyContext } from "../authz/pdp.ts";
import { evaluateAuthority, type Risk } from "./policy.ts";
import { defaultAuthorityRules } from "./defaults.ts";
import { effectStage, openClaims, saidOf, type EffectClaim, type EffectStage, type Reconciliation } from "./effects.ts";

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
export interface GateTask { taskId: string }
export interface GatePorts {
  resolveTarget(tenantId: string, owner: string, target: OperationTarget): Promise<ResolvedTarget | null>;
  validateInput(tenantId: string, target: ResolvedTarget, input: Record<string, unknown>): Promise<boolean>;
  /** Miembro activo de la empresa y sus roles; null si no lo es. */
  member(tenantId: string, actorId: string): Promise<{ roles: string[]; canApprove: boolean } | null>;
  executorRole(tenantId: string, roleId: string, target: ResolvedTarget): Promise<boolean>;
  slowProposalCurrent?(proposal: OperationProposal): Promise<boolean>;
  slowTargets?(tenantId: string): Promise<ResolvedTarget[]>;
  /** Lo que se queda fuera del catalogo de Slow por el cupo: se avisa, no se calla. */
  catalogOmitted?(tenantId: string, roleId: string, ids: string[]): void;
  /** Reservas del efecto de una tarea, en la empresa de la peticion. */
  claims?(tenantId: string, owner: string, taskId: string): Promise<EffectClaim[]>;
  rules(tenantId: string): Promise<unknown[]>;
  /** Disparador activo que coincide con la propuesta; devuelve su principal. */
  trigger(tenantId: string, triggerId: string, target: OperationTarget): Promise<{ principal?: string } | null>;
  store: {
    transaction<T>(work: () => Promise<T>): Promise<T>;
    get<T>(owner: string, kind: string, id: string): Promise<T | null>;
    listPaged<T>(owner: string, kind: string, options: { limit: number; cursorUpdatedAt?: string; cursorId?: string }): Promise<{ data: T; updatedAt: string }[]>;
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
  reviewId?: string; revision?: string; taskId?: string; releasedAt?: string | null; reason?: string; ruleIds: string[];
}
interface ReviewPointer { id: string; decisionId: string; owner: string }
interface ReviewRecord {
  id: string; tenantId: string; status: string; kind: string; capabilityId: string; data: unknown;
  hash: string; revision: string; principal: string; expiresAt: string; title: string;
  operationDecisionId: string; taskId?: string; approvedBy?: string; decidedAt?: string;
}

export const digest = (value: unknown) => createHash("sha256").update(canonical(value)).digest("hex");
function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  return `{${Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
}

/** ORIGEN_OPERACION_V1 - la fecha y el origen se guardan, pero no hacen distinta a la propuesta: asi las que ya
 * estaban en marcha sin origen siguen valiendo. Dos origenes distintos con la misma clave si chocan. */
export function proposalDigest({ createdAt: _at, cause: _cause, ...request }: OperationProposal): string { return digest(request); }
const titleOf = (target: ResolvedTarget | undefined) => target?.procedure?.name ?? target?.id;
/** Lo que un aviso de decision dice siempre: que recibo es, de quien y de donde salio. Sin origen, no se inventa. */
const facts = (record: { id: string; owner: string; target: ResolvedTarget }, proposal?: OperationProposal) =>
  ({ decisionId: record.id, receiptId: record.id, principal: record.owner, title: titleOf(record.target), cause: proposal?.cause });
const causeConflict = (a: OperationProposal, b: OperationProposal) => Boolean(a.cause && b.cause && digest(a.cause) !== digest(b.cause));

export class AuthorityGate implements AuthorityPort {
  constructor(private readonly ports: GatePorts) {}

  async slowCatalog(tenantId: string, actorId: string, roleId: string) {
    const p = this.ports;
    const member = await p.member(tenantId, actorId);
    if (!member || !p.slowTargets) return [];
    const stored = await p.rules(tenantId);
    const rules = stored.length ? stored : defaultAuthorityRules(tenantId);
    const targets = await p.slowTargets(tenantId);
    const omitted: string[] = [];
    const catalog: { id: string; kind: "capability" | "sop"; contractDigest: string; version?: number; name?: string }[] = [];
    for (const target of targets) {
      if (!await p.executorRole(tenantId, roleId, target)) continue;
      const verdict = evaluateAuthority(rules, { tenantId, proposer: "slow", actorId, roles: member.roles,
        target: { kind: target.kind, id: target.id, tags: target.tags, risk: target.risk, effects: target.effects } });
      if (verdict.effect === "deny") continue;
      // Cupo aparte: muchas capacidades no dejan fuera a los procedimientos.
      if (catalog.filter((x) => x.kind === target.kind).length === 20) { omitted.push(`${target.kind}:${target.id}`); continue; }
      catalog.push({ id: target.id, kind: target.kind, contractDigest: target.digest,
        ...(target.procedure ? { version: target.procedure.version, name: target.procedure.name } : {}) });
    }
    p.catalogOmitted?.(tenantId, roleId, omitted);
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
    const requestDigest = proposalDigest(proposal);
    const existing = await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", decisionId);
    if (existing) {
      if (existing.tenantId !== ctx.tenantId || (existing.owner && existing.owner !== ctx.actor.id))
        return { status: "denied", proposalId: proposal.id, reason: "REPLAY_PRINCIPAL_MISMATCH" };
      if (existing.owner && !await p.member(ctx.tenantId, existing.owner))
        return { status: "denied", proposalId: proposal.id, reason: "PRINCIPAL_NOT_MEMBER" };
      const prior = proposal.cause && await p.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", decisionId);
      if (prior && causeConflict(prior.proposal, proposal)) throw new AppError("OPERATION_IDEMPOTENCY_CONFLICT", 409);
      return this.replay(existing, requestDigest);
    }
    // La propuesta original se guarda para revalidarla al aprobar.
    const persisted = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-proposals", { id: decisionId, proposal });
    if (!persisted) {
      const prior = await p.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", decisionId);
      if (!prior) throw new AppError("PROPOSAL_MISSING", 409);
      if (proposalDigest(prior.proposal) !== requestDigest || causeConflict(prior.proposal, proposal)) throw new AppError("OPERATION_IDEMPOTENCY_CONFLICT", 409);
    }

    let principal: string | undefined;
    const deny = async (reason: string, ruleIds: string[] = [], target?: ResolvedTarget) => {
      const record: DecisionRecord = { id: decisionId, tenantId: proposal.tenantId, owner: "", requestDigest,
        proposalId: proposal.id, target: target ?? ({} as ResolvedTarget), status: "denied", reason, ruleIds };
      return p.store.transaction(async () => {
        const saved = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-decisions", record);
        if (!saved) return this.replay((await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", decisionId))!, requestDigest);
        await p.audit(proposal.tenantId, "kernel.operation.denied", { ...facts({ ...record, owner: principal ?? "" }, proposal), reason, ruleIds });
        return { status: "denied" as const, proposalId: proposal.id, reason };
      });
    };

    if (proposal.tenantId !== ctx.tenantId) return deny("TENANT_MISMATCH");
    // Principal: en nombre de quien se trabaja. El humano es el de la sesion;
    // Slow trabaja para el humano del job; un disparador, para su principal.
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
    // Un contrato que exige aprobacion la exige siempre: ninguna regla la quita.
    const review = verdict.effect === "review" || target.requiresApproval || proposal.proposer.kind === "slow";

    const base = { id: decisionId, tenantId: proposal.tenantId, owner: principal, requestDigest,
      proposalId: proposal.id, proposerKind: proposal.proposer.kind, target, roleId, ruleIds: verdict.ruleIds };
    if (review) return p.store.transaction(async () => {
      const revision = digest({ decisionId, requestDigest, principal, target, input: proposal.input, roleId });
      const reviewId = digest([decisionId, "review"]);
      const record: ReviewRecord = {
        id: reviewId, tenantId: proposal.tenantId, status: "awaiting_review", kind: target.operation,
        capabilityId: target.id, data: proposal.input, hash: revision, revision, principal,
        expiresAt: new Date(p.now().getTime() + REVIEW_TTL_MS).toISOString(),
        title: proposal.rationale.slice(0, 200), operationDecisionId: decisionId,
      };
      await p.store.insertIfAbsent(principal, "actions", record);
      await p.store.insertIfAbsent(KERNEL_OWNER, "operation-reviews", { id: reviewId, decisionId, owner: principal });
      const saved = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-decisions",
        { ...base, status: "pending_approval", reviewId, revision } satisfies DecisionRecord);
      if (!saved) return this.replay((await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", decisionId))!, requestDigest);
      await p.audit(proposal.tenantId, "kernel.operation.review_opened", { ...facts(base, proposal), reviewId });
      return { status: "pending_approval", proposalId: proposal.id, reviewId, revision };
    });
    // The worker must only observe the task after the accepted decision is durable.
    return p.store.transaction(async () => {
      const task = await p.enqueue({ key: decisionId, tenantId: proposal.tenantId, owner: principal,
        roleId, target, proposal, held: false });
      const saved = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-decisions",
        { ...base, status: "accepted", taskId: task.taskId } satisfies DecisionRecord);
      if (!saved) return this.replay((await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", decisionId))!, requestDigest);
      await p.audit(proposal.tenantId, "kernel.operation.accepted", { ...facts(base, proposal), taskId: task.taskId });
      return { status: "accepted", proposalId: proposal.id, receiptId: decisionId, taskId: task.taskId };
    });
  }

  private async assertApprover(ctx: PolicyContext) {
    if (ctx.actor.kind !== "human" || !ctx.actor.active || ctx.actor.tenantId !== ctx.tenantId ||
        ctx.actor.id !== ctx.actor.userId || !(await this.ports.member(ctx.tenantId, ctx.actor.id))?.canApprove)
      throw new AppError("REVIEW_APPROVER_DENIED", 403);
  }
  /** Pointer, decision and review must bind to each other and to this tenant. */
  private async boundReview(reviewId: string, pointer: ReviewPointer | null, tenantId: string) {
    const p = this.ports;
    const record = pointer && await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", pointer.decisionId);
    const review = pointer && await p.store.get<ReviewRecord>(pointer.owner, "actions", reviewId);
    if (!pointer || !record || !review || record.tenantId !== tenantId || review.tenantId !== tenantId ||
        record.reviewId !== reviewId || record.owner !== pointer.owner || review.principal !== record.owner ||
        review.operationDecisionId !== record.id || review.revision !== record.revision || review.hash !== record.revision)
      return null;
    return { record, review };
  }
  /** Null unless a human can still decide it: open, unexpired and coherent. */
  private pendingView({ record, review }: { record: DecisionRecord; review: ReviewRecord }, payloadAvailable = false): PendingReviewView | null {
    if (record.status !== "pending_approval" || review.status !== "awaiting_review" ||
        !(Date.parse(review.expiresAt) > this.ports.now().getTime())) return null;
    return pendingReviewViewSchema.parse({ id: review.id, proposalId: record.proposalId, tenantId: record.tenantId,
      revision: record.revision, expiresAt: review.expiresAt, status: "awaiting_review",
      content: { capabilityId: record.target.id, operation: record.target.operation, roleId: record.roleId,
        principal: record.owner, inputDigest: digest(review.data), purpose: "operation.execute",
        connection: null, payloadAvailable } });
  }

  /** Read-only review. APROBAR_VIENDO_V1: an approver of this tenant also gets the exact content, only while it can still
   * be decided and only if it is what the kernel will execute; otherwise it says there is none and it cannot be approved. */
  async reviewStatus(reviewId: string, ctx: PolicyContext) {
    await this.assertApprover(ctx);
    const pointer = await this.ports.store.get<ReviewPointer>(KERNEL_OWNER, "operation-reviews", reviewId);
    const bound = await this.boundReview(reviewId, pointer, ctx.tenantId);
    if (!bound) throw new AppError("Review not found", 404);
    const { record, review } = bound;
    const proposal = (await this.ports.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", record.id))?.proposal;
    const open = this.pendingView(bound);
    const payload = open && proposal && digest(proposal.input) === digest(review.data) ? reviewPayloadSchema.safeParse({ why: proposal.rationale,
      input: proposal.input, risk: String(record.target.risk ?? ""), effects: (record.target.effects ?? []).map(String) }).data ?? null : null;
    return { payload, decision: this.view(record), reviewStatus: review.status, expiresAt: review.expiresAt,
      capabilityId: record.target.id, operation: record.target.operation, review: open && this.pendingView(bound, payload !== null) };
  }

  /** Open reviews of the tenant for an approver, newest first. Each page scans at most
   * `limit` pointers: closed, expired or incoherent rows are omitted, never repaired. */
  async pendingReviews(ctx: PolicyContext, limit: number, cursor?: ReviewCursor): Promise<PendingReviewPage> {
    await this.assertApprover(ctx);
    const rows = await this.ports.store.listPaged<ReviewPointer>(KERNEL_OWNER, "operation-reviews",
      { limit, ...(cursor ? { cursorUpdatedAt: cursor.updatedAt, cursorId: cursor.id } : {}) });
    const items: PendingReviewView[] = [];
    for (const { data: pointer } of rows) {
      const bound = await this.boundReview(pointer.id, pointer, ctx.tenantId);
      const view = bound && this.pendingView(bound);
      if (view) items.push(view);
    }
    const last = rows.at(-1);
    // Membership may have been revoked while the page was being assembled.
    await this.assertApprover(ctx);
    return { items, nextCursor: last && rows.length === limit ? { updatedAt: last.updatedAt, id: last.data.id } : null };
  }

  async decide(reviewId: string, revision: string, decision: "approve" | "reject", ctx: PolicyContext): Promise<AuthorityDecision> {
    const p = this.ports;
    const pointer = await p.store.get<{ decisionId: string; owner: string }>(KERNEL_OWNER, "operation-reviews", reviewId);
    const record = pointer && await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", pointer.decisionId);
    const review = pointer && await p.store.get<ReviewRecord>(pointer.owner, "actions", reviewId);
    // Una revision de otra empresa no existe para quien pregunta.
    if (!pointer || !record || !review || record.tenantId !== ctx.tenantId || review.tenantId !== ctx.tenantId)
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
    const proposal = (await p.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", record.id))?.proposal;
    // Lo decidido y su aviso se guardan juntos: un corte no deja uno sin el otro.
    const close = (status: "denied", reason: string) => p.store.transaction(async () => {
      // A bound task can only be resumed with current authority. Never rewrite
      // an accepted review to say that an effect could not have happened.
      if (recovering) throw new AppError(reason, 409);
      const rejected = await p.store.compareAndSwap(pointer.owner, "actions", reviewId, { status: "awaiting_review" },
        { status: "rejected", approvedBy: ctx.actor.id, decidedAt: at });
      if (!rejected) return this.view((await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id))!);
      const done = await p.store.compareAndSwap<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id,
        { status: "pending_approval" }, { status, reason });
      await p.audit(ctx.tenantId, "kernel.operation.denied", { ...facts(record, proposal), reviewId, approvedBy: ctx.actor.id, reason });
      return this.view(done ?? (await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id))!);
    });
    if (decision === "reject") return close("denied", "REVIEW_REJECTED");
    const approvedAt = recovering ? Date.parse(review.decidedAt ?? "") : Date.parse(at);
    const expiresAt = Date.parse(review.expiresAt);
    if (!Number.isFinite(approvedAt) || !Number.isFinite(expiresAt) || approvedAt >= expiresAt)
      return close("denied", "REVIEW_EXPIRED");
    if (recovering && (!review.approvedBy || !(await p.member(ctx.tenantId, review.approvedBy))?.canApprove))
      throw new AppError("REVIEW_APPROVER_DENIED", 403);

    // Revalidar en el momento de aprobar: el objetivo o la politica pudieron cambiar.
    if (!proposal) throw new AppError("PROPOSAL_MISSING", 409);
    if (proposal.proposer.kind === "slow" && !await p.slowProposalCurrent?.(proposal))
      return close("denied", "SLOW_PROVENANCE_DENIED");
    const target = await p.resolveTarget(record.tenantId, record.owner, proposal.target);
    if (!target || digest(target) !== digest(record.target)) return close("denied", "TARGET_CHANGED");
    if (proposal.tenantId !== record.tenantId || proposalDigest(proposal) !== record.requestDigest ||
        proposal.executorRoleId !== record.roleId ||
        digest({ decisionId: record.id, requestDigest: record.requestDigest, principal: record.owner,
          target, input: proposal.input, roleId: record.roleId }) !== revision ||
        review.hash !== revision || review.principal !== record.owner ||
        review.operationDecisionId !== record.id || review.capabilityId !== target.id ||
        review.kind !== target.operation || digest(review.data) !== digest(proposal.input))
      return close("denied", "APPROVAL_BINDING_CHANGED");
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
        { status: "awaiting_review", hash: revision, revision },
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
    // The held task may have been bound while policy, target or role changed.
    // Recheck the trusted ports immediately before release; never rewrite an
    // accepted decision as a denial or release a stale binding.
    const releaseTarget = await p.resolveTarget(record.tenantId, record.owner, proposal.target);
    if (!releaseTarget || digest(releaseTarget) !== digest(record.target))
      throw new AppError("TARGET_CHANGED", 409);
    if (!await p.executorRole(record.tenantId, record.roleId, releaseTarget))
      throw new AppError("EXECUTOR_ROLE_DENIED", 403);
    if (!await p.validateInput(record.tenantId, releaseTarget, proposal.input))
      throw new AppError("INPUT_INVALID", 409);
    const releaseMember = await p.member(record.tenantId, record.owner);
    if (!releaseMember) throw new AppError("PRINCIPAL_NOT_MEMBER", 403);
    const releaseRules = await p.rules(record.tenantId);
    const releaseVerdict = evaluateAuthority(releaseRules.length ? releaseRules : defaultAuthorityRules(record.tenantId), {
      tenantId: record.tenantId, proposer: proposal.proposer.kind, actorId: record.owner, roles: releaseMember.roles,
      triggerId: proposal.proposer.kind === "system" ? proposal.proposer.triggerId : undefined,
      target: { kind: releaseTarget.kind, id: releaseTarget.id, tags: releaseTarget.tags, risk: releaseTarget.risk, effects: releaseTarget.effects },
    });
    if (releaseVerdict.effect === "deny") throw new AppError("POLICY_DENIED", 403);
    if (proposal.proposer.kind === "system" &&
        (await p.trigger(record.tenantId, proposal.proposer.triggerId, proposal.target))?.principal !== record.owner)
      throw new AppError("TRIGGER_CHANGED", 409);
    if (!bound.approvedBy || !(await p.member(ctx.tenantId, bound.approvedBy))?.canApprove)
      throw new AppError("REVIEW_APPROVER_DENIED", 403);
    if (proposal.proposer.kind === "slow" && !await p.slowProposalCurrent?.(proposal))
      throw new AppError("SLOW_PROVENANCE_DENIED", 409);
    await p.release(record.owner, taskId, reviewId);
    // Older accepted rows may not have a release marker. The release port is
    // idempotent on the same bound task, and the next retry will see the marker.
    const expected = { status: "accepted", taskId, reviewId, ...(accepted.releasedAt === null ? { releasedAt: null } : {}) };
    const marked = await p.store.transaction(async () => {
      const saved = await p.store.compareAndSwap<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id,
        expected, { releasedAt: p.now().toISOString() });
      if (saved) await p.audit(ctx.tenantId, "kernel.operation.approved", { ...facts(record, proposal), reviewId, taskId, approvedBy: bound.approvedBy });
      return saved;
    });
    return this.view(marked ?? accepted);
  }

  /** RECIBO_UNICO_V1 - la operacion entera: quien la pidio y por que, quien la aprobo, que paso y como se sabe. */
  private async operation(receiptId: string, tenantId: string) {
    const p = this.ports, record = await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", receiptId);
    if (!record || record.tenantId !== tenantId) throw new AppError("Operation not found", 404);
    const owner = record.owner;
    const [review, task, claims, reconciled, proposal] = await Promise.all([
      record.reviewId && owner ? p.store.get<ReviewRecord>(owner, "actions", record.reviewId) : null,
      record.taskId && owner ? p.store.get<{ status: string; attempts?: number; state?: Record<string, unknown> }>(owner, "tasks", record.taskId) : null,
      record.taskId && owner && p.claims ? p.claims(tenantId, owner, record.taskId) : [],
      p.store.get<Reconciliation>(KERNEL_OWNER, "operation-reconciliations", receiptId),
      p.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", receiptId)]);
    return { record, owner, review, task, claims, reconciled, cause: proposal?.proposal.cause ?? null, stage: effectStage(record, task, claims, reconciled), proven: effectStage(record, task, claims) };
  }
  /** Lo que dicen las pruebas, sin contar lo que una persona aclarase despues. */
  async provenStage(receiptId: string, tenantId: string): Promise<EffectStage> { return (await this.operation(receiptId, tenantId)).proven; }

  async operationEffectView(receiptId: string, ctx: PolicyContext) {
    const { record, owner, review, task, claims, reconciled, cause, stage } = await this.operation(receiptId, ctx.tenantId);
    const member = ctx.actor.kind === "human" && ctx.actor.active && ctx.actor.tenantId === ctx.tenantId ? await this.ports.member(ctx.tenantId, ctx.actor.id) : null;
    if (!member || (ctx.actor.id !== owner && !member.canApprove)) throw new AppError("Operation not found", 404);
    return { receiptId, stage, said: saidOf(stage), what: record.target.procedure?.name ?? record.target.id ?? null, principal: owner || null, proposedBy: record.proposerKind ?? null, cause,
      approvedBy: review?.approvedBy ?? null, approvedAt: review?.approvedBy ? review.decidedAt ?? null : null, reason: record.reason ?? null,
      reviewId: record.reviewId ?? null, taskId: record.taskId ?? null, taskStatus: task?.status ?? null,
      claims: claims.map(({ id, stepId, capabilityId, status, outcome }) => ({ id, stepId, capabilityId, status, outcome: outcome ?? null })), reconciled: reconciled ?? null };
  }

  /** Aclarar una operacion incierta. Lo dice quien puede aprobar, una sola vez, y no repite ni deshace nada. */
  async reconcile(receiptId: string, outcome: Reconciliation["outcome"], note: string | undefined, ctx: PolicyContext) {
    const p = this.ports; await this.assertApprover(ctx);
    const { record, owner, review, task, claims, reconciled, stage } = await this.operation(receiptId, ctx.tenantId);
    if (reconciled) { if (reconciled.outcome === outcome) return this.operationEffectView(receiptId, ctx); throw new AppError("OPERATION_ALREADY_RECONCILED", 409); }
    if (stage !== "uncertain" && stage !== "accepted_unconfirmed") throw new AppError("OPERATION_NOT_UNCERTAIN", 409);
    if (task && !["succeeded", "failed", "cancelled"].includes(task.status)) throw new AppError("OPERATION_STILL_RUNNING", 409);
    const said: Reconciliation = { id: receiptId, outcome, by: ctx.actor.id, at: p.now().toISOString(), ...(note ? { note: note.slice(0, 2000) } : {}) };
    await p.store.transaction(async () => {
      if (!await p.store.insertIfAbsent(KERNEL_OWNER, "operation-reconciliations", said)) throw new AppError("OPERATION_ALREADY_RECONCILED", 409);
      // La reserva conserva lo que demostro; al lado queda quien lo aclaro.
      for (const claim of openClaims(claims)) if (!await p.store.compareAndSwap(ctx.tenantId, "idempotency-claims", claim.id,
        { status: claim.status, ...(claim.attemptId ? { attemptId: claim.attemptId } : {}) }, { reconciliation: { outcome, by: said.by, at: said.at } }))
        throw new AppError("OPERATION_CHANGED_RETRY", 409);
      if (review && ["executing", "outcome_unknown"].includes(review.status)) await p.store.compareAndSwap(owner, "actions", review.id, { status: review.status },
        { status: outcome === "executed" ? "succeeded" : "failed", result: outcome === "executed" ? "Se comprobó que sí se hizo." : "Se comprobó que no se hizo.", error: null, completedAt: said.at });
      await p.audit(ctx.tenantId, "kernel.operation.reconciled", { decisionId: receiptId, receiptId, principal: owner, title: titleOf(record.target), outcome, approvedBy: said.by, taskId: record.taskId, reviewId: record.reviewId });
    });
    return this.operationEffectView(receiptId, ctx);
  }

  private replay(existing: DecisionRecord, requestDigest: string): AuthorityDecision {
    if (existing.requestDigest !== requestDigest) throw new AppError("OPERATION_IDEMPOTENCY_CONFLICT", 409);
    return this.view(existing);
  }
  private view(r: DecisionRecord): AuthorityDecision {
    // An explicitly unreleased reviewed decision is not yet executable.
    // Preserve legacy accepted records without a release marker.
    if (r.status === "accepted" && r.releasedAt === null && r.reviewId && r.revision)
      return { status: "pending_approval", proposalId: r.proposalId, reviewId: r.reviewId, revision: r.revision };
    if (r.status === "accepted") return { status: "accepted", proposalId: r.proposalId, receiptId: r.id, taskId: r.taskId };
    if (r.status === "pending_approval") return { status: "pending_approval", proposalId: r.proposalId, reviewId: r.reviewId!, revision: r.revision! };
    return { status: "denied", proposalId: r.proposalId, reason: r.reason ?? "DENIED" };
  }
}
