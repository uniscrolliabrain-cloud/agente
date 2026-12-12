// PACKAGE_EXECUTOR_TOOL_V1 (C8 -> runner) - un unico adaptador para cualquier
// paquete de capacidades: convierte su ejecutor en un ToolExecutor del runner
// gobernado. Asi un paquete pasa por el mismo claim, PDP, aprobacion y recibo
// que lo nativo. El kernel no sabe que hace el paquete.
import type { CapabilityContract } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityExecutor, CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";
import { loadCapabilityPackages, type CapabilityPackagePin } from "./package-loader.ts";
import type { CapabilityRegistry } from "./registry.ts";

export function packageExecutorTool(executor: CapabilityExecutor, contract: Pick<CapabilityContract, "id" | "requiresApproval">): ToolExecutor {
  return {
    async run(ctx, capabilityId, inputs, key) {
      if (capabilityId !== contract.id) throw Error("PACKAGE_CAPABILITY_MISMATCH");
      // Con aprobacion, el runner ata la revision a `{kind, data}`; el paquete solo ve `data`.
      const data = contract.requiresApproval ? (inputs as { data?: unknown }).data : inputs;
      if (data === undefined) throw Error("PACKAGE_INPUT_REQUIRED");
      const idempotencyKey = key?.key ?? `${ctx.tenantId}:${ctx.taskId ?? ctx.requestId}:${capabilityId}`;
      const result = await executor(structuredClone(data), {
        tenantId: ctx.tenantId, actorId: ctx.actorId, idempotencyKey, signal: new AbortController().signal,
      });
      // Un ejecutor C8 que vuelve sin error confirma su efecto; si no puede
      // confirmarlo debe lanzar declarando `outcome` (accepted/unknown).
      return { outcome: "confirmed", value: result.externalRef === undefined ? result.output
        : { output: result.output, externalRef: result.externalRef } };
    },
  };
}

/** Instala paquetes fijados: contratos al registro y ejecutores al runner, todo o nada. */
export async function installCapabilityPackages(target: { registry: CapabilityRegistry; executors: Map<string, ToolExecutor> },
  pins: readonly CapabilityPackagePin[], packages: readonly CapabilityPackage[]): Promise<string[]> {
  for (const pkg of packages)
    for (const id of Object.keys(pkg.executors)) if (target.executors.has(id)) throw Error("PACKAGE_EXECUTOR_COLLISION");
  const executors = await loadCapabilityPackages(target.registry, pins, packages);
  const installed: string[] = [];
  for (const [id, executor] of executors) {
    const contract = await target.registry.get(id);
    if (!contract) throw Error("PACKAGE_CONTRACT_MISSING");
    if (target.executors.has(id)) throw Error("PACKAGE_EXECUTOR_COLLISION");
    target.executors.set(id, packageExecutorTool(executor, contract));
    installed.push(id);
  }
  return installed.sort();
}
