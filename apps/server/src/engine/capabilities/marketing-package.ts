import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";

import { marketingInputSchema as inputSchema, type MarketingParentPort, type MarketingSdkPort } from "../marketing-v2/contracts.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";
import type { CapabilityRegistry } from "./registry.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";

export function createMarketingCapabilityPackage(sdk: MarketingSdkPort, parent: MarketingParentPort): CapabilityPackage {
  const id = "marketing_segment_audience";
  const contract = capabilityContractSchema.parse({
    id, version: "1.0.0", name: id, kind: "tool",
    description: "Segment an authorized parent snapshot using approved criteria, without delivery.",
    inputs: {schema: z.toJSONSchema(inputSchema)}, outputs: {},
    risk: "medium", sideEffects: [], idempotency: "idempotent",
    retryable: false, requiresApproval: true, tags: ["marketing", "child-repository"],
  });
  return {
    manifest: {packageName: "@agntia/sdk", version: "0.1.0", contractVersion: 1, origin: "agntia-marketing", capabilities: [contract]},
    executors: {[id]: async (raw, ctx) => {
      const input = inputSchema.parse(raw);
      ctx.signal.throwIfAborted();
      if (!ctx.idempotencyKey.trim()) throw Error("MARKETING_CLAIM_REQUIRED");
      const resolved = await parent.resolve(ctx, input);
      if (resolved.tenantId !== ctx.tenantId || resolved.actorId !== ctx.actorId ||
          resolved.snapshotRef !== input.snapshotRef || resolved.criteriaRef !== input.criteriaRef ||
          resolved.revision !== input.revision) throw Error("MARKETING_SCOPE_MISMATCH");
      if (!await parent.current(ctx, input, resolved)) throw Error("MARKETING_DENIED");
      ctx.signal.throwIfAborted();
      const payload = structuredClone(resolved.payload);
      const binding = z.object({snapshotRef: z.string(), criteriaRef: z.string(), revision: z.string()}).parse(payload);
      if (binding.snapshotRef !== input.snapshotRef || binding.criteriaRef !== input.criteriaRef || binding.revision !== input.revision)
        throw Error("MARKETING_PAYLOAD_BINDING_MISMATCH");
      const output = sdk.segmentAuthorizedSnapshot(payload);
      ctx.signal.throwIfAborted();
      if (!await parent.current(ctx, input, resolved)) throw Error("MARKETING_REVOKED");
      ctx.signal.throwIfAborted();
      if (Buffer.byteLength(JSON.stringify(output), "utf8") > 512 * 1024) throw Error("MARKETING_OUTPUT_BUDGET");
      return {outcome: "confirmed", output};
    }},
  };
}

/** Installation uses the shared C8 loader; no tenant activation or authority grant. */
export async function installMarketingCapabilityPackage(target: {registry: CapabilityRegistry; executors: Map<string, ToolExecutor>}, pin: CapabilityPackagePin, sdk: MarketingSdkPort, parent: MarketingParentPort, verifyArtifact: PackageArtifactVerifier): Promise<string[]> {
  if (!pin.artifactDigest) throw Error("MARKETING_ARTIFACT_PIN_REQUIRED");
  return installCapabilityPackages(target, [pin], [createMarketingCapabilityPackage(sdk, parent)], verifyArtifact);
}

/** Trusted composition only. No caller-supplied SDK, grants or verifier. */
export interface MarketingInstallationPorts {
  sdk: MarketingSdkPort;
  parent: MarketingParentPort;
  verifyArtifact: PackageArtifactVerifier;
}
export async function installMarketingFromHost(
  target: Parameters<typeof installMarketingCapabilityPackage>[0] & { marketing?: MarketingInstallationPorts },
  pin: CapabilityPackagePin,
): Promise<string[]> {
  const ports = target.marketing;
  if (!ports) throw Error("MARKETING_TRUSTED_HOST_PORTS_REQUIRED");
  return installMarketingCapabilityPackage(target, pin, ports.sdk, ports.parent, ports.verifyArtifact);
}
