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
import { digest as receiptDigest } from "../cognition/v2/storage.ts";
import type { CapabilityStepReceipt } from "../execution/capability-runner.ts";
import type { AgentTask } from "../../../../../packages/domain/src/agent.ts";
import { makeIdempotencyKey } from "../idempotency.ts";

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
export interface CatalogSnapshot {
  version:number; publicationDigest?:string;
  targets:ResolvedTarget[];
}
export interface GatePorts {
  catalog?(tenantId:string):Promise<CatalogSnapshot>;
  /** Existing store transaction; no external dispatch inside this callback. */
  transaction?<T>(fn:()=>Promise<T>):Promise<T>;
  resolveTarget(tenantId: string, owner: string, target: OperationTarget): Promise<ResolvedTarget | null>;
  validateInput(tenantId: string, target: ResolvedTarget, input: Record<string, unknown>): Promise<boolean>;
  /** Miembro activo de la empresa y sus roles; null si no lo es. */
  member(tenantId: string, actorId: string): Promise<{ roles: string[]; canApprove: boolean } | null>;
  executorRole(tenantId: string, roleId: string, target: ResolvedTarget): Promise<boolean>;
  slowProposalCurrent?(proposal: OperationProposal, submitting?: boolean): Promise<boolean>;
  rules(tenantId: string): Promise<unknown[]>;
  /** Disparador activo que coincide con la propuesta; devuelve su principal. */
  trigger(tenantId: string, triggerId: string, target: OperationTarget): Promise<{ principal?: string } | null>;
  store: {
    listPaged?<T>(owner:string,kind:string,options:{limit:number;cursorUpdatedAt?:string;cursorId?:string}):Promise<{data:T;updatedAt:string}[]>;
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
  reviewId?: string; revision?: string; taskId?: string; reason?: string; ruleIds: string[];
}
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

export class AuthorityGate implements AuthorityPort {
  constructor(private readonly ports: GatePorts) {}

  /** D06: discovery is a fresh, role-filtered projection, never execution authority. */
  async effectiveCatalog(ctx:PolicyContext, roleId:string, proposer:"human"|"slow"="human") {
    const p=this.ports;
    const principal = proposer === "human" ? ctx.actor.kind === "human" : ctx.actor.kind === "agent" && ctx.actor.roleId === roleId;
    if(!principal || !ctx.actor.active || ctx.actor.tenantId!==ctx.tenantId)
      throw new AppError("CATALOG_SCOPE_DENIED",403);
    if(!p.catalog)throw new AppError("CATALOG_UNAVAILABLE",503);
    const member=await p.member(ctx.tenantId,ctx.actor.id);
    if(!member)throw new AppError("CATALOG_SCOPE_DENIED",403);
    const snapshot=await p.catalog(ctx.tenantId);
    const rules=await p.rules(ctx.tenantId);
    const items: {id:string;contractDigest:string;risk:Risk;effects:string[];reviewRequired:boolean}[]=[];
    for(const target of snapshot.targets){
      if(!await p.executorRole(ctx.tenantId,roleId,target))continue;
      const verdict=evaluateAuthority(rules.length?rules:defaultAuthorityRules(ctx.tenantId),{
        tenantId:ctx.tenantId,proposer,actorId:ctx.actor.id,roles:member.roles,
        target:{kind:target.kind,id:target.id,tags:target.tags,risk:target.risk,effects:target.effects}
      });
      if(verdict.effect==="deny")continue;
      items.push({id:target.id,contractDigest:target.digest,risk:target.risk,effects:target.effects,
        reviewRequired:target.requiresApproval||verdict.effect==="review"});
    }
    const current=await p.catalog(ctx.tenantId);
    if(digest(snapshot)!==digest(current)||digest(member)!==digest(await p.member(ctx.tenantId,ctx.actor.id))||
       digest(rules)!==digest(await p.rules(ctx.tenantId)))throw new AppError("CATALOG_CHANGED",409);
    for(const target of snapshot.targets.filter(t=>items.some(i=>i.id===t.id)))
      if(!await p.executorRole(ctx.tenantId,roleId,target))throw new AppError("CATALOG_CHANGED",409);
    return {tenantId:ctx.tenantId,roleId,bundleVersion:snapshot.version,
      ...(snapshot.publicationDigest?{publicationDigest:snapshot.publicationDigest}:{}),
      capabilities:items.sort((a,b)=>a.id.localeCompare(b.id)),authority:"none" as const};
  }

  /** D02: cursor follows the durable review index, not the filtered DTO array. */
  async pendingReviews(ctx:PolicyContext,limit:number,cursor?:{updatedAt:string;id:string}) {
    const p=this.ports;
    const requireApprover=async()=>{
      if(ctx.actor.kind!=="human"||ctx.actor.active!==true||ctx.actor.tenantId!==ctx.tenantId||
        !(await p.member(ctx.tenantId,ctx.actor.id))?.canApprove)throw new AppError("REVIEW_APPROVER_DENIED",403);
    };
    await requireApprover();
    if(!Number.isSafeInteger(limit)||limit<1||limit>100)throw new AppError("REVIEW_LIMIT_INVALID",422);
    if(!p.store.listPaged)throw new AppError("REVIEWS_UNAVAILABLE",503);
    const rows=await p.store.listPaged<{id:string;decisionId:string;owner:string}>(KERNEL_OWNER,"operation-reviews",
      {limit:limit+1,...(cursor?{cursorUpdatedAt:cursor.updatedAt,cursorId:cursor.id}:{})});
    const items:{id:string;proposalId:string;tenantId:string;revision:string;expiresAt:string;status:"awaiting_review";content:Record<string,unknown>}[]=[];
    for(const {data:pointer} of rows.slice(0,limit)){
      const decision=await p.store.get<DecisionRecord>(KERNEL_OWNER,"operation-decisions",pointer.decisionId);
      if(!decision||decision.tenantId!==ctx.tenantId||decision.status!=="pending_approval"||
        decision.reviewId!==pointer.id||decision.owner!==pointer.owner||!decision.roleId)continue;
      const review=await p.store.get<ReviewRecord>(pointer.owner,"actions",pointer.id);
      if(!review||review.id!==pointer.id||review.tenantId!==ctx.tenantId||review.status!=="awaiting_review"||
        review.principal!==pointer.owner||review.operationDecisionId!==decision.id||
        review.hash!==decision.revision||review.revision!==decision.revision||
        !Number.isFinite(Date.parse(review.expiresAt))||Date.parse(review.expiresAt)<=p.now().getTime())continue;
      const original=await p.store.get<{proposal:OperationProposal}>(KERNEL_OWNER,"operation-proposals",decision.id);
      const parsed=operationProposalSchema.safeParse(original?.proposal);
      if(!parsed.success)continue;
      const {createdAt:_created,...request}=parsed.data;
      if(digest(request)!==decision.requestDigest||digest(review.data)!==digest(parsed.data.input)||
        digest({decisionId:decision.id,target:decision.target,input:parsed.data.input,roleId:decision.roleId})!==review.revision)continue;
      if(parsed.data.proposer.kind==="slow"&&!await p.slowProposalCurrent?.(parsed.data))continue;
      const target=await p.resolveTarget(ctx.tenantId,decision.owner,parsed.data.target);
      if(!target||digest(target)!==digest(decision.target)||!await p.member(ctx.tenantId,decision.owner)||
        !await p.executorRole(ctx.tenantId,decision.roleId,target))continue;
      // Do not export arbitrary inputs, which may contain secrets. Exact revision is
      // visible with a bounded metadata summary; full payload review needs a typed redaction policy.
      items.push({id:review.id,proposalId:decision.proposalId,tenantId:ctx.tenantId,revision:review.revision,
        expiresAt:review.expiresAt,status:"awaiting_review",content:{capabilityId:review.capabilityId,
          operation:review.kind,roleId:decision.roleId,inputDigest:digest(parsed.data.input),payloadAvailable:false}});
    }
    await requireApprover();
    const last=rows[Math.min(limit,rows.length)-1];
    return {items,nextCursor:rows.length>limit&&last?{updatedAt:last.updatedAt,id:last.data.id}:null};
  }

  /** D03: owner-scoped durable effect evidence, never inferred from admission. */
  async terminalReceipt(ctx:PolicyContext,taskId:string,stepId:string) {
    const p=this.ports;
    const requireMember=async()=>{
      if(ctx.actor.kind!=="human"||ctx.actor.active!==true||ctx.actor.tenantId!==ctx.tenantId||
        !await p.member(ctx.tenantId,ctx.actor.id))throw new AppError("RECEIPT_SCOPE_DENIED",403);
    };
    await requireMember();
    const owner=ctx.actor.id;
    const task=await p.store.get<AgentTask>(owner,"tasks",taskId);
    if(!task||task.id!==taskId||task.tenantId!==ctx.tenantId||task.assignedBy!==owner||task.kind!=="operation")
      throw new AppError("RECEIPT_NOT_FOUND",404);
    const op=task.state.operation as {decisionId?:string;procedure?:{steps?:{id:string;capabilityId:string}[]};digests?:Record<string,string>;results?:Record<string,unknown>}|undefined;
    const step=op?.procedure?.steps?.find(s=>s.id===stepId);
    const pin=step&&op?.digests?.[step.capabilityId];
    if(!step||!pin||!op?.decisionId)throw new AppError("RECEIPT_NOT_FOUND",404);
    const decision=await p.store.get<DecisionRecord>(KERNEL_OWNER,"operation-decisions",op.decisionId);
    if(!decision||decision.tenantId!==ctx.tenantId||decision.owner!==owner||decision.taskId!==taskId||decision.status!=="accepted"||
      (decision.target.kind==="capability"?decision.target.id!==step.capabilityId||decision.target.digest!==pin:
        decision.target.digests?.[step.capabilityId]!==pin||!decision.target.procedure?.steps.some(s=>s.id===stepId&&s.capabilityId===step.capabilityId)))
      throw new AppError("RECEIPT_NOT_FOUND",404);
    const claimId=makeIdempotencyKey("computer",{keyVersion:2,tenantId:ctx.tenantId,owner,
      operation:{kind:"task",id:taskId},stepId,capabilityId:step.capabilityId}).key;
    type Claim={id:string;tenantId:string;owner:string;operation:{kind:string;id:string};stepId:string;capabilityId:string;
      keyVersion:number;status:string;outcome?:string;bindingDigest?:string;structuredResult?:CapabilityStepReceipt;structuredResultDigest?:string;doneAt?:string};
    const claim=await p.store.get<Claim>(ctx.tenantId,"idempotency-claims",claimId);
    const base={tenantId:ctx.tenantId,owner,taskId,stepId,capabilityId:step.capabilityId,contractDigest:pin,taskStatus:task.status};
    if(!claim){await requireMember();return {...base,status:"unconfirmed" as const,outcome:"unknown" as const};}
    if(claim.id!==claimId||claim.tenantId!==ctx.tenantId||claim.owner!==owner||claim.operation?.kind!=="task"||
      claim.operation.id!==taskId||claim.stepId!==stepId||claim.capabilityId!==step.capabilityId||claim.keyVersion!==2)
      throw new AppError("RECEIPT_BINDING_INVALID",409);
    const receipt=claim.structuredResult;
    if(claim.status==="done"&&claim.outcome==="confirmed"&&receipt&&receipt.outcome==="confirmed"&&
      receipt.tenantId===ctx.tenantId&&receipt.owner===owner&&receipt.operationId===taskId&&receipt.stepId===stepId&&
      receipt.capabilityId===step.capabilityId&&receipt.claimId===claimId&&receipt.contractDigest===pin&&
      receipt.bindingDigest===claim.bindingDigest&&claim.structuredResultDigest===receiptDigest(receipt)){
      await requireMember();
      if(receiptDigest(await p.store.get(ctx.tenantId,"idempotency-claims",claimId))!==receiptDigest(claim))
        throw new AppError("RECEIPT_CHANGED",409);
      return {...base,status:"confirmed" as const,outcome:"confirmed" as const,claimId,
        evidence:{receiptDigest:claim.structuredResultDigest,completedAt:claim.doneAt}};
    }
    await requireMember();
    return {...base,status:"unconfirmed" as const,outcome:claim.status==="accepted"?"accepted" as const:"unknown" as const};
  }

  async authorize(raw: OperationProposal, ctx: PolicyContext): Promise<AuthorityDecision> {
    const p = this.ports;
    const proposal = operationProposalSchema.parse(raw);
    const decisionId = digest([proposal.tenantId, proposal.idempotencyKey]);
    const { createdAt: _c, ...request } = proposal;
    const requestDigest = digest(request);
    const rejected = (reason: string): AuthorityDecision => ({ status: "denied", proposalId: proposal.id, reason });
    if (proposal.tenantId !== ctx.tenantId || ctx.actor.tenantId !== ctx.tenantId) return rejected("TENANT_MISMATCH");
    if (ctx.actor.active !== true) return rejected("PRINCIPAL_NOT_MEMBER");
    if (proposal.proposer.kind === "human" &&
        (ctx.actor.kind !== "human" || ctx.actor.id !== proposal.proposer.actorId)) return rejected("PROPOSER_MISMATCH");
    if (proposal.proposer.kind === "slow") {
      if (ctx.actor.kind !== "agent" || ctx.actor.id !== proposal.proposer.actorId || ctx.actor.roleId !== proposal.executorRoleId) return rejected("PROPOSER_MISMATCH");
      if (!await p.slowProposalCurrent?.(proposal, true)) return rejected("SLOW_PROVENANCE_DENIED");
    }

    const deny = async (reason: string, ruleIds: string[] = [], target?: ResolvedTarget) => {
      const record: DecisionRecord = { id: decisionId, tenantId: proposal.tenantId, owner: "", requestDigest, proposerKind: proposal.proposer.kind,
        proposalId: proposal.id, target: target ?? ({} as ResolvedTarget), status: "denied", reason, ruleIds };
      const saved = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-decisions", record);
      if (!saved) return rejected(reason);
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
      if (!trigger) return rejected("TRIGGER_UNAVAILABLE");
      principal = trigger.principal;
      if (!principal) return rejected("TRIGGER_PRINCIPAL_REQUIRED");
    }
    const member = await p.member(proposal.tenantId, principal);
    if (!member) return rejected("PRINCIPAL_NOT_MEMBER");
    const existing = await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", decisionId);
    if (existing && existing.owner !== principal && existing.status !== "denied") return rejected("PROPOSER_MISMATCH");
    const original = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-proposals", { id: decisionId, proposal });
    if (!original) {
      const prior = await p.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", decisionId);
      if (!prior) throw new AppError("PROPOSAL_MISSING", 409);
      const { createdAt: _prior, ...priorRequest } = prior.proposal;
      if (digest(priorRequest) !== requestDigest) throw new AppError("OPERATION_IDEMPOTENCY_CONFLICT", 409);
    }

    const target = await p.resolveTarget(proposal.tenantId, principal, proposal.target);
    if (!target) return deny("TARGET_NOT_INSTALLED");
    if (proposal.proposer.kind === "slow" && target.kind === "sop" && !target.procedure) return deny("SLOW_GOVERNED_PROCEDURE_REQUIRED", [], target);
    if (!await p.validateInput(proposal.tenantId, target, proposal.input)) return deny("INPUT_INVALID", [], target);
    if (!proposal.executorRoleId) return deny("EXECUTOR_ROLE_REQUIRED", [], target);
    if (!await p.executorRole(proposal.tenantId, proposal.executorRoleId, target)) return deny("EXECUTOR_ROLE_DENIED", [], target);

    const stored = await p.rules(proposal.tenantId);
    const verdict = evaluateAuthority(stored.length ? stored : defaultAuthorityRules(proposal.tenantId), {
      tenantId: proposal.tenantId, proposer: proposal.proposer.kind, actorId: principal, roles: member.roles,
      triggerId: proposal.proposer.kind === "system" ? proposal.proposer.triggerId : undefined,
      target: { kind: target.kind, id: target.id, tags: target.tags, risk: target.risk, effects: target.effects },
    });
    if (verdict.effect === "deny") return rejected("POLICY_DENIED");
    if (existing) {
      if (existing.status === "accepted" && (digest(existing.target) !== digest(target) || (!existing.reviewId && (verdict.effect === "review" || target.requiresApproval)))) return rejected("AUTHORITY_CHANGED");
      if (existing.requestDigest !== requestDigest) throw new AppError("OPERATION_IDEMPOTENCY_CONFLICT", 409);
      if (existing.status === "accepted" && existing.taskId && !existing.reviewId)
        await p.release(existing.owner, existing.taskId, "");
      return this.view(existing);
    }
    // Un contrato que exige aprobacion la exige siempre: ninguna regla la quita.
    const review = verdict.effect === "review" || target.requiresApproval;

    const base = { id: decisionId, tenantId: proposal.tenantId, owner: principal, requestDigest, proposerKind: proposal.proposer.kind,
      proposalId: proposal.id, target, roleId: proposal.executorRoleId, ruleIds: verdict.ruleIds };
    if (review) {
      const revision = digest({ decisionId, target, input: proposal.input, roleId: proposal.executorRoleId });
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
      if (!saved) throw new AppError("OPERATION_ADMISSION_RACE_RETRY", 409);
      await p.audit(proposal.tenantId, "kernel.operation.review_opened", { decisionId, reviewId });
      return { status: "pending_approval", proposalId: proposal.id, reviewId, revision };
    }
    const task = await p.enqueue({ key: decisionId, tenantId: proposal.tenantId, owner: principal,
      roleId: proposal.executorRoleId, target, proposal, held: true });
    const saved = await p.store.insertIfAbsent(KERNEL_OWNER, "operation-decisions",
      { ...base, status: "accepted", taskId: task.taskId } satisfies DecisionRecord);
    if (!saved) throw new AppError("OPERATION_ADMISSION_RACE_RETRY", 409);
    await p.release(principal, task.taskId, "");
    await p.audit(proposal.tenantId, "kernel.operation.accepted", { decisionId, taskId: task.taskId });
    return { status: "accepted", proposalId: proposal.id, receiptId: decisionId, taskId: task.taskId };
  }

  async decide(reviewId: string, revision: string, decision: "approve" | "reject", ctx: PolicyContext): Promise<AuthorityDecision> {
    const p = this.ports;
    const pointer = await p.store.get<{ decisionId: string; owner: string }>(KERNEL_OWNER, "operation-reviews", reviewId);
    const record = pointer && await p.store.get<DecisionRecord>(KERNEL_OWNER, "operation-decisions", pointer.decisionId);
    const review = pointer && await p.store.get<ReviewRecord>(pointer.owner, "actions", reviewId);
    // Una revision de otra empresa no existe para quien pregunta.
    if (!pointer || !record || !review || record.tenantId !== ctx.tenantId || review.tenantId !== ctx.tenantId)
      throw new AppError("Review not found", 404);
    if (pointer.owner !== record.owner || review.principal !== record.owner || review.operationDecisionId !== record.id || record.reviewId !== reviewId || review.id !== reviewId || review.hash !== revision || review.revision !== revision || record.revision !== revision) throw new AppError("REVIEW_REVISION_MISMATCH", 409);
    if (ctx.actor.kind !== "human") throw new AppError("REVIEW_REQUIRES_HUMAN", 403);
    const approver = await p.member(ctx.tenantId, ctx.actor.id);
    if (!approver?.canApprove) throw new AppError("REVIEW_APPROVER_DENIED", 403);
    if (ctx.actor.tenantId !== ctx.tenantId || ctx.actor.active !== true) throw new AppError("REVIEW_APPROVER_DENIED", 403);
    if (record.status === "denied") return this.view(record);
    if (record.status === "accepted" && decision !== "approve") throw new AppError("REVIEW_ALREADY_DECIDED",409);
    const at = p.now().toISOString();
    const atomic = <T>(fn:()=>Promise<T>):Promise<T> => {
      if(!p.transaction)throw new AppError("REVIEW_TRANSACTION_REQUIRED",503);
      return p.transaction(fn);
    };
    const close = async (status: "denied", reason: string) => {
      const result=await atomic(async()=>{
      const closed = await p.store.compareAndSwap(pointer.owner, "actions", reviewId, { status: "awaiting_review",hash:revision,revision,operationDecisionId:record.id,principal:record.owner,tenantId:ctx.tenantId },
        { status: "rejected", approvedBy: ctx.actor.id, decidedAt: at });
      if (!closed && review.status !== "rejected") throw new AppError("REVIEW_ALREADY_DECIDED", 409);
      const done = await p.store.compareAndSwap<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id,
        { status: "pending_approval",revision,reviewId,tenantId:ctx.tenantId,owner:record.owner }, { status, reason });
      if(!done)throw new AppError("REVIEW_RECOVERY_CONFLICT",409);
      return this.view(done);
      });
      await p.audit(ctx.tenantId, "kernel.operation.denied", { decisionId: record.id, reason });
      return result;
    };
    if (decision === "reject") return close("denied", "REVIEW_REJECTED");
    if (Date.parse(review.expiresAt) <= p.now().getTime()) return close("denied", "REVIEW_EXPIRED");

    // Revalidar en el momento de aprobar: el objetivo o la politica pudieron cambiar.
    const proposal = (await p.store.get<{ proposal: OperationProposal }>(KERNEL_OWNER, "operation-proposals", record.id))?.proposal;
    if (!proposal) throw new AppError("PROPOSAL_MISSING", 409);
    const {createdAt: _storedAt, ...storedRequest} = operationProposalSchema.parse(proposal);
    if (digest(storedRequest) !== record.requestDigest || digest(review.data) !== digest(proposal.input)) throw new AppError("REVIEW_BINDING_MISMATCH",409);
    if (proposal.proposer.kind === "slow" && !await p.slowProposalCurrent?.(proposal)) {
      if (record.status === "accepted") throw new AppError("SLOW_PROVENANCE_DENIED",409);
      return close("denied", "SLOW_PROVENANCE_DENIED");
    }
    const target = await p.resolveTarget(record.tenantId, record.owner, proposal.target);
    if (!target || target.digest !== record.target.digest) return close("denied", "TARGET_CHANGED");
    const member = await p.member(record.tenantId, record.owner);
    if (!member) return close("denied", "PRINCIPAL_NOT_MEMBER");
    if (!record.roleId || !await p.executorRole(record.tenantId, record.roleId, target)) return close("denied", "EXECUTOR_ROLE_DENIED");
    if (!await p.validateInput(record.tenantId,target,proposal.input)) return close("denied","INPUT_INVALID");
    if (proposal.proposer.kind === "system") {
      const trigger = await p.trigger(record.tenantId,proposal.proposer.triggerId,proposal.target);
      if (trigger?.principal !== record.owner) return close("denied","TRIGGER_UNAVAILABLE");
    }
    if (digest({ decisionId:record.id,target,input:proposal.input,roleId:record.roleId }) !== revision)
      return close("denied","TARGET_CHANGED");
    const stored = await p.rules(record.tenantId);
    const verdict = evaluateAuthority(stored.length ? stored : defaultAuthorityRules(record.tenantId), {
      tenantId: record.tenantId, proposer: proposal.proposer.kind, actorId: record.owner, roles: member.roles,
      triggerId: proposal.proposer.kind === "system" ? proposal.proposer.triggerId : undefined,
      target: { kind: target.kind, id: target.id, tags: target.tags, risk: target.risk, effects: target.effects },
    });
    if (verdict.effect === "deny") return close("denied", "POLICY_DENIED");

    if (review.status === "executing" || review.status === "succeeded") {
      if (!review.taskId || (record.taskId && record.taskId !== review.taskId)) throw new AppError("REVIEW_BINDING_MISMATCH",409);
      const recovered = record.status === "accepted" ? record : await p.store.compareAndSwap<DecisionRecord>(
        KERNEL_OWNER,"operation-decisions",record.id,{status:"pending_approval"},{status:"accepted",taskId:review.taskId});
      if (!recovered) throw new AppError("REVIEW_RECOVERY_CONFLICT",409);
      if (review.status === "executing") await p.release(record.owner,review.taskId,reviewId);
      return this.view(recovered);
    }
    if (record.status !== "pending_approval" || review.status !== "awaiting_review") throw new AppError("REVIEW_ALREADY_DECIDED",409);
    // La tarea nace retenida; la revision se liga a ella antes de soltarla.
    const task = await p.enqueue({ key: record.id, tenantId: record.tenantId, owner: record.owner,
      roleId: record.roleId!, target, proposal, held: true });
    await atomic(async()=>{
    const bound = await p.store.compareAndSwap(pointer.owner, "actions", reviewId, { status: "awaiting_review",hash:revision,revision,operationDecisionId:record.id,principal:record.owner,tenantId:ctx.tenantId },
      { status: "executing", approvedBy: ctx.actor.id, decidedAt: at, taskId: task.taskId });
    if (!bound) {
      throw new AppError("REVIEW_RECOVERY_CONFLICT",409);
    }
    const admitted = await p.store.compareAndSwap<DecisionRecord>(KERNEL_OWNER, "operation-decisions", record.id, { status: "pending_approval",revision,reviewId,tenantId:ctx.tenantId,owner:record.owner },
      { status: "accepted", taskId: task.taskId });
    if (!admitted) throw new AppError("REVIEW_RECOVERY_CONFLICT",409);
    });
    await p.release(record.owner, task.taskId, reviewId);
    await p.audit(ctx.tenantId, "kernel.operation.approved", { decisionId: record.id, reviewId, taskId: task.taskId });
    return { status: "accepted", proposalId: record.proposalId, receiptId: record.id, taskId: task.taskId };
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
