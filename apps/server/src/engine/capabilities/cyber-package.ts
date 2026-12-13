import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext, CapabilityExecutor } from "../../../../../packages/domain/src/capability-package.ts";
import { SECURITY_READ_CAPABILITIES } from "../security-v2/capabilities.ts";
import { securityIdentitySchema, type SecurityIdentity } from "../security-v2/contracts.ts";
import type { CyberSdkBridge } from "../security-v2/sdk-adapter.ts";

import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";

const closedInput = z.strictObject({});
/** Composition-only adapter. The resolver is supplied by the authorized
 * runtime, never by model input. The existing bridge retains delegation checks.
 * No retry: a failed read may already have consumed the one-use grant.
 */
export function createCyberCapabilityPackage(
  bridge: Pick<CyberSdkBridge, "read">,
  resolveIdentity: (ctx: CapabilityExecutionContext) => Promise<SecurityIdentity>,
): CapabilityPackage {
  const executors: Record<string, CapabilityExecutor> = {};
  const capabilities = SECURITY_READ_CAPABILITIES.map(spec => {
    executors[spec.id] = async (input, ctx) => {
      closedInput.parse(input);
      ctx.signal.throwIfAborted();
      if (!ctx.idempotencyKey.trim()) throw Error("SECURITY_CLAIM_REQUIRED");
      const identity = securityIdentitySchema.parse(await resolveIdentity(ctx));
      if (identity.tenantId !== ctx.tenantId || identity.actorId !== ctx.actorId)
        throw Error("SECURITY_IDENTITY_MISMATCH");
      ctx.signal.throwIfAborted();
      const output = await bridge.read(identity, { capability: spec.child });
      return { outcome:"confirmed", output, externalRef: output.delegationId };
    };
    return capabilityContractSchema.parse({
      id: spec.id, version: spec.version, name: spec.id,
      description: "Read a server-selected security resource through a one-use delegation.",
      kind: "tool", risk: "medium",
      sideEffects: [{kind:"read",target:"security",reversible:true},
        {kind:"external_write",target:"security-delegation",reversible:false}],
      requiresApproval: true, idempotency: spec.idempotency, retryable: false,
      tags: ["security","child-repository"],
    });
  });
  return { manifest: {
    packageName:"@agntia/ciberseguridad", version:"0.1.0-alpha.2",
    contractVersion:1, origin:"agntia-ciberseguridad", capabilities,
  }, executors };
}

/** Explicit server-side composition. No default credentials, pins or tenant grants.
 * Require artifact evidence for this external SDK, even though the generic loader
 * also supports internal packages without an artifact pin.
 */
export async function installCyberCapabilityPackage(
  target: Parameters<typeof installCapabilityPackages>[0],
  pin: CapabilityPackagePin,
  bridge: Pick<CyberSdkBridge, "read">,
  resolveIdentity: (ctx: CapabilityExecutionContext) => Promise<SecurityIdentity>,
  verifyArtifact: PackageArtifactVerifier,
): Promise<string[]> {
  if (!pin.artifactDigest || typeof verifyArtifact !== "function")
    throw Error("CYBER_ARTIFACT_VERIFICATION_REQUIRED");
  return installCapabilityPackages(target, [pin], [createCyberCapabilityPackage(bridge, resolveIdentity)], verifyArtifact);
}
