// Registra los veredictos y cuenta el acuerdo solo cuando hubo una segunda opinión.
import { randomUUID } from "node:crypto";
import { currentTenantScope } from "../../tenant-scope.ts";
import type { Store } from "../../db.ts";
import type { EventBus } from "../events/bus.ts";
import type { VerificationObservation } from "./llm-verifier.ts";

export function verificationReports(bus: Pick<EventBus, "emit">) {
  return async ({ goal, result, deterministic, advisory }: VerificationObservation) => {
    const scope = currentTenantScope();
    if (!scope || scope.actorId !== goal.owner || scope.tenantId !== goal.tenantId) return;
    const options = { tenantId: scope.tenantId, actorId: scope.actorId, actorKind: "human" as const,
      correlationId: randomUUID(), causal: { kind: "root" as const } };
    const source = { kind: "context" as const, id: "verifier" };
    const executed = await bus.emit(goal.owner, "verification.executed", source, {
      goalId: goal.id, verified: result.verified, method: result.method, confidence: result.confidence, deterministic,
      ...(advisory === undefined ? {} : { advisory }),
    }, options);
    if (!executed.id || executed.error || (!executed.persisted && !executed.pendingCommit)) throw Error("VERIFICATION_EVENT_UNAVAILABLE");
    if (advisory === undefined || advisory === deterministic) return;
    const disagreement = await bus.emit(goal.owner, "verification.disagreement", source, {
      goalId: goal.id, deterministic, llm: advisory, advisoryOnly: true as const,
    }, { ...options, causal: { kind: "derived", causationId: executed.id } });
    if (disagreement.error || (!disagreement.persisted && !disagreement.pendingCommit)) throw Error("VERIFICATION_DISAGREEMENT_UNAVAILABLE");
  };
}

export async function readVerificationStats(db: Pick<Store, "select">, tenantId: string, now = Date.now()) {
  const since = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
  const rows = await db.select<{ method: string; executed: number; compared: number; disagreements: number }>(`
    SELECT COALESCE(data->'payload'->>'method', 'unknown') AS method,
      count(*)::int AS executed,
      count(*) FILTER (
        WHERE jsonb_typeof(data->'payload'->'advisory') = 'boolean'
          AND jsonb_typeof(data->'payload'->'deterministic') = 'boolean'
      )::int AS compared,
      count(*) FILTER (
        WHERE jsonb_typeof(data->'payload'->'advisory') = 'boolean'
          AND jsonb_typeof(data->'payload'->'deterministic') = 'boolean'
          AND data->'payload'->'advisory' <> data->'payload'->'deterministic'
      )::int AS disagreements
    FROM records
    WHERE kind = 'system-events' AND data->>'tenantId' = $1 AND data->>'type' = 'verification.executed'
      AND data->>'emittedAt' >= $2
    GROUP BY 1`, [tenantId, since]);
  const byMethod = Object.fromEntries(rows.map(row => [row.method, row.executed]));
  const totalExecuted = rows.reduce((sum, row) => sum + row.executed, 0);
  const compared = rows.reduce((sum, row) => sum + row.compared, 0);
  const totalDisagreements = rows.reduce((sum, row) => sum + row.disagreements, 0);
  return { since, totalExecuted, compared, totalDisagreements, byMethod,
    agreementRate: compared ? (compared - totalDisagreements) / compared : null };
}
