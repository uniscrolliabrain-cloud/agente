// LEARNING_OBSERVER_CYCLE_V2 - llamado al final del ciclo por el orquestador.
// LEARNING_OBSERVER_V1 - observa cada ejecucion y guarda hechos/patrones/fallos.

import { createHash } from "node:crypto";
import type { Store } from "../../db.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";
import type {
  Goal,
  Outcome,
  Plan,
} from "../../../../../packages/domain/src/index.ts";
import type {
  FailureLesson,
  LearningFact,
  LearningPattern,
  ProceduralLearning,
} from "../../../../../packages/domain/src/learning.ts";

export interface Observation {
  tenantId: string;
  goal: Goal;
  plan: Plan;
  outcome: Outcome;
}

export class LearningObserver {
  constructor(private readonly db: Store | TenantScopedStore) {}

  async observe(input: Observation): Promise<void> {
    const tenantId = input.tenantId;
    if ((input.goal.tenantId && input.goal.tenantId !== tenantId) ||
        (input.plan.tenantId && input.plan.tenantId !== tenantId) ||
        (input.plan.goalId && input.plan.goalId !== input.goal.id))
      throw Error("LEARNING_OBSERVATION_SCOPE_MISMATCH");
    if (!tenantId || !input.goal.id || !input.plan.id || input.plan.steps.length>100 || input.outcome.evidence.length>100 ||
        input.outcome.evidence.some(e=>typeof e.id!=="string"||!e.id.trim()||e.id.length>200))throw Error("LEARNING_OBSERVATION_BUDGET");
    // Serialize updates for this tenant using the existing durable sequence
    // lock. Admission and all derived records commit or roll back together.
    const observationId = createHash("sha256").update(JSON.stringify([
      tenantId, input.goal.id, input.plan.id, input.plan.version ?? 1,
      input.outcome.status, input.outcome.verified === true,
      [...new Set(input.outcome.evidence.map(e => e.id))].sort(),
    ])).digest("hex");
    await this.db.transaction(async () => {
      await this.db.nextSequence(tenantId, "learning-observation");
      const admitted = await this.db.insertIfAbsent(tenantId, "learning-observations", {
        id: observationId, tenantId, goalId: input.goal.id, planId: input.plan.id,
        planVersion: input.plan.version ?? 1,
      });
      if (!admitted) return;
      await this.record(input, observationId);
    });
  }

  private async record(input: Observation, observationId: string): Promise<void> {
    const now = new Date().toISOString();
    const tenantId = input.tenantId;

    // LEARNING_VERIFIED_SUCCESS_V1 (core-10 PS-04 O80/M63).
    const confirmed = input.outcome.status === "achieved" && input.outcome.verified === true && input.outcome.evidence.length > 0;
    if (confirmed) {
      const fact: LearningFact = {
        id: `fact-${observationId}`,
        tenantId,
        text: `Goal "${input.goal.title}" logrado con plan ${input.plan.id}`,
        source: `goal:${input.goal.id}`,
        confidence: 0.9,
        evidenceIds: [...new Set(input.outcome.evidence.map(e => e.id))].sort(),
        timesUsed: 0,
        successRate: 1,
        createdAt: now,
      };
      await this.db.put(tenantId, "learning-facts", fact);
    }

    // Patron: misma firma de plan.
    const signature = input.plan.steps.map((s) => s.capabilityId ?? s.id).join(">");
    const existing = await this.db.get<LearningPattern>(
      tenantId,
      "learning-patterns",
      `pattern-${signature}`,
    );
    if (existing) {
      existing.successCount += confirmed ? 1 : 0;
      existing.failureCount += input.outcome.status === "failed" ? 1 : 0;
      existing.updatedAt = now;
      await this.db.put(tenantId, "learning-patterns", existing);
    } else {
      const pattern: LearningPattern = {
        id: `pattern-${signature}`,
        tenantId,
        goalKind: input.goal.title.slice(0, 100),
        planSignature: signature,
        successCount: confirmed ? 1 : 0,
        failureCount: input.outcome.status === "failed" ? 1 : 0,
        avgDurationMs: 0,
        proposedAsSop: false,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.put(tenantId, "learning-patterns", pattern);
    }

    // LEARNING_OBSERVER_V2 - fallo: acumula ocurrencias.
    if (input.outcome.status === "failed" || input.outcome.status === "blocked") {
      const sig = createHash("sha256").update(input.outcome.summary.slice(0,200)).digest("hex");
      const lessonId = `lesson-${sig}`;
      const existing = await this.db.get<FailureLesson>(tenantId, "failure-lessons", lessonId);
      if (existing) {
        const lesson: FailureLesson = {
          ...existing,
          id: lessonId,
          tenantId,
          errorSignature: sig,
          occurrences: (existing.occurrences ?? 0) + 1,
          lastSeenAt: now,
        };
        await this.db.put(tenantId, "failure-lessons", lesson);
      } else {
        const lesson: FailureLesson = {
          id: lessonId,
          tenantId,
          errorSignature: sig,
          cause: "unknown",
          correction: "",
          occurrences: 1,
          createdAt: now,
          lastSeenAt: now,
        };
        await this.db.put(tenantId, "failure-lessons", lesson);
      }
    }

    // LEARNING_OBSERVER_V2 - promueve patrón a SOP propuesto si supera umbral.
    const patternRow = await this.db.get<LearningPattern>(
      tenantId,
      "learning-patterns",
      `pattern-${signature}`,
    );
    if (confirmed && patternRow && patternRow.successCount >= 5 && !patternRow.proposedAsSop) {
      const procedural: ProceduralLearning = {
        id: `proc-${signature}`,
        tenantId,
        sourcePatternId: `pattern-${signature}`,
        proposedSop: { signature: patternRow.planSignature },
        status: "proposed",
        createdAt: now,
      };
      await this.db.put(tenantId, "procedural-learning", procedural);
      await this.db.put(tenantId, "learning-patterns", {
        ...patternRow,
        id: `pattern-${signature}`,
        tenantId,
        proposedAsSop: true,
      });
    }
  }
}
// LEARNING_PLAN_REUSE_V1 - cuando un plan funciona, se guarda su firma
// para reutilizarla en goals similares.
export function planSignature(steps: Array<{ capabilityId?: string; id: string }>): string {
  return steps.map((s) => s.capabilityId ?? s.id).join(">");
}

export function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const sa = new Set(a.split(">"));
  const sb = new Set(b.split(">"));
  const inter = [...sa].filter((x) => sb.has(x)).length;
  const union = new Set([...sa, ...sb]).size;
  return union > 0 ? inter / union : 0;
}