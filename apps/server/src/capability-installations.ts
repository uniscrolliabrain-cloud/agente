import { z } from "zod";
import { installRedesFromHost, type RedesInstallationPorts } from "./engine/capabilities/redes-package.ts";
import { installMarketingFromHost, type MarketingInstallationPorts } from "./engine/capabilities/marketing-package.ts";
import { installConfiguredSales } from "./engine/capabilities/sales-bootstrap.ts";
import { installConfiguredIamotion } from "./engine/iamotion-v2/install.ts";
import {installWebstudioInspection, WEBSTUDIO_PACKAGE_NAME} from "./engine/capabilities/webstudio-installation.ts";
import { createGoogleReadAuthorization } from "./engine/capabilities/google-read-authorization.ts";
import { installGoogleReadPackage } from "./engine/capabilities/google-read-install.ts";
import type { GoogleAuth } from "./google-auth.ts";
import type { WorkspaceReadPort } from "./engine/workspaces/dispatcher.ts";
import type { Config } from "./config.ts";

export interface CapabilityInstallationContext {
  mode: Config["mode"];
  capabilityMode: string;
  google: Pick<GoogleAuth,"connection"|"accessToken">;
  authorizeWorkspaceRead: WorkspaceReadPort;
}
import type { CapabilityPackagePin } from "./engine/capabilities/package-loader.ts";
import type { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";

/** Explicit in-process composition; never from an HTTP body, tenant pin or model. */
export interface ChildCapabilityPorts {
  redes?: RedesInstallationPorts;
  marketing?: MarketingInstallationPorts;
}
export type CapabilityInstallationTarget = Parameters<typeof installCapabilityPackages>[0] & ChildCapabilityPorts;

export interface CapabilityInstallation {
  packageName: string;
  install(target: CapabilityInstallationTarget, context?: CapabilityInstallationContext): Promise<string[]>;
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
  ["agntia-redes", { install: installRedesFromHost }],
  ["@agntia/sdk", { install: installMarketingFromHost }],
  ["@agntia-ventas/sales", { install: installConfiguredSales }],
  ["@agntia/motion", { install: installConfiguredIamotion }],
  [WEBSTUDIO_PACKAGE_NAME, {install:installWebstudioInspection}],
  ["@agntia/google-drive-read", {native:true, async install(target,pin,context) {
    if(!context) throw Error("GOOGLE_READ_TRUSTED_CONTEXT_REQUIRED");
    return installGoogleReadPackage(target,createGoogleReadAuthorization(context.google,context.authorizeWorkspaceRead),
      {mode:context.mode,capabilityMode:context.capabilityMode,pin});
  }}],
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
