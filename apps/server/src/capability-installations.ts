import { z } from "zod";
import { installConfiguredSales } from "./engine/capabilities/sales-bootstrap.ts";
import { installConfiguredIamotion } from "./engine/iamotion-v2/install.ts";
import {installWebstudioInspection, WEBSTUDIO_PACKAGE_NAME} from "./engine/capabilities/webstudio-installation.ts";
import type { CapabilityPackagePin } from "./engine/capabilities/package-loader.ts";
import type { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";

export interface CapabilityInstallation {
  packageName: string;
  install(target: Parameters<typeof installCapabilityPackages>[0]): Promise<string[]>;
}

interface CapabilityInstaller {
  install(target: Parameters<CapabilityInstallation["install"]>[0], pin: CapabilityPackagePin): Promise<string[]>;
  native?: true;
}

const pinSchema = z.strictObject({
  packageName: z.string().min(1).max(200),
  version: z.string().min(1).max(80),
  origin: z.string().min(1).max(200),
  manifestDigest: z.string().regex(/^[a-f0-9]{64}$/),
  artifactDigest: z.string().regex(/^[a-f0-9]{64}$/).optional(),
});

// Each vertical registers a trusted, statically imported installer here.
const installers: ReadonlyMap<string, CapabilityInstaller> = new Map<string, CapabilityInstaller>([
  ["@agntia-ventas/sales", { install: installConfiguredSales }],
  ["@agntia/motion", { install: installConfiguredIamotion }],
  [WEBSTUDIO_PACKAGE_NAME, {install:installWebstudioInspection}],
  // Add package entries here as their adapters are integrated.
]);

export function readCapabilityPackagePins(raw: string | undefined): CapabilityPackagePin[] {
  if (raw === undefined || raw === "") return [];
  if (raw.length > 65_536) throw Error("CHILD_PINS_TOO_LARGE");
  const pins = z.array(pinSchema).max(100).parse(JSON.parse(raw));
  if (new Set(pins.map(pin => pin.packageName)).size !== pins.length) {
    throw Error("CHILD_PIN_DUPLICATE");
  }
  return pins;
}

export function buildCapabilityInstallations(
  raw: string | undefined,
  trustedInstallers: ReadonlyMap<string, CapabilityInstaller> = installers,
): CapabilityInstallation[] {
  return readCapabilityPackagePins(raw).map(pin => {
    const installer = trustedInstallers.get(pin.packageName);
    if (!installer) throw Error("CHILD_PACKAGE_UNSUPPORTED: " + pin.packageName);
    if (!installer.native && !pin.artifactDigest) throw Error("CHILD_ARTIFACT_DIGEST_REQUIRED");
    return { packageName: pin.packageName, install: target => installer.install(target, pin) };
  });
}
