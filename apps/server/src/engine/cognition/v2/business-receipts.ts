import { z } from "zod";
import type { Store } from "../../../db.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import { digest } from "./storage.ts";

const id = z.string().min(1).max(200);
const originSchema=z.strictObject({threadId:id,runId:id,inputEventId:id});
const operationSchema = z.strictObject({ kind: z.enum(["task", "turn", "request"]), id });
const receiptSchema = z.object({
  id, tenantId: id, owner: id, operation: operationSchema, stepId: id, capabilityId: id,
  status: z.enum(["claimed", "done", "accepted", "failed", "outcome_unknown"]),
  outcome: z.string().max(100).nullish(),
  fence: z.number().int().positive(),
  attemptId: id,
  keyVersion: z.literal(2),
  reconciliation: z.object({ outcome: z.enum(["executed", "not_executed"]) }).optional(),
});

export type BusinessOperation = z.infer<typeof operationSchema>;

/** Private claim evidence, not a proof of causal origin or an execution authorization. */
export class BusinessReceiptReader {
  constructor(private readonly db: Store,
    private readonly context: Pick<ContextServingFacade, "assertAuthorized" | "projections">,
    private readonly physicalOwner:(tenantId:string,owner:string)=>string=(_tenant,owner)=>owner) {}

  async readTurn(identity: CognitiveIdentity, origin: { threadId: string; runId: string; inputEventId: string }) {
    await this.context.assertAuthorized(identity);
    if (identity.actorId !== identity.owner) throw Error("BUSINESS_RECEIPT_DENIED");
    const exact = originSchema.parse(origin);
    const rows = await this.db.select<{ id: string; data: { id: string; tenantId: string; assignedBy: string; state: { humanOrigin?: unknown } } }>(
      `SELECT id,data FROM records WHERE owner=$1 AND kind='tasks'
       AND data->>'tenantId'=$2 AND data->>'assignedBy'=$3
       AND data->'state'->'humanOrigin'=$4::jsonb ORDER BY id LIMIT 11`,
      [this.physicalOwner(identity.tenantId,identity.owner), identity.tenantId, identity.actorId, JSON.stringify(exact)]);
    const tasks = [];
    let incomplete = false;
    for (const row of rows.slice(0,10)) {
      if (!id.safeParse(row.id).success || row.data.id!==row.id || await this.context.projections.revoked(identity.tenantId,row.id)) { incomplete=true; continue; }
      const result = await this.read(identity, { kind: "task", id: row.id });
      const current = await this.db.get<typeof row.data>(this.physicalOwner(identity.tenantId,identity.owner),"tasks",row.id);
      if (!current || current.id!==row.id || current.tenantId !== identity.tenantId || current.assignedBy !== identity.actorId ||
          !originSchema.safeParse(current.state?.humanOrigin).success || digest(current.state.humanOrigin) !== digest(exact) ||
          await this.context.projections.revoked(identity.tenantId,row.id)) { incomplete=true; continue; }
      tasks.push({ taskId: row.id, receipts: result.receipts.slice(0,10), truncated: result.truncated || result.receipts.length > 10 });
    }
    await this.context.assertAuthorized(identity);
    return { tasks, truncated: rows.length > 10 || incomplete };
  }

  async read(identity: CognitiveIdentity, input: BusinessOperation) {
    const operation = operationSchema.parse(input);
    await this.context.assertAuthorized(identity);
    if (identity.actorId !== identity.owner) throw Error("BUSINESS_RECEIPT_DENIED");
    const rows = await this.db.select<{ id: string; data: unknown }>(
      `SELECT id,data FROM records WHERE owner=$1 AND kind='idempotency-claims'
       AND data->>'tenantId'=$4 AND data->>'owner'=$2 AND data->'operation'=$3::jsonb
       ORDER BY id LIMIT 101`,
      [this.physicalOwner(identity.tenantId,identity.tenantId), identity.owner, JSON.stringify(operation),identity.tenantId]);
    const receipts = [];
    let incomplete = false;
    for (const row of rows.slice(0,100)) {
      const parsed = receiptSchema.safeParse(row.data);
      if (!parsed.success || parsed.data.id !== row.id ||
          parsed.data.tenantId !== identity.tenantId || parsed.data.owner !== identity.owner ||
          parsed.data.operation.kind !== operation.kind || parsed.data.operation.id !== operation.id ||
          await this.context.projections.revoked(identity.tenantId,row.id)) { incomplete=true; continue; }
      const current=await this.db.get<unknown>(this.physicalOwner(identity.tenantId,identity.tenantId),"idempotency-claims",row.id);
      if(digest(current)!==digest(row.data) || await this.context.projections.revoked(identity.tenantId,row.id)) { incomplete=true; continue; }
      const { id, stepId, capabilityId, status, fence, attemptId, outcome, reconciliation } = parsed.data;
      receipts.push({ id, stepId, capabilityId, status, fence, attemptId,
        dispatch: outcome === "not_dispatched" && status === "failed" ? "not_dispatched" as const : "not_established" as const,
        confirmation: status === "done" && outcome === "confirmed" ? "adapter_confirmed" as const : "unconfirmed" as const,
        effectState: businessEffectState(status,outcome), ...(reconciliation ? { reconciled: reconciliation.outcome } : {}) });
    }
    await this.context.assertAuthorized(identity);
    return { operation, receipts, truncated: rows.length > 100 || incomplete, authority: "none" as const };
  }
}

/** A claim is not authorization, and adapter acceptance is not confirmation. */
export function businessEffectState(status:string,outcome?:string|null) {
  if(status==="done" && outcome==="confirmed") return "adapter_confirmed" as const;
  if(status==="accepted" && outcome==="accepted") return "accepted_unconfirmed" as const;
  if(status==="failed" && ["not_dispatched","rejected_before_dispatch","failed_without_effect"].includes(outcome??""))
    return "no_effect_declared" as const;
  if(status==="claimed" && outcome==null) return "pending" as const;
  return "uncertain" as const;
}

/** Metadata only, derived from the exact turn-bound reader. Do not equate
 * an accepted request, an empty receipt list or a failed claim with success. */
export function summarizeBusinessTurn(result:Awaited<ReturnType<BusinessReceiptReader["readTurn"]>>,maxBytes=4000){
  if(!Number.isSafeInteger(maxBytes)||maxBytes<256||maxBytes>8000)throw Error("BUSINESS_SUMMARY_BUDGET");
  const rows=result.tasks.flatMap(t=>t.receipts.map(r=>({
    taskId:t.taskId,receiptId:r.id,stepId:r.stepId,capabilityId:r.capabilityId,
    attemptId:r.attemptId,fence:r.fence,status:r.status,effectState:r.effectState,
    dispatch:r.dispatch,confirmation:r.confirmation,...(r.reconciled?{reconciled:r.reconciled}:{}),
  })));
  const incomplete=result.truncated||result.tasks.some(t=>t.truncated||!t.receipts.length);
  const visible=rows.slice(0,20);
  const render=()=>({receipts:visible,omitted:rows.length-visible.length,
    incomplete:incomplete||visible.length!==rows.length,authority:"none" as const});
  while(visible.length&&Buffer.byteLength(JSON.stringify(render()),"utf8")>maxBytes)visible.pop();
  return render();
}
