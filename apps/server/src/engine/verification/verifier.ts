// VERIFIER_V1 - determina si un Outcome cumple un Goal.

import type {
  Goal,
  Outcome,
  VerificationResult,
} from "../../../../../packages/domain/src/index.ts";
import type { OutcomeMetric } from "../../../../../packages/domain/src/outcome.ts";

export interface Verifier {
  verify(goal: Goal, outcome: Outcome): Promise<VerificationResult>;
}

export class DeterministicVerifier implements Verifier {
  async verify(goal: Goal, outcome: Outcome): Promise<VerificationResult> {
    const satisfied: string[] = [];
    const failed: string[] = [];
    const missing: string[] = [];

    for (const criterion of goal.successCriteria) {
      const matches = outcome.metrics.filter((m) => m.key === criterion.key);
      if (matches.length > 1) { failed.push(criterion.id); continue; }
      const metric: OutcomeMetric | undefined = matches[0];
      if (!metric) {
        missing.push(criterion.key);
        continue;
      }
      const ok = this.evaluate(metric.value, criterion.operator, criterion.value);
      if (ok) satisfied.push(criterion.id);
      else failed.push(criterion.id);
    }

    // VERIFIER_CRITERIA_REQUIRED_V1 - un goal sin criterios no se puede
    // verificar. Antes el bucle vacio dejaba `failed` y `missing` a cero y el
    // veredicto era `verified: true`: el ciclo del Business OS firmaba exito
    // sin haber comprobado nada.
    const hasCriteria = goal.successCriteria.length > 0;
    // VERIFIER_OUTCOME_STATUS_V1 (core-10 PS-02 O74): criteria alone cannot certify failed work.
    const verified = outcome.status === "achieved" && hasCriteria && failed.length === 0 && missing.length === 0;
    return {
      verified,
      reason: !hasCriteria
        ? "El goal no declara criterios de exito: no se puede verificar"
        : outcome.status !== "achieved"
          ? "El resultado no está logrado"
          : verified
          ? `Se cumplen ${satisfied.length} criterios`
          : `Fallan ${failed.length} y faltan ${missing.length} criterios`,
      missing,
      satisfiedCriteria: satisfied,
      failedCriteria: failed,
      confidence: 1,
      method: "deterministic",
      verifiedAt: new Date().toISOString(),
    };
  }

  private evaluate(actual: number, op: string, expected: unknown): boolean {
    // VERIFIER_FINITE_METRICS_V1 (core-10 PS-01 O75): no implicit numeric coercion.
    if (typeof expected !== "number" || !Number.isFinite(expected) || !Number.isFinite(actual)) return false;
    const exp = expected;
    switch (op) {
      case ">=": return actual >= exp;
      case "<=": return actual <= exp;
      case "==": return actual === exp;
      case "!=": return actual !== exp;
      case ">": return actual > exp;
      case "<": return actual < exp;
      default: return false;
    }
  }
}