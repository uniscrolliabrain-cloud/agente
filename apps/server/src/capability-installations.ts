import { z } from "zod";
import type { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./engine/capabilities/package-loader.ts";
import { installCyberCapabilityPackage } from "./engine/capabilities/cyber-package.ts";

export interface CapabilityInstallation {
  packageName: string;
  install(target: Parameters<typeof installCapabilityPackages>[0]): Promise<string[]>;
}

const pinSchema = z.strictObject({
  packageName: z.string().min(1).max(200),
  version: z.string().min(1).max(80),
  origin: z.string().min(1).max(200),
  manifestDigest: z.string().regex(/^[a-f0-9]{64}$/),
  artifactDigest: z.string().regex(/^[a-f0-9]{64}$/),
});

export function readCapabilityPackagePins(raw: string | undefined): CapabilityPackagePin[] {
  if (raw === undefined || raw === "") return [];
  if (raw.length > 65536) throw Error("CHILD_PINS_TOO_LARGE");
  const pins = z.array(pinSchema).max(100).parse(JSON.parse(raw));
  if (new Set(pins.map(p => p.packageName)).size !== pins.length)
    throw Error("CHILD_PIN_DUPLICATE");
  return pins;
}

type CyberDependencies = {
  bridge: Parameters<typeof installCyberCapabilityPackage>[2];
  resolveIdentity: Parameters<typeof installCyberCapabilityPackage>[3];
  verifyArtifact: PackageArtifactVerifier;
};
export interface CapabilityInstallationDependencies {
  cyber?: CyberDependencies;
}

/** Static allowlist. Deployment pins select code, never grant tenant authority.
 * Other verticals add their own case here; no dynamic imports from pin values.
 */
export function buildCapabilityInstallations(
  raw: string | undefined,
  dependencies: CapabilityInstallationDependencies = {},
): CapabilityInstallation[] {
  return readCapabilityPackagePins(raw).map(pin => {
    switch (pin.packageName) {
      case "@agntia/ciberseguridad": {
        const cyber = dependencies.cyber;
        if (!cyber) throw Error("CYBER_TRUSTED_DEPENDENCIES_REQUIRED");
        return {packageName: pin.packageName, install: target =>
          installCyberCapabilityPackage(target, pin, cyber.bridge, cyber.resolveIdentity, cyber.verifyArtifact)};
      }
      default: throw Error("CHILD_PACKAGE_UNSUPPORTED: " + pin.packageName);
    }
  });
}
