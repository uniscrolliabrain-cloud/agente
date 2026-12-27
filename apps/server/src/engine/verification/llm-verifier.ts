// VERIFIER_TIMEOUT_V2 - timeout 45s, fallback al determinista.
// VERIFIER_PROMPT_CLOSED_V2 - JSON {verified, reason, missing, confidence}.
// LLM_VERIFIER_V2 - segunda capa real de verificacion. Solo se llama si el
// deterministico falla y hay evidencia. Timeout duro. Nunca rompe la tarea.

import { EventType, type RunAgentInput } from "@ag-ui/core";
import { randomUUID } from "node:crypto";
import { BuiltInAgent } from "@copilotkit/runtime/v2";
import { chainApiKeys, envApiKeyFor, modelChain, normalizeModelSpec, runWithModelFallback } from "../model-chain.ts";
import type { Config } from "../../config.ts";
import type { TenantConfig } from "../../kernel/config/tenant-config.ts";
import type {
  Goal,
  Outcome,
  VerificationResult,
} from "../../../../../packages/domain/src/index.ts";
import type { Verifier } from "./verifier.ts";
import { backgroundFailure } from "../../log.ts";

export type VerificationObservation = {
  goal: Goal;
  result: VerificationResult;
  deterministic: boolean;
  advisory?: boolean;
};

export class LlmVerifier implements Verifier {
  constructor(
    private readonly config: Config,
    private readonly inner: Verifier,
    private readonly tenantConfigFor?: (tenantId: string) => Promise<TenantConfig | undefined>,
    private readonly report?: (observed: VerificationObservation) => Promise<void>,
  ) {}

  async verify(goal: Goal, outcome: Outcome): Promise<VerificationResult> {
    const base = await this.inner.verify(goal, outcome);
    let advisory: boolean | undefined;
    const result = await this.advise(goal, outcome, base, opinion => { advisory = opinion; });
    if (this.report) {
      await this.report({ goal, result, deterministic: base.verified, advisory })
        .catch(error => backgroundFailure("aviso del verificador", error));
    }
    return result;
  }

  private async advise(goal: Goal, outcome: Outcome, base: VerificationResult, note: (opinion: boolean) => void): Promise<VerificationResult> {
    // VERIFIER_DETERMINISTIC_VETO_V1 (core-10 PS-03 O76): model cannot override failed criteria.
    if (base.verified || outcome.status !== "achieved" || base.failedCriteria.length > 0) return base;
    if (outcome.evidence.length === 0) return base;
    let tenant: TenantConfig | undefined;
    if (this.tenantConfigFor) {
      tenant = await this.tenantConfigFor(goal.tenantId).catch(() => undefined);
    }
    const chain = modelChain(this.config, tenant, "task");
    if (chain.length === 1 && chain[0] === "openai/unconfigured") return base;
    const apiKeys = chainApiKeys(chain, tenant);

    const instruction = [
      "Evalua si el Outcome satisface el Goal. Responde SOLO JSON:",
      '{"verified": bool, "reason": "string", "missing": ["..."]}',
      "",
      `Goal: ${goal.title}`,
      `Criterios: ${JSON.stringify(goal.successCriteria)}`,
      `Outcome: ${outcome.summary}`,
      `Metricas: ${JSON.stringify(outcome.metrics)}`,
      `Evidencia: ${outcome.evidence.map((e) => e.excerpt ?? "").join(" | ").slice(0, 4000)}`,
    ].join("\n");

    const runInput: RunAgentInput = {
      threadId: `verifier-${randomUUID()}`,
      runId: randomUUID(),
      messages: [{ id: randomUUID(), role: "user", content: instruction }],
      state: {},
      tools: [],
      context: [],
      forwardedProps: {},
    };

    const createAgent = (model: string) =>
      new BuiltInAgent({
        model,
        apiKey: apiKeys.get(normalizeModelSpec(model)) ?? envApiKeyFor(model),
        maxSteps: 1,
        maxRetries: 0,
        tools: [],
        prompt: "Respondes solo con JSON valido.",
      });

    let text = "";
    try {
      const run = runWithModelFallback(chain, createAgent, runInput);
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          run.abort();
          reject(new Error("verifier timed out"));
        }, 45000);
        run.events.subscribe({
          next: (event) => {
            if (
              event.type === EventType.TEXT_MESSAGE_CONTENT &&
              "delta" in event &&
              typeof event.delta === "string"
            )
              text += event.delta;
          },
          error: (err) => {
            clearTimeout(timeout);
            reject(err);
          },
          complete: () => {
            clearTimeout(timeout);
            resolve();
          },
        });
      });

      const jsonStart = text.indexOf("{");
      const jsonEnd = text.lastIndexOf("}");
      if (jsonStart < 0 || jsonEnd < 0) return base;
      const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1));
      if (typeof parsed.verified !== "boolean") return base;
      note(parsed.verified);
      return {
        // Advisory only: missing deterministic evidence cannot be certified by a model.
        verified: false,
        reason: typeof parsed.reason === "string" ? parsed.reason.slice(0, 2000) : base.reason,
        missing: base.missing,
        satisfiedCriteria: base.satisfiedCriteria,
        failedCriteria: base.failedCriteria,
        confidence: base.confidence,
        method: "hybrid",
        verifiedAt: new Date().toISOString(),
      };
    } catch {
      return base;
    }
  }
}
// VERIFIER_FEWSHOT_LEARNING_V1 - los casos donde el LLM acerto se guardan
// como few-shot para el siguiente verifier similar.
export interface VerifierFewShot {
  id: string;
  tenantId: string;
  goalTitle: string;
  outcomeSummary: string;
  verified: boolean;
  createdAt: string;
}

export async function rememberFewShot(
  db: { put: (owner: string, kind: string, value: { id: string } & Record<string, unknown>) => Promise<unknown> },
  tenantId: string,
  shot: Omit<VerifierFewShot, "id" | "createdAt">,
): Promise<void> {
  await db.put(tenantId, "verifier-fewshots", {
    id: `vs-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...shot,
    createdAt: new Date().toISOString(),
  });
}