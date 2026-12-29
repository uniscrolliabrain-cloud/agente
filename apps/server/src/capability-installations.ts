import { z } from "zod";
import { verifyVendoredRelease } from "./engine/capabilities/vendored-release.ts";
import { installFinalChildPackage, type FinalChildHostPorts } from "./engine/capabilities/final-child-packages.ts";
import { CapabilityRegistry } from "./engine/capabilities/registry.ts";
import { digest } from "./engine/cognition/v2/storage.ts";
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
  webstudioSource?: Pick<import("./db-tenant.ts").TenantScopedStore, "get">;
}
import type { CapabilityPackagePin } from "./engine/capabilities/package-loader.ts";
import { installGestoriaCapabilityPackage, GESTORIA_PACKAGE_NAME, type GestoriaHostPorts } from "./engine/capabilities/gestoria-package.ts";
import { installDamaskCapabilityPackage, DAMASK_PACKAGE_NAME, type DamaskHostPorts } from "./engine/capabilities/damask-package.ts";
import { installFormacionCapabilityPackage, FORMACION_PACKAGE_NAME } from "./engine/capabilities/formacion-package.ts";
import { installCyberCapabilityPackage } from "./engine/capabilities/cyber-package.ts";
import { installVideoCapabilityPackage } from "./engine/capabilities/video-package.ts";
import { createBrandingCapabilityPackage, installBrandingPackage, type BrandingCompilerPort } from "./engine/capabilities/branding-package.ts";
import { createClientesCapabilityPackage, type ClientesReadPort } from "./engine/capabilities/clientes-package.ts";
import { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";
import type { PackageArtifactVerifier } from "./engine/capabilities/package-loader.ts";
import type { CapabilityPackage } from "../../../packages/domain/src/capability-package.ts";


/** Explicit in-process composition; never from an HTTP body, tenant pin or model. */
export interface ChildCapabilityPorts extends FinalChildHostPorts {
  gestoria?: GestoriaHostPorts;
  damask?: DamaskHostPorts;
  cyber?: { bridge: Parameters<typeof installCyberCapabilityPackage>[2]; resolveIdentity: Parameters<typeof installCyberCapabilityPackage>[3]; verifyArtifact: PackageArtifactVerifier };
  video?: { bridge: Parameters<typeof installVideoCapabilityPackage>[2]; resolveIdentity: Parameters<typeof installVideoCapabilityPackage>[3]; verifyArtifact: PackageArtifactVerifier };
  branding?: { compiler: BrandingCompilerPort; version: string; verifyArtifact: PackageArtifactVerifier };
  clientes?: { read: ClientesReadPort; verifyArtifact: PackageArtifactVerifier };
  redes?: RedesInstallationPorts;
  marketing?: MarketingInstallationPorts;
  /** Final child releases composed by trusted host only; never tenant data or dynamic package names. */
  finalPackages?: ReadonlyMap<string, { package: CapabilityPackage; verifyArtifact: PackageArtifactVerifier }>;
}
export type CapabilityInstallationTarget = Parameters<typeof installCapabilityPackages>[0] & ChildCapabilityPorts;

export interface CapabilityInstallation {
  packageName: string;
  /** Trusted deployment pin, retained for composition evidence. */
  pin?: Readonly<CapabilityPackagePin>;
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
const recoveredInstallers: ReadonlyMap<string, CapabilityInstaller> = new Map<string, CapabilityInstaller>([
  ["@agntia/ciberseguridad", { async install(target,pin) {
    if (pin.version === "0.1.0-alpha.4") return installFinalChildPackage(target, "@agntia/ciberseguridad", pin);
    const ports=target.cyber;
    if(!ports) throw Error("CYBER_TRUSTED_HOST_PORTS_REQUIRED");
    return installCyberCapabilityPackage(target,pin,ports.bridge,ports.resolveIdentity,ports.verifyArtifact);
  }}],
  ["@agntia/video", { async install(target,pin) {
    const ports=target.video;
    if(!ports) throw Error("VIDEO_TRUSTED_HOST_PORTS_REQUIRED");
    const measured = verifyVendoredRelease("@agntia/video", "dogfooding-02/agntia-video-0.4.0.tgz", pin.artifactDigest);
    return installVideoCapabilityPackage(target,pin,ports.bridge,ports.resolveIdentity,
      (pkg, expected) => ports.verifyArtifact(pkg, expected) === measured ? measured : undefined);
  }}],
  ["@agntia/domain", { async install(target,pin) {
    const ports=target.branding;
    if(!ports) throw Error("BRANDING_TRUSTED_HOST_PORTS_REQUIRED");
    return installBrandingPackage(target,createBrandingCapabilityPackage(ports.compiler,ports.version),pin,ports.verifyArtifact);
  }}],
  ["agntia-clientes", { async install(target,pin) {
    if (pin.artifactDigest === "145d35d2e9822bee7472f899e86fc80f2273a3c326f93d80561b9b5044105bd6")
      return installFinalChildPackage(target, "agntia-clientes", pin);
    const ports=target.clientes;
    if(!ports) throw Error("CLIENTES_TRUSTED_HOST_PORTS_REQUIRED");
    return installCapabilityPackages(target,[pin],[createClientesCapabilityPackage(ports.read)],ports.verifyArtifact);
  }}],
  ["agntia-redes", { install: (target, pin) => pin.artifactDigest === "66c0ac85527cb924b19ea8e9daf5b901dec594dd7116d7f63ca6e0defc61064c"
    ? installFinalChildPackage(target, "agntia-redes", pin) : installRedesFromHost(target, pin) }],
  ["@agntia/sdk", { install: installMarketingFromHost }],
  ["@agntia-ventas/sales", { install: installConfiguredSales }],
  ["@agntia/motion", { install: (target, pin) => pin.version === "0.0.1-alpha.1"
    ? installFinalChildPackage(target, "@agntia/motion", pin) : installConfiguredIamotion(target, pin) }],
  ["@agntia-branding/domain", { install: (target, pin) => {
    if (!target.brandingSnapshot) throw Error("CHILD_FINAL_PACKAGE_HOST_REQUIRED: BRANDING_APPROVED_SNAPSHOT_REQUIRED");
    return installFinalChildPackage(target, "@agntia-branding/domain", pin);
  } }],
  ["@agntia/marketing-sdk", { install: (target, pin) => installFinalChildPackage(target, "@agntia/marketing-sdk", pin) }],
  [WEBSTUDIO_PACKAGE_NAME, {install: (target, pin, context) => installWebstudioInspection(target, pin, context?.webstudioSource)}],
  [GESTORIA_PACKAGE_NAME, {native:true, async install(target,pin) {
    return installGestoriaCapabilityPackage(target, pin, target.gestoria);
  }}],
  [DAMASK_PACKAGE_NAME, {native:true, async install(target,pin) {
    return installDamaskCapabilityPackage(target, pin, target.damask);
  }}],
  [FORMACION_PACKAGE_NAME, {native:true, async install(target,pin) {
    return installFormacionCapabilityPackage(target, pin);
  }}],
  ["@agntia/google-drive-read", {native:true, async install(target,pin,context) {
    if(!context) throw Error("GOOGLE_READ_TRUSTED_CONTEXT_REQUIRED");
    return installGoogleReadPackage(target,createGoogleReadAuthorization(context.google,context.authorizeWorkspaceRead),
      {mode:context.mode,capabilityMode:context.capabilityMode,pin});
  }}],
]);

// Final namespace names are explicitly admitted; the legacy packages retain their
// existing installers. A trusted host factory can replace a recovered package
// only under its exact configured name and verified artifact pin.
const installers = new Map(recoveredInstallers);
for (const [name, fallback] of installers) {
  if (fallback.native) continue;
  installers.set(name, {
    async install(target, pin, context) {
      const final = target.finalPackages?.get(name);
      if (!final) return fallback.install(target, pin, context);
      if (final.package.manifest.packageName !== name) throw Error("CHILD_FINAL_PACKAGE_NAME_MISMATCH");
      return installCapabilityPackages(target, [pin], [final.package], final.verifyArtifact);
    },
  });
}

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
    return { packageName: pin.packageName, pin: Object.freeze({...pin}), async install(target, context) {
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

export interface InstalledCapabilityEvidence {
  packageName: string;
  nativeId: string;
  contractDigest: string;
  version: string;
  /** Null for manually composed installations without a deployment pin. */
  pin: Readonly<CapabilityPackagePin> | null;
  state: "installed";
}

/** Composition-only transaction: stage all child registrations before exposing any.
 * Trusted installers must not perform external effects during composition.
 * This protects registry/executor state, not arbitrary resources owned by host ports.
 */
export async function installCapabilityBatch(
  target: CapabilityInstallationTarget,
  installations: readonly CapabilityInstallation[],
  context?: CapabilityInstallationContext,
  receipt?: InstalledCapabilityEvidence[],
): Promise<string[]> {
  const names = new Set(installations.map(item => item.packageName));
  // Legacy and renamed distributions are alternatives, not separate providers.
  for (const [legacy, current] of [["@agntia/domain","@agntia-branding/domain"],["@agntia/sdk","@agntia/marketing-sdk"]]) {
    if (names.has(legacy) && names.has(current)) throw Error("CHILD_PROVIDER_PACKAGE_CONFLICT: " + current);
  }
  if (names.size !== installations.length) throw Error("CHILD_INSTALLATION_DUPLICATE");
  if (!installations.length) return [];
  const original = await target.registry.list();
  const originalExecutors = new Map(target.executors);
  const registry = new CapabilityRegistry();
  registry.registerNewBatch(original);
  const executors = new Map(originalExecutors);
  const staged = {...target, registry, executors};
  const reported = new Set<string>();
  const ownership = new Map<string, CapabilityInstallation>();
  for (const installation of installations) {
    const ids = await installation.install(staged, context);
    if (!Array.isArray(ids) || !ids.length) throw Error("CHILD_INSTALLATION_RESULT_MISMATCH: " + installation.packageName);
    for (const id of ids) {
      if (reported.has(id)) throw Error("CHILD_INSTALLATION_DUPLICATE_ID: " + id);
      reported.add(id);
      ownership.set(id, installation);
    }
  }
  const stagedContracts = await registry.list();
  const prior = new Map(original.map(contract => [contract.id, digest(contract)]));
  const added = stagedContracts.filter(contract => !prior.has(contract.id));
  if (stagedContracts.length !== original.length + reported.size ||
      added.length !== reported.size ||
      stagedContracts.some(contract => prior.has(contract.id) && prior.get(contract.id) !== digest(contract)) ||
      added.some(contract => !reported.has(contract.id) || !executors.has(contract.id) || originalExecutors.has(contract.id)) ||
      executors.size !== originalExecutors.size + added.length ||
      [...originalExecutors].some(([id, value]) => executors.get(id) !== value)) {
    throw Error("CHILD_INSTALLATION_BATCH_MISMATCH");
  }
  // No await between the final executor check and the synchronous commit.
  // This entrypoint runs before consumers are exposed during createApp.
  const current = await target.registry.list();
  if (digest(current) !== digest(original) ||
      target.executors.size !== originalExecutors.size ||
      [...originalExecutors].some(([id, value]) => target.executors.get(id) !== value))
    throw Error("CHILD_INSTALLATION_TARGET_CHANGED");
  const evidence: InstalledCapabilityEvidence[] = added.map(contract => ({
    packageName: ownership.get(contract.id)!.packageName,
    nativeId: contract.id, version: contract.version, contractDigest: digest(contract),
    pin: ownership.get(contract.id)!.pin ?? null, state: "installed",
  }));
  target.registry.registerNewBatch(added);
  for (const contract of added) target.executors.set(contract.id, executors.get(contract.id)!);
  if (receipt) receipt.push(...evidence);
  return [...reported].sort();
}
