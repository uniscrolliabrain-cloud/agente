import type { TenantScopedStore } from "../../db-tenant.ts";
import { digest } from "../cognition/v2/storage.ts";
import { validateCapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import type { CapabilityPackagePin } from "./package-loader.ts";
import type { installCapabilityPackages } from "./package-tools.ts";
import { verifyVendoredRelease } from "./vendored-release.ts";

export const WEBSTUDIO_RELEASE_SHA256 = "bf47dca15da2c1766a9975243d1992b44ac3d4c16270d73e6f79135e31338a8b";
export const WEBSTUDIO_PACKAGE_NAME = "@agntia/webstudio-capabilities";

/** Verify the exact pinned npm release and the installed SDK files before import.
 * The lockfile additionally pins the SDK's transitive dependencies. */
export async function verifyWebstudioRelease(expected: string | undefined): Promise<string> {
  if (expected !== WEBSTUDIO_RELEASE_SHA256) throw Error("WEBSTUDIO_ARTIFACT_PIN_MISMATCH");
  return verifyVendoredRelease(WEBSTUDIO_PACKAGE_NAME, "agntia-webstudio-capabilities-0.3.0.tgz", expected);
}

export async function installWebstudioInspection(target: Parameters<typeof installCapabilityPackages>[0],
  pin: CapabilityPackagePin, source?: Pick<TenantScopedStore, "get">): Promise<string[]> {
  if (pin.version !== "0.3.0") throw Error("WEBSTUDIO_RELEASE_VERSION_MISMATCH");
  const measured = await verifyWebstudioRelease(pin.artifactDigest);
  const { bindWebstudioCompanySource, createWebstudioInspectionPackage, installWebstudioPackage } = await import("./webstudio-package.ts");
  const inspection = createWebstudioInspectionPackage();
  const pkg = digest(validateCapabilityPackage(inspection).manifest) === pin.manifestDigest || !source
    ? inspection
    : bindWebstudioCompanySource(source);
  return installWebstudioPackage(target, pin, (candidate) => candidate === pkg ? measured : undefined, pkg);
}
