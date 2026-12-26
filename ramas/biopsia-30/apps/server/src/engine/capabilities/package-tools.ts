// PACKAGE_EXECUTOR_TOOL_V1 (C8 -> runner) - un unico adaptador para cualquier
// paquete de capacidades: convierte su ejecutor en un ToolExecutor del runner
// gobernado. Asi un paquete pasa por el mismo claim, PDP, aprobacion y recibo
// que lo nativo. El kernel no sabe que hace el paquete.
import type { CapabilityContract } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityExecutor, CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";
import { prepareCapabilityPackages, type CapabilityPackagePin } from "./package-loader.ts";
import type { CapabilityRegistry } from "./registry.ts";

export function packageExecutorTool(executor: CapabilityExecutor, contract: Pick<CapabilityContract, "id" | "requiresApproval">): ToolExecutor {
  return {
    async run(ctx, capabilityId, inputs, key, signal = new AbortController().signal) {
      if (signal.aborted) throw Object.assign(Error("PACKAGE_CANCELLED_BEFORE_DISPATCH"), {outcome:"rejected_before_dispatch"});
      if (capabilityId !== contract.id) throw Error("PACKAGE_CAPABILITY_MISMATCH");
      // Con aprobacion, el runner ata la revision a `{kind, data}`; el paquete solo ve `data`.
      const data = contract.requiresApproval ? (inputs as { data?: unknown }).data : inputs;
      if (data === undefined) throw Error("PACKAGE_INPUT_REQUIRED");
      const idempotencyKey = key?.key ?? `${ctx.tenantId}:${ctx.taskId ?? ctx.requestId}:${capabilityId}`;
      const result = await executor(structuredClone(data), {
        tenantId: ctx.tenantId, actorId: ctx.actorId, idempotencyKey, signal,
      });
      // Preserve explicit nonterminal outcomes; cancellation after dispatch cannot prove absence of effect.
      if (!result || typeof result !== "object" || !Object.hasOwn(result,"output")) return {outcome:"unknown"};
      const outcome = signal.aborted ? "unknown" : result.outcome === undefined ? "confirmed" :
        ["confirmed","accepted","unknown"].includes(result.outcome) ? result.outcome : "unknown";
      return { outcome, value: result.externalRef === undefined ? result.output
        : { output: result.output, externalRef: result.externalRef } };
    },
  };
}

/** Instala paquetes fijados: contratos al registro y ejecutores al runner, todo o nada. */
export async function installCapabilityPackages(target: { registry: CapabilityRegistry; executors: Map<string, ToolExecutor> },
  pins: readonly CapabilityPackagePin[], packages: readonly CapabilityPackage[]): Promise<string[]> {
  for (const pkg of packages)
    for (const id of Object.keys(pkg.executors)) if (target.executors.has(id)) throw Error("PACKAGE_EXECUTOR_COLLISION");
  const staged = await prepareCapabilityPackages(target.registry, pins, packages);
  const adapters = new Map<string, ToolExecutor>();
  for (const contract of staged.contracts) {
    const executor = staged.executors.get(contract.id);
    if (!executor) throw Error("PACKAGE_CONTRACT_MISSING");
    if (target.executors.has(contract.id)) throw Error("PACKAGE_EXECUTOR_COLLISION");
    adapters.set(contract.id, packageExecutorTool(executor, contract));
  }
  // All validation precedes publication. No async gap between contract and adapter.
  target.registry.registerBatch(staged.contracts);
  for (const [id, adapter] of adapters) target.executors.set(id, adapter);
  return [...adapters.keys()].sort();
}
