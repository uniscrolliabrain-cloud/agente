import { z } from "zod";
import type { Store } from "../../../db.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";

const id = z.string().min(1).max(200);
const operationSchema = z.strictObject({ kind: z.enum(["task", "turn", "request"]), id });
const receiptSchema = z.object({
  id, tenantId: id, owner: id, operation: operationSchema, stepId: id, capabilityId: id,
  status: z.enum(["claimed", "done", "accepted", "failed", "outcome_unknown"]),
  outcome: z.string().max(100).optional(),
  fence: z.number().int().positive(),
  attemptId: id,
  keyVersion: z.literal(2),
});

export type BusinessOperation = z.infer<typeof operationSchema>;

/** Private claim evidence, not a proof of causal origin or an execution authorization. */
export class BusinessReceiptReader {
  constructor(private readonly db: Store,
    private readonly context: Pick<ContextServingFacade, "assertAuthorized" | "projections">) {}

  async readTurn(identity: CognitiveIdentity, origin: { threadId: string; runId: string; inputEventId: string }) {
    await this.context.assertAuthorized(identity);
    if (identity.actorId !== identity.owner) throw Error("BUSINESS_RECEIPT_DENIED");
    const exact = z.strictObject({ threadId: id, runId: id, inputEventId: id }).parse(origin);
    const rows = await this.db.select<{ id: string; data: { tenantId: string; assignedBy: string; state: { humanOrigin?: unknown } } }>(
      `SELECT id,data FROM records WHERE owner=$1 AND kind='tasks'
       AND data->>'tenantId'=$2 AND data->>'assignedBy'=$3
       AND data->'state'->'humanOrigin'=$4::jsonb ORDER BY id LIMIT 11`,
      [identity.owner, identity.tenantId, identity.actorId, JSON.stringify(exact)]);
    const tasks = [];
    for (const row of rows.slice(0,10)) {
      if (!id.safeParse(row.id).success || await this.context.projections.revoked(identity.tenantId,row.id)) continue;
      const result = await this.read(identity, { kind: "task", id: row.id });
      const current = await this.db.get<typeof row.data>(identity.owner,"tasks",row.id);
      if (!current || current.tenantId !== identity.tenantId || current.assignedBy !== identity.actorId ||
          !current.state?.humanOrigin || JSON.stringify(current.state.humanOrigin, ["inputEventId","runId","threadId"]) !== JSON.stringify(exact, ["inputEventId","runId","threadId"]) ||
          await this.context.projections.revoked(identity.tenantId,row.id)) continue;
      tasks.push({ taskId: row.id, receipts: result.receipts.slice(0,10), truncated: result.truncated || result.receipts.length > 10 });
    }
    await this.context.assertAuthorized(identity);
    return { tasks, truncated: rows.length > 10 };
  }

  async read(identity: CognitiveIdentity, input: BusinessOperation) {
    const operation = operationSchema.parse(input);
    await this.context.assertAuthorized(identity);
    if (identity.actorId !== identity.owner) throw Error("BUSINESS_RECEIPT_DENIED");
    const rows = await this.db.select<{ id: string; data: unknown }>(
      `SELECT id,data FROM records WHERE owner=$1 AND kind='idempotency-claims'
       AND data->>'tenantId'=$1 AND data->>'owner'=$2 AND data->'operation'=$3::jsonb
       ORDER BY id LIMIT 101`,
      [identity.tenantId, identity.owner, JSON.stringify(operation)]);
    const receipts = [];
    for (const row of rows.slice(0,100)) {
      const parsed = receiptSchema.safeParse(row.data);
      if (!parsed.success || parsed.data.id !== row.id ||
          parsed.data.tenantId !== identity.tenantId || parsed.data.owner !== identity.owner ||
          parsed.data.operation.kind !== operation.kind || parsed.data.operation.id !== operation.id ||
          await this.context.projections.revoked(identity.tenantId,row.id)) continue;
      const { id, stepId, capabilityId, status, fence, attemptId, outcome } = parsed.data;
      receipts.push({ id, stepId, capabilityId, status, fence, attemptId,
        dispatch: outcome === "not_dispatched" && status === "failed" ? "not_dispatched" as const : "not_established" as const,
        confirmation: status === "done" && outcome === "confirmed" ? "adapter_confirmed" as const : "unconfirmed" as const });
    }
    await this.context.assertAuthorized(identity);
    return { operation, receipts, truncated: rows.length > 100, authority: "none" as const };
  }
}