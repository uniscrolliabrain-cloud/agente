// C8: load only statically supplied, explicitly pinned packages at composition time.
// No dynamic import, tenant grant, provider call or execution authority here.
import { z } from "zod";
import { digest } from "../cognition/v2/storage.ts";
import { validateCapabilityPackage, type CapabilityExecutor, type CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import type { CapabilityContract } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityRegistry } from "./registry.ts";

export const capabilityPackagePinSchema = z.strictObject({
  packageName: z.string().min(1).max(200),
  version: z.string().min(1).max(80),
  origin: z.string().min(1).max(200),
  manifestDigest: z.string().regex(/^[a-f0-9]{64}$/),
  artifactDigest: z.string().regex(/^[a-f0-9]{64}$/).optional(),
});
export type CapabilityPackagePin = z.infer<typeof capabilityPackagePinSchema>;
/** Trusted bootstrap evidence, not supplied by a package or tenant. The verifier
 * must bind the already imported module to the measured immutable artifact. */
export type PackageArtifactVerifier = (pkg: CapabilityPackage, pin: CapabilityPackagePin) => string | undefined;

/** Call once during bootstrap, before publishing the registry to consumers.
 * Pins must originate in trusted deployment configuration, never tenant input.
 * The manifest digest binds contracts, not executable bytes; the deployer must
 * separately verify the immutable build artifact before importing its code.
 * The returned executor map is for runner composition only, not a dispatch API.
 */
export function stageCapabilityPackages(
  rawPins: readonly CapabilityPackagePin[],
  packages: readonly CapabilityPackage[],
  verifyArtifact?: PackageArtifactVerifier,
): { contracts: CapabilityContract[]; executors: Map<string, CapabilityExecutor> } {
  const pins = z.array(capabilityPackagePinSchema).parse(rawPins);
  const byName = new Map(pins.map(pin => [pin.packageName, pin]));
  if (byName.size !== pins.length) throw Error("PACKAGE_PIN_DUPLICATE");
  const seen = new Set<string>();
  const contracts: CapabilityContract[] = [];
  const executors = new Map<string, CapabilityExecutor>();
  for (const pkg of packages) {
    const validated = validateCapabilityPackage(pkg);
    const manifest = validated.manifest;
    const pin = byName.get(manifest.packageName);
    if (!pin) throw Error("PACKAGE_NOT_PINNED");
    if (seen.has(manifest.packageName)) throw Error("PACKAGE_DUPLICATE");
    seen.add(manifest.packageName);
    if (pin.version !== manifest.version || pin.origin !== manifest.origin)
      throw Error("PACKAGE_PIN_MISMATCH");
    if (pin.manifestDigest !== digest(manifest)) throw Error("PACKAGE_DIGEST_MISMATCH");
    if (pin.artifactDigest !== undefined && (!verifyArtifact || verifyArtifact(pkg, pin) !== pin.artifactDigest))
      throw Error("PACKAGE_ARTIFACT_UNVERIFIED");
    for (const contract of validated.capabilities) {
      if (executors.has(contract.id)) throw Error("PACKAGE_CAPABILITY_COLLISION");
      const descriptor = Object.getOwnPropertyDescriptor(pkg.executors, contract.id);
      if (!descriptor || typeof descriptor.value !== "function" || !descriptor.enumerable)
        throw Error("PACKAGE_EXECUTOR_INVALID");
      contracts.push(contract);
      executors.set(contract.id, descriptor.value as CapabilityExecutor);
    }
  }
  if (seen.size !== pins.length) throw Error("PACKAGE_PIN_MISSING");
  return { contracts, executors };
}

/** Compatibility entry point: composition only, no dynamic installation. */
export async function loadCapabilityPackages(registry: CapabilityRegistry, rawPins: readonly CapabilityPackagePin[], packages: readonly CapabilityPackage[], verifyArtifact?: PackageArtifactVerifier): Promise<ReadonlyMap<string, CapabilityExecutor>> {
  const staged = stageCapabilityPackages(rawPins, packages, verifyArtifact);
  registry.registerNewBatch(staged.contracts);
  return staged.executors;
}
