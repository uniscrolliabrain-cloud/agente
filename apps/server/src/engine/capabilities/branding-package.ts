// C8 composition boundary. The child supplies a pure, statically imported
// compiler; only trusted deployment composition supplies the artifact verifier.
import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutor } from "../../../../../packages/domain/src/capability-package.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";

export const BRANDING_TOKEN_CAPABILITY = "branding.compile-design-tokens";
const requestSchema = z.strictObject({
  sourceRef: z.string().min(1).max(300),
  sourceDigest: z.string().regex(/^[a-f0-9]{64}$/),
  revision: z.number().int().nonnegative(),
});
export type BrandingTokenRequest = z.infer<typeof requestSchema>;
// Parent-owned resolver must revalidate access and the exact published revision.
// No identity or tenant can be supplied by a model.
export interface BrandingCompilerPort {
  resolveAuthorizedSnapshot(request: BrandingTokenRequest, context: Parameters<CapabilityExecutor>[1]): Promise<{
    tenantId: string; sourceRef: string; sourceDigest: string; revision: number; snapshot: unknown;
  }>;
  compile(snapshot: unknown): unknown;
}
export function createBrandingCapabilityPackage(port: BrandingCompilerPort, version: string): CapabilityPackage {
  const contract = capabilityContractSchema.parse({
    id: BRANDING_TOKEN_CAPABILITY, version, name: "Compile approved brand design tokens",
    kind: "tool", risk: "low", sideEffects: [], idempotency: "idempotent",
    retryable: false, requiresApproval: false, actionType: "Transform", family: "CONTENT",
    inputs: { sourceRef: "string", sourceDigest: "sha256", revision: "integer" },
    outputs: { artifacts: "versioned", report: "object" },
    tags: ["branding", "child-repository"],
  });
  const execute: CapabilityExecutor = async (raw, ctx) => {
    ctx.signal.throwIfAborted();
    if (!ctx.tenantId || !ctx.actorId || !ctx.idempotencyKey.trim()) throw Error("BRANDING_CONTEXT_REQUIRED");
    const request = requestSchema.parse(raw);
    const source = await port.resolveAuthorizedSnapshot(request, ctx);
    if (source.tenantId !== ctx.tenantId || source.sourceRef !== request.sourceRef ||
        source.sourceDigest !== request.sourceDigest || source.revision !== request.revision)
      throw Error("BRANDING_SOURCE_MISMATCH");
    ctx.signal.throwIfAborted();
    const output = port.compile(structuredClone(source.snapshot));
    if (!output || typeof output !== "object") throw Error("BRANDING_RESULT_INVALID");
    ctx.signal.throwIfAborted();
    return { outcome: "confirmed", output };
  };
  return { manifest: { packageName: "@agntia/domain", version, origin: "agntia-branding",
    contractVersion: 1, capabilities: [contract] }, executors: { [contract.id]: execute } };
}
// Deliberately not invoked at global bootstrap until the real child compiler
// and authoritative snapshot resolver have passed MT02/MT03.
export async function installBrandingPackage(target: Parameters<typeof installCapabilityPackages>[0],
  pkg: CapabilityPackage, pin: CapabilityPackagePin, verifyArtifact: PackageArtifactVerifier) {
  if (!pin.artifactDigest || pin.origin !== "agntia-branding" ||
      pin.packageName !== "@agntia/domain" || pkg.manifest.capabilities.length !== 1 ||
      pkg.manifest.capabilities[0]?.id !== BRANDING_TOKEN_CAPABILITY)
    throw Error("BRANDING_INSTALL_PIN_INVALID");
  return installCapabilityPackages(target, [pin], [pkg], verifyArtifact);
}
