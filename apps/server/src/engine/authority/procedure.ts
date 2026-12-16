// PROCEDURE_INTERPRETER_V1 - ejecuta un procedimiento v2 paso a paso
// (DISENO-KERNEL §2, pieza 6). Puro: no ejecuta efectos ni guarda nada; delega
// cada paso en `runStep` (el runner gobernado) y cada avance en `checkpoint`.
// Las plantillas solo citan datos (`{{input.x}}`, `{{steps.id.x}}`): nunca codigo.
import type { Procedure, ProcedureStep } from "../../../../../packages/domain/src/kernel-contracts.ts";
import { runtimeFailureDisposition } from "../execution/outcome.ts";

export interface TemplateScope { input: Record<string, unknown>; steps: Record<string, unknown> }
const WHOLE = /^\{\{\s*([\w.-]+)\s*\}\}$/;
const PART = /\{\{\s*([\w.-]+)\s*\}\}/g;

function lookup(scope: TemplateScope, path: string): unknown {
  const [root, ...rest] = path.split(".");
  let value: unknown = root === "input" ? scope.input : root === "steps" ? scope.steps : undefined;
  for (const key of rest) {
    if (value === null || typeof value !== "object" || !Object.prototype.hasOwnProperty.call(value, key)) return undefined;
    value = (value as Record<string, unknown>)[key];
  }
  return value;
}

/** Una plantilla que es exactamente `{{ruta}}` conserva el tipo del valor. */
export function resolveTemplate(value: unknown, scope: TemplateScope): unknown {
  if (typeof value === "string") {
    const whole = WHOLE.exec(value);
    if (whole) return lookup(scope, whole[1]!);
    return value.replace(PART, (_m, path: string) => {
      const found = lookup(scope, path);
      return found === undefined || found === null ? "" : typeof found === "string" ? found : JSON.stringify(found);
    });
  }
  if (Array.isArray(value)) return value.map((v) => resolveTemplate(v, scope));
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveTemplate(v, scope)]));
  return value;
}

export function stepEnabled(step: ProcedureStep, scope: TemplateScope): boolean {
  if (step.when === undefined || step.when.trim() === "") return true;
  const value = resolveTemplate(step.when, scope);
  return !(value === undefined || value === null || value === false || value === 0 || value === "" ||
    value === "false" || value === "0");
}

export interface ProcedureRun {
  start: number;
  results: Record<string, unknown>;
  runStep(step: ProcedureStep, input: Record<string, unknown>): Promise<unknown>;
  checkpoint(next: number, results: Record<string, unknown>): Promise<void>;
}

/** Only the runtime can attest a positively established no-effect failure.
 * Generic errors (including policy, lease and checkpoint failures) stop. */
export function canSkipOptionalProcedureFailure(error: unknown): boolean {
  return runtimeFailureDisposition(error) === "retry_safe";
}
export function summarizeProcedureResults(stepIds: readonly string[], results: Record<string, unknown>) {
  const skippedStepIds = stepIds.filter(id => Object.hasOwn(results, id) && (results[id] as { skipped?: unknown } | null)?.skipped === true);
  const completedStepIds = stepIds.filter(id => Object.hasOwn(results, id) && !skippedStepIds.includes(id));
  return { kind: completedStepIds.length === 0 ? "no_op" as const : skippedStepIds.length ? "partial" as const : "completed" as const,
    executed: completedStepIds.length, skipped: skippedStepIds.length, skippedStepIds, completedStepIds };
}
export async function runProcedure(procedure: Procedure, input: Record<string, unknown>, run: ProcedureRun) {
  if (!Number.isSafeInteger(run.start) || run.start < 0 || run.start > procedure.steps.length)
    throw Error("PROCEDURE_CHECKPOINT_INVALID");
  // A checkpoint is the exact completed prefix, never a set of arbitrary
  // results. Missing, duplicate or future entries must not authorize work.
  const ids = procedure.steps.map(step => step.id);
  if (new Set(ids).size !== ids.length ||
      ids.some(id => ["__proto__", "constructor", "prototype"].includes(id)))
    throw Error("PROCEDURE_STEP_ID_INVALID");
  const prefix = new Set(ids.slice(0, run.start));
  if (Object.keys(run.results).length !== prefix.size ||
      Object.keys(run.results).some(id => !prefix.has(id)) ||
      [...prefix].some(id => !Object.hasOwn(run.results, id) || run.results[id] === undefined))
    throw Error("PROCEDURE_CHECKPOINT_RESULTS_INVALID");
  const results = { ...run.results };
  for (let index = run.start; index < procedure.steps.length; index++) {
    const step = procedure.steps[index]!;
    const scope = { input, steps: results };
    if (!stepEnabled(step, scope)) {
      results[step.id] = { skipped: true, reason: "when" };
    } else {
      const resolved = resolveTemplate(step.input, scope);
      if (!resolved || typeof resolved !== "object" || Array.isArray(resolved)) throw Error("PROCEDURE_STEP_INPUT_INVALID");
      try {
        results[step.id] = await run.runStep(step, resolved as Record<string, unknown>);
      } catch (error) {
        if (step.required || !canSkipOptionalProcedureFailure(error)) throw error;
        results[step.id] = { skipped: true, reason: "optional step failed" };
      }
    }
    if (results[step.id] === undefined) throw Error("PROCEDURE_STEP_RESULT_MISSING");
    await run.checkpoint(index + 1, structuredClone(results));
  }
  return results;
}
