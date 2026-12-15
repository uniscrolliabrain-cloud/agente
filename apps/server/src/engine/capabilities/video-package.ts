import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";
import { previewInputSchema, videoIdentitySchema, type VideoIdentity } from "../video-v2/contracts.ts";
import type { VideoSdkBridge } from "../video-v2/sdk-adapter.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";

export const VIDEO_PREVIEW = "video_preview";
export function createVideoCapabilityPackage(
  bridge: Pick<VideoSdkBridge, "preview">,
  resolveIdentity: (ctx: CapabilityExecutionContext) => Promise<VideoIdentity>,
): CapabilityPackage {
  return {
    manifest: {
      packageName: "@agntia/video", version: "0.4.0", origin: "agntia-video", contractVersion: 1,
      capabilities: [capabilityContractSchema.parse({
        id: VIDEO_PREVIEW, name: "Video preview", version: "1.1.0", kind: "tool",
        description: "Render an authorized project revision using the dedicated local video engine.",
        inputs: { projectRef: "string", revision: "integer" },
        outputs: { jobId: "string", status: "string", projectRef: "string", revision: "integer", operationId: "string" },
        sideEffects: [{kind:"external_write",target:"video-render",reversible:false}],
        risk:"medium", requiresApproval:true, retryable:false, idempotency:"at-most-once",
        tags:["video","child-repository"],
      })],
    },
    executors: {
      [VIDEO_PREVIEW]: async (input, ctx) => {
        const parsed = previewInputSchema.parse(input);
        ctx.signal.throwIfAborted();
        if (!ctx.idempotencyKey.trim()) throw Error("VIDEO_CLAIM_REQUIRED");
        const identity = videoIdentitySchema.parse(await resolveIdentity(ctx));
        if (identity.tenantId !== ctx.tenantId || identity.actorId !== ctx.actorId)
          throw Object.assign(Error("VIDEO_IDENTITY_MISMATCH"), {outcome:"rejected_before_dispatch"});
        ctx.signal.throwIfAborted();
        return bridge.preview(identity, parsed, ctx.signal, ctx.idempotencyKey);
      },
    },
  };
}

export async function installVideoCapabilityPackage(
  target: Parameters<typeof installCapabilityPackages>[0],
  pin: CapabilityPackagePin,
  bridge: Pick<VideoSdkBridge, "preview">,
  resolveIdentity: (ctx: CapabilityExecutionContext) => Promise<VideoIdentity>,
  verifyArtifact: PackageArtifactVerifier,
): Promise<string[]> {
  if (!pin.artifactDigest) throw Error("VIDEO_ARTIFACT_DIGEST_REQUIRED");
  return installCapabilityPackages(target, [pin], [createVideoCapabilityPackage(bridge, resolveIdentity)], verifyArtifact);
}
