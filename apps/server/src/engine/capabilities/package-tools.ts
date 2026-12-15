// PACKAGE_EXECUTOR_TOOL_V1 (C8 -> runner) - un unico adaptador para cualquier
// paquete de capacidades: convierte su ejecutor en un ToolExecutor del runner
// gobernado. Asi un paquete pasa por el mismo claim, PDP, aprobacion y recibo
// que lo nativo. El kernel no sabe que hace el paquete.
import type { CapabilityContract } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityExecutor, CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";
import { stageCapabilityPackages, type CapabilityPackagePin, type PackageArtifactVerifier } from "./package-loader.ts";
import type { CapabilityRegistry } from "./registry.ts";

export function packageExecutorTool(executor: CapabilityExecutor, contract: Pick<CapabilityContract, "id" | "requiresApproval"> & Partial<Pick<CapabilityContract, "sideEffects">>): ToolExecutor {
  return {
    async run(ctx, capabilityId, inputs, key, signal) {
      if (capabilityId !== contract.id) throw Error("PACKAGE_CAPABILITY_MISMATCH");
      // Con aprobacion, el runner ata la revision a `{kind, data}`; el paquete solo ve `data`.
      const data = contract.requiresApproval ? (inputs as { data?: unknown }).data : inputs;
      if (data === undefined) throw Error("PACKAGE_INPUT_REQUIRED");
      const idempotencyKey = key?.key ?? `${ctx.tenantId}:${ctx.taskId ?? ctx.requestId}:${capabilityId}`;
      const effect = contract.sideEffects === undefined || contract.sideEffects.some(e => e.kind !== "read");
      if (effect && !key) throw Object.assign(Error("PACKAGE_EFFECT_CLAIM_REQUIRED"), { outcome: "rejected_before_dispatch" });
      const executionSignal = signal ?? new AbortController().signal;
      executionSignal.throwIfAborted();
      const result = await executor(structuredClone(data), {
        tenantId: ctx.tenantId, owner: ctx.owner, actorId: ctx.actorId, idempotencyKey, signal: executionSignal,
      });
      if (!result || typeof result !== "object" || !Object.hasOwn(result, "output")) throw Error("PACKAGE_RESULT_INVALID");
      const outcome = result.outcome === "confirmed" || result.outcome === "accepted" || result.outcome === "unknown"
        ? result.outcome : effect ? "unknown" : "confirmed";
      return { outcome, value: result.externalRef === undefined ? result.output
        : { output: result.output, externalRef: result.externalRef } };
    },
  };
}

/** Instala paquetes fijados: contratos al registro y ejecutores al runner, todo o nada. */
export async function installCapabilityPackages(target: { registry: CapabilityRegistry; executors: Map<string, ToolExecutor> },
  pins: readonly CapabilityPackagePin[], packages: readonly CapabilityPackage[], verifyArtifact?: PackageArtifactVerifier): Promise<string[]> {
  const staged = stageCapabilityPackages(pins, packages, verifyArtifact);
  const adapters = new Map<string, ToolExecutor>();
  for (const contract of staged.contracts) {
    if (target.executors.has(contract.id)) throw Error("PACKAGE_EXECUTOR_COLLISION");
    const executor = staged.executors.get(contract.id);
    if (!executor) throw Error("PACKAGE_EXECUTOR_INVALID");
    adapters.set(contract.id, packageExecutorTool(executor, contract));
  }
  // Synchronous commit: validation and adapter construction precede mutation.
  // Native Map operations cannot interleave with another JS installation.
  target.registry.registerNewBatch(staged.contracts);
  for (const [id, adapter] of adapters) target.executors.set(id, adapter);
  return [...adapters.keys()].sort();
}
