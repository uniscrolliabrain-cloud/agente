import { capabilityPackage } from "../../../../../vendor/webstudio-capabilities/index.mjs";
import type { CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";
export const webstudioPackage: CapabilityPackage = capabilityPackage;
/** Composition only: trusted deployment supplies artifact evidence; tenant cannot install. */
export async function installWebstudioPackage(target: Parameters<typeof installCapabilityPackages>[0], pin: CapabilityPackagePin, verifyArtifact: PackageArtifactVerifier) {
  if (!pin.artifactDigest) throw Error("WEBSTUDIO_ARTIFACT_PIN_REQUIRED");
  return installCapabilityPackages(target,[pin],[webstudioPackage],verifyArtifact);
}
