import { z } from "zod";
import type { Config } from "./config.ts";
import type { GoogleAuth } from "./google-auth.ts";
import type { WorkspaceReadPort } from "./engine/workspaces/dispatcher.ts";
import type { capabilityScopeMode } from "./engine/capabilities/registry.ts";
import { createGoogleReadAuthorization } from "./engine/capabilities/google-read-authorization.ts";
import { installGoogleReadPackage } from "./engine/capabilities/google-read-install.ts";
import { installConfiguredSales } from "./engine/capabilities/sales-bootstrap.ts";
import { installConfiguredIamotion } from "./engine/iamotion-v2/install.ts";
import { installWebstudioInspection, WEBSTUDIO_PACKAGE_NAME } from "./engine/capabilities/webstudio-installation.ts";
import type { CapabilityPackagePin } from "./engine/capabilities/package-loader.ts";
import type { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";

export interface CapabilityInstallationContext {
  readonly mode: Config["mode"];
  readonly capabilityMode: ReturnType<typeof capabilityScopeMode>;
  readonly google: Pick<GoogleAuth, "connection" | "accessToken">;
  readonly authorizeWorkspaceRead: WorkspaceReadPort;
}

export interface CapabilityInstallation {
  packageName: string;
  install(target: Parameters<typeof installCapabilityPackages>[0], context?: CapabilityInstallationContext): Promise<string[]>;
}

interface CapabilityInstaller {
  install(target: Parameters<CapabilityInstallation["install"]>[0], pin: CapabilityPackagePin, context?: CapabilityInstallationContext): Promise<string[]>;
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
  ["@agntia/motion", { install: installConfiguredIamotion }],
  [WEBSTUDIO_PACKAGE_NAME, { install: installWebstudioInspection }],
  ["@agntia-ventas/sales", { install: installConfiguredSales }],
  ["@agntia/google-drive-read", { native: true, async install(target, pin, context) {
    if (!context) throw Error("GOOGLE_READ_TRUSTED_CONTEXT_REQUIRED");
    return installGoogleReadPackage(target, createGoogleReadAuthorization(context.google, context.authorizeWorkspaceRead),
      { mode: context.mode, capabilityMode: context.capabilityMode, pin });
  }}],
  // Cyber, Clientes, Marca, Video, Marketing and Redes require explicit authorized host ports and verified artifacts.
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
    return { packageName: pin.packageName, install: (target, context) => installer.install(target, pin, context) };
  });
}
