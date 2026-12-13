import { z } from "zod";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";

export const IAMOTION_CAPABILITY = "motion.behavior.compile";
export const IAMOTION_VERSION = "0.0.1-alpha.0";

const Input = z.strictObject({
  assetId: z.string().regex(/^v_[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/),
  specification: z.unknown(),
});
export interface MotionAsset {
  tenantId: string;
  visualId: string;
  partIds: readonly string[];
  properties: readonly ("translateX"|"translateY"|"translateZ"|"rotateX"|"rotateY"|"rotateZ"|"scale"|"opacity")[];
  maxDurationMs: number;
}
export interface MotionCompiler {
  composeBehaviors(input: unknown, context: {
    visualId: string;
    partIds: ReadonlySet<string>;
    properties: ReadonlySet<MotionAsset["properties"][number]>;
    allowIdleLoop?: boolean;
    maxDurationMs?: number;
  }): unknown;
}

/** Composition only. The caller must supply a verified SDK and tenant-authorized
 * asset resolver; this adapter neither grants authority nor writes artifacts. */
export function createIAMotionCapabilityPackage(
  compiler: MotionCompiler,
  resolveAsset: (ctx: CapabilityExecutionContext, assetId: string) => Promise<MotionAsset | undefined>,
): CapabilityPackage {
  if (typeof compiler.composeBehaviors !== "function") throw Error("IAMOTION_SDK_INVALID");
  const contract = capabilityContractSchema.parse({
    id: IAMOTION_CAPABILITY, version: "1.0.0", name: "Compile visual behavior",
    description: "Compile a declarative behavior timeline against a host-authorized asset; no persistence or rendering.",
    kind: "tool", risk: "low", sideEffects: [], requiresApproval: false,
    idempotency: "idempotent", retryable: false, tags: ["iamotion","child-repository","phase-1"],
  });
  return {
    manifest: { packageName: "@agntia/motion", version: IAMOTION_VERSION, contractVersion: 1,
      origin: "agntia-iamotion", capabilities: [contract] },
    executors: {
      [IAMOTION_CAPABILITY]: async (raw, ctx) => {
        ctx.signal.throwIfAborted();
        if (!ctx.tenantId?.trim() || !ctx.actorId?.trim()) throw Error("IAMOTION_PRINCIPAL_REQUIRED");
        const input = Input.parse(raw);
        const asset = await resolveAsset(ctx, input.assetId);
        if (!asset || asset.tenantId !== ctx.tenantId || asset.visualId !== input.assetId)
          throw Error("IAMOTION_ASSET_DENIED");
        if (!Number.isSafeInteger(asset.maxDurationMs) || asset.maxDurationMs < 100 || asset.maxDurationMs > 60000)
          throw Error("IAMOTION_ASSET_POLICY_INVALID");
        ctx.signal.throwIfAborted();
        const result = compiler.composeBehaviors(input.specification, {
          visualId: asset.visualId, partIds: new Set(asset.partIds),
          properties: new Set(asset.properties), maxDurationMs: asset.maxDurationMs, allowIdleLoop: false,
        });
        if (!result || typeof result !== "object" || !("ok" in result) || result.ok !== true || !("timeline" in result))
          throw Error("IAMOTION_COMPILATION_REJECTED");
        ctx.signal.throwIfAborted();
        return { outcome: "confirmed", output: result.timeline };
      },
    },
  };
}

/** Host composition entry; trusted pins are supplied by common bootstrap. */
export function installIamotionCapabilityPackage(
  target: Parameters<typeof installCapabilityPackages>[0],
  pin: CapabilityPackagePin,
  compiler: MotionCompiler,
  resolveAsset: Parameters<typeof createIAMotionCapabilityPackage>[1],
  verifyArtifact: PackageArtifactVerifier,
): Promise<string[]> {
  if (!pin.artifactDigest) throw Error("IAMOTION_ARTIFACT_PIN_REQUIRED");
  return installCapabilityPackages(target, [pin], [createIAMotionCapabilityPackage(compiler, resolveAsset)], verifyArtifact);
}
