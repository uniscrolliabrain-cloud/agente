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
    if (!tenantId || input.goal.tenantId !== tenantId || input.plan.tenantId !== tenantId ||
        input.plan.goalId !== input.goal.id || !input.goal.owner || input.plan.owner !== input.goal.owner)
      throw Error("LEARNING_OBSERVATION_SCOPE_MISMATCH");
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
      // A refreshed evidence set for the same goal/plan revision is not a new success.
      const confirmed = input.outcome.status === "achieved" && input.outcome.verified === true &&
        input.outcome.evidence.some(e => e.kind === "fact" || e.kind === "observation");
      if (confirmed) {
        const successId = createHash("sha256").update(JSON.stringify([
          tenantId, input.goal.owner, input.goal.id, input.plan.id, input.plan.version ?? 1
        ])).digest("hex");
        if (!await this.db.insertIfAbsent(tenantId, "learning-confirmed-successes", {
          id: successId, tenantId, owner: input.goal.owner, observationId,
          goalId: input.goal.id, planId: input.plan.id, planVersion: input.plan.version ?? 1
        })) return;
      }
      await this.record(input, observationId);
    });
  }

  private async record(input: Observation, observationId: string): Promise<void> {
    const now = new Date().toISOString();
    const tenantId = input.tenantId;

    // LEARNING_VERIFIED_SUCCESS_V1 (core-10 PS-04 O80/M63).
    const confirmed = input.outcome.status === "achieved" && input.outcome.verified === true &&
      input.outcome.evidence.some(e => e.kind === "fact" || e.kind === "observation");
    if (confirmed) {
      const fact: LearningFact = {
        id: `fact-${observationId}`,
        tenantId,
        text: `Goal "${input.goal.title}" logrado con plan ${input.plan.id}`,
        source: `goal:${input.goal.id}`,
        confidence: 0.9,
        evidenceIds: input.outcome.evidence.map(e => e.id),
        timesUsed: 0,
        successRate: 1,
        createdAt: now,
      };
      await this.db.put(tenantId, "learning-facts", fact);
    }

    // LEARNING_OBSERVER_V2 - fallo: acumula ocurrencias.
    if (input.outcome.status === "failed" || input.outcome.status === "blocked") {
      const sig = input.outcome.summary.slice(0, 200);
      const lessonId = `lesson-${createHash("sha256").update(JSON.stringify([input.goal.owner,sig])).digest("hex")}`;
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
          cause: input.outcome.summary,
          correction: "",
          occurrences: 1,
          createdAt: now,
          lastSeenAt: now,
        };
        await this.db.put(tenantId, "failure-lessons", lesson);
      }
    }

    // Patron: misma firma de plan.
    // Do not infer executable procedures from missing capability IDs or empty plans.
    if (!input.plan.steps.length || input.plan.steps.some(s => !s.capabilityId)) return;
    const signature = input.plan.steps.map(s => s.capabilityId!).join(">");
    if (signature.length > 500) return;
    const patternId = `pattern-${createHash("sha256").update(JSON.stringify([input.goal.owner, input.plan.steps.map(s => [s.capabilityId, s.dependsOn])])).digest("hex")}`;
    const existing = await this.db.get<LearningPattern>(
      tenantId,
      "learning-patterns",
      patternId,
    );
    if (existing) {
      existing.successCount += confirmed ? 1 : 0;
      existing.failureCount += input.outcome.status === "failed" ? 1 : 0;
      existing.updatedAt = now;
      await this.db.put(tenantId, "learning-patterns", existing);
    } else {
      const pattern: LearningPattern = {
        id: patternId,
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

    // LEARNING_OBSERVER_V2 - promueve patrón a SOP propuesto si supera umbral.
    const patternRow = await this.db.get<LearningPattern>(
      tenantId,
      "learning-patterns",
      patternId,
    );
    if (confirmed && patternRow && patternRow.successCount >= 5 && !patternRow.proposedAsSop) {
      const procedural: ProceduralLearning = {
        id: `proc-${patternId.slice(8)}`,
        tenantId,
        sourcePatternId: patternId,
        proposedSop: { signature: patternRow.planSignature, owner: input.goal.owner, authority: "none", status: "design-only", ordered: false },
        status: "proposed",
        createdAt: now,
      };
      if (!await this.db.insertIfAbsent(tenantId, "procedural-learning", procedural)) throw Error("LEARNING_CANDIDATE_CONFLICT");
      await this.db.put(tenantId, "learning-patterns", {
        ...patternRow,
        id: patternId,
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