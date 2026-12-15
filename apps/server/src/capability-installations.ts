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
import { installCyberCapabilityPackage } from "./engine/capabilities/cyber-package.ts";
import { installVideoCapabilityPackage } from "./engine/capabilities/video-package.ts";
import { createBrandingCapabilityPackage, installBrandingPackage, type BrandingCompilerPort } from "./engine/capabilities/branding-package.ts";
import { createClientesCapabilityPackage, type ClientesReadPort } from "./engine/capabilities/clientes-package.ts";
import { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";
import type { PackageArtifactVerifier } from "./engine/capabilities/package-loader.ts";


/** Explicit in-process composition; never from an HTTP body, tenant pin or model. */
export interface ChildCapabilityPorts {
  cyber?: { bridge: Parameters<typeof installCyberCapabilityPackage>[2]; resolveIdentity: Parameters<typeof installCyberCapabilityPackage>[3]; verifyArtifact: PackageArtifactVerifier };
  video?: { bridge: Parameters<typeof installVideoCapabilityPackage>[2]; resolveIdentity: Parameters<typeof installVideoCapabilityPackage>[3]; verifyArtifact: PackageArtifactVerifier };
  branding?: { compiler: BrandingCompilerPort; version: string; verifyArtifact: PackageArtifactVerifier };
  clientes?: { read: ClientesReadPort; verifyArtifact: PackageArtifactVerifier };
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
  ["@agntia/ciberseguridad", { async install(target,pin) {
    const ports=target.cyber;
    if(!ports) throw Error("CYBER_TRUSTED_HOST_PORTS_REQUIRED");
    return installCyberCapabilityPackage(target,pin,ports.bridge,ports.resolveIdentity,ports.verifyArtifact);
  }}],
  ["@agntia/video", { async install(target,pin) {
    const ports=target.video;
    if(!ports) throw Error("VIDEO_TRUSTED_HOST_PORTS_REQUIRED");
    return installVideoCapabilityPackage(target,pin,ports.bridge,ports.resolveIdentity,ports.verifyArtifact);
  }}],
  ["@agntia/domain", { async install(target,pin) {
    const ports=target.branding;
    if(!ports) throw Error("BRANDING_TRUSTED_HOST_PORTS_REQUIRED");
    return installBrandingPackage(target,createBrandingCapabilityPackage(ports.compiler,ports.version),pin,ports.verifyArtifact);
  }}],
  ["agntia-clientes", { async install(target,pin) {
    const ports=target.clientes;
    if(!ports) throw Error("CLIENTES_TRUSTED_HOST_PORTS_REQUIRED");
    return installCapabilityPackages(target,[pin],[createClientesCapabilityPackage(ports.read)],ports.verifyArtifact);
  }}],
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
    return { packageName: pin.packageName, async install(target, context) {
      // Snapshot existing registrations; an installer may only add its own batch.
      const before = new Set((await target.registry.list()).map(contract => contract.id));
      const previousExecutors = new Map(target.executors);
      const ids = await installer.install(target, Object.freeze({...pin}), context);
      const after = await target.registry.list();
      const added = after.filter(contract => !before.has(contract.id)).map(contract => contract.id);
      if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length ||
          ids.some(id => typeof id !== "string" || before.has(id) || !added.includes(id) || !target.executors.has(id)) ||
          added.length !== ids.length ||
          after.length !== before.size + added.length ||
          target.executors.size !== previousExecutors.size + added.length ||
          [...previousExecutors].some(([id, executor]) => target.executors.get(id) !== executor)) {
        // Bootstrap must abort; no registry is published. Do not claim rollback of
        // arbitrary host resources or continue to the next installer.
        throw Error("CHILD_INSTALLATION_RESULT_MISMATCH: " + pin.packageName);
      }
      return [...ids].sort();
    } };
  });
}
