import type { Store } from "../../db.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { AppError } from "../../errors.ts";
import type { EventBus } from "../events/bus.ts";
import { eventEnvelopeSchema } from "../events/schemas.ts";
import { digest } from "../cognition/v2/storage.ts";
import type { PatternCompiler } from "./pattern-compiler.ts";
import { activateApprovedPattern, reconcilePatternActivation, stageApprovedPattern } from "./pattern-publication.ts";

export type PatternScope = { tenantId: string; actorId: string; owner: string };
type Purpose = "pattern-stage" | "pattern-activation";
type EventEvidence = {draftDigest:string;activationDigest:string;approvalId:string;sopId:string;sopVersion:number};

/** Consumer-side boundary only. The authority owner must provide a trusted
 * adapter that resolves a durable, exact, unexpired human review and rechecks
 * current policy/revocation. operation.execute reviews are not interchangeable.
 * No HTTP input, boolean flag, or approvalId alone implements this port. */
export interface PatternApprovalPort {
  assertApproved(request: { purpose: Purpose; scope: PatternScope; digest: string; approvalId: string }): Promise<void>;
}

/** Human-operated publication using the existing compiler, store and bus.
 * Absent an authority adapter, mutations remain closed. Read reconciliation
 * can inspect previously published state without granting execution authority. */
export class PatternLifecycle {
  constructor(
    private readonly raw: Store,
    private readonly db: TenantScopedStore,
    private readonly compiler: PatternCompiler,
    private readonly bus: EventBus,
    private readonly authorize: (scope: PatternScope) => Promise<void>,
    private readonly approvals?: PatternApprovalPort,
  ) {}

  private async assertHuman(scope: PatternScope): Promise<void> {
    const current = currentTenantScope();
    if (!current || current.tenantId !== scope.tenantId || current.actorId !== scope.actorId || scope.owner !== scope.actorId)
      throw new AppError("Acceso denegado", 403);
    await this.authorize(scope);
  }

  private assertIndependentTransaction(): void {
    if (this.raw.inTransaction) throw new AppError("PATTERN_OUTER_TRANSACTION_DENIED", 409);
    if (!this.db.usesTransactionStore(this.raw) || !this.bus.usesTransactionStore(this.raw))
      throw new AppError("PATTERN_TRANSACTION_STORE_MISMATCH", 503);
  }

  private approval(purpose: Purpose, scope: PatternScope, draftDigest: string) {
    return async (actual: PatternScope, value: string, approvalId: string) => {
      await this.assertHuman(actual);
      if (digest(actual) !== digest(scope)) throw new AppError("PATTERN_APPROVAL_SCOPE_MISMATCH", 403);
      const port = this.approvals;
      if (!port) throw new AppError("PATTERN_APPROVAL_UNAVAILABLE", 503);
      // Activation's existing digest already binds purpose, scope, draft and
      // exact procedure. Stage's historical argument is the bare draft digest;
      // bind its purpose and scope at the authority boundary.
      if (purpose === "pattern-stage" && value !== draftDigest)
        throw new AppError("PATTERN_APPROVAL_DIGEST_MISMATCH", 403);
      const boundDigest = purpose === "pattern-stage"
        ? digest({ purpose, scope, draftDigest }) : value;
      await port.assertApproved({ purpose, scope, digest: boundDigest, approvalId });
      await this.assertHuman(actual);
    };
  }

  async stage(scope: PatternScope, input: unknown, draftDigest: string, approvalId: string) {
    await this.assertHuman(scope);
    if (!this.approvals) throw new AppError("PATTERN_APPROVAL_UNAVAILABLE", 503);
    this.assertIndependentTransaction();
    return stageApprovedPattern(this.db,scope,input,draftDigest,approvalId,{
      compiler:this.compiler,assertApproved:this.approval("pattern-stage",scope,draftDigest),
    });
  }

  async activate(scope: PatternScope, input: unknown, draftDigest: string, approvalId: string) {
    await this.assertHuman(scope);
    if (!this.approvals) throw new AppError("PATTERN_APPROVAL_UNAVAILABLE", 503);
    this.assertIndependentTransaction();
    const result = await activateApprovedPattern(this.db,scope,input,draftDigest,approvalId,{
      compiler:this.compiler,bus:this.bus,assertApproved:this.approval("pattern-activation",scope,draftDigest),
    });
    // Do not present an event staged inside a transaction as a durable outcome.
    const verified = await this.reconcile(scope,draftDigest);
    if (verified.state !== "active") return {state:"uncertain" as const,authority:"none" as const};
    return {...result,state:"active" as const};
  }

  async reconcile(scope: PatternScope, draftDigest: string) {
    await this.assertHuman(scope);
    this.assertIndependentTransaction();
    return reconcilePatternActivation(this.db,scope,draftDigest,
      (actual)=>this.assertHuman(actual),
      (actual,id,expected)=>this.verifyCommittedEvent(actual,id,expected));
  }

  private async verifyCommittedEvent(scope: PatternScope, id: string, expected: EventEvidence): Promise<boolean> {
    if (this.raw.inTransaction) return false;
    await this.assertHuman(scope);
    // Primary journal is written by StoreSink in the same transaction. Read
    // exact physical owner through the scoped store, never a truncated scan.
    const raw = await this.db.get(scope.actorId,"system-events",id);
    const parsed = eventEnvelopeSchema.safeParse(raw);
    if (!parsed.success) return false;
    const event = parsed.data;
    return event.id === id && event.tenantId === scope.tenantId &&
      event.owner === scope.actorId && event.actorId === scope.actorId &&
      event.actorKind === "human" && event.causalKind === "root" &&
      event.type === "sop.pattern.activated" && event.source.kind === "context" &&
      event.source.id === "pattern-publication" &&
      event.correlationId === "pattern:" + expected.draftDigest &&
      typeof event.seq === "number" && Number.isSafeInteger(event.seq) && event.seq > 0 &&
      digest(event.payload) === digest(expected);
  }
}
