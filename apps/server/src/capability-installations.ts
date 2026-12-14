import { z } from "zod";
import { capabilityPackagePinSchema, type CapabilityPackagePin } from "./engine/capabilities/package-loader.ts";
import type { Config } from "./config.ts";
import type { GoogleAuth } from "./google-auth.ts";
import type { WorkspaceReadPort } from "./engine/workspaces/dispatcher.ts";
import type { capabilityScopeMode } from "./engine/capabilities/registry.ts";
import type { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";

export type CapabilityInstallationTarget = Parameters<typeof installCapabilityPackages>[0];

/** Host-owned ports only; never built from a model, tenant input or HTTP body.
 * Provider-specific ports must be authorized and added explicitly, not invented. */
export interface CapabilityInstallationContext {
  readonly mode: Config["mode"];
  readonly capabilityMode: ReturnType<typeof capabilityScopeMode>;
  readonly google: Pick<GoogleAuth, "connection" | "accessToken">;
  readonly authorizeWorkspaceRead: WorkspaceReadPort;
}

export interface CapabilityInstallation {
  packageName: string;
  install(target: CapabilityInstallationTarget, context?: CapabilityInstallationContext): Promise<string[]>;
}

export interface CapabilityInstaller {
  install(target: CapabilityInstallationTarget, pin: CapabilityPackagePin, context?: CapabilityInstallationContext): Promise<string[]>;
  native?: true;
}

// Each vertical registers a trusted, statically imported installer here.
const installers: ReadonlyMap<string, CapabilityInstaller> = new Map<string, CapabilityInstaller>([
  // Add package entries here as their adapters are integrated.
]);

export function readCapabilityPackagePins(raw: string | undefined): CapabilityPackagePin[] {
  if (raw === undefined || raw === "") return [];
  if (raw.length > 65_536) throw Error("CHILD_PINS_TOO_LARGE");
  const pins = z.array(capabilityPackagePinSchema).max(100).parse(JSON.parse(raw));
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

/** Check the actual common registry and executor map, not an installer's claim.
 * Composition only: rejected startup is not a rollback of resources or effects.
 * Existing native descriptive capabilities are not required to have executors. */
export async function installConfiguredCapabilityPackages(
  target: CapabilityInstallationTarget,
  installations: readonly CapabilityInstallation[],
  context: CapabilityInstallationContext,
): Promise<void> {
  const names = new Set<string>();
  for (const installation of installations) {
    if (names.has(installation.packageName)) throw Error("CHILD_INSTALLATION_DUPLICATE");
    names.add(installation.packageName);
  }
  for (const installation of installations) {
    const beforeContracts = new Set((await target.registry.list()).map(contract => contract.id));
    const beforeExecutors = new Set(target.executors.keys());
    const ids = await installation.install(target, context);
    if (!Array.isArray(ids) || !ids.length ||
        ids.some(id => typeof id !== "string" || !id.trim()) ||
        new Set(ids).size !== ids.length) {
      throw Error("CHILD_INSTALLATION_RESULT_INVALID: " + installation.packageName);
    }
    const declared = new Set(ids);
    const newContracts = (await target.registry.list()).filter(contract => !beforeContracts.has(contract.id));
    const newExecutors = [...target.executors.keys()].filter(id => !beforeExecutors.has(id));
    if (newContracts.length !== declared.size || newExecutors.length !== declared.size ||
        newContracts.some(contract => !declared.has(contract.id)) ||
        newExecutors.some(id => !declared.has(id))) {
      throw Error("CHILD_INSTALLATION_RESULT_MISMATCH: " + installation.packageName);
    }
    for (const id of declared) {
      if (beforeContracts.has(id) || beforeExecutors.has(id) ||
          !(await target.registry.get(id)) ||
          typeof target.executors.get(id)?.run !== "function") {
        throw Error("CHILD_INSTALLATION_EXECUTOR_MISSING: " + id);
      }
    }
  }
}
