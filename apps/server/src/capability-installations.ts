import { z } from "zod";
import { capabilityPackagePinSchema, type CapabilityPackagePin } from "./engine/capabilities/package-loader.ts";
import type { Config } from "./config.ts";
import type { GoogleAuth } from "./google-auth.ts";
import type { WorkspaceReadPort } from "./engine/workspaces/dispatcher.ts";
import { CapabilityRegistry, type capabilityScopeMode } from "./engine/capabilities/registry.ts";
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
    // Only an explicit host-owned native entry may omit external artifact evidence.
    if (installer.native !== undefined && installer.native !== true) throw Error("CHILD_INSTALLER_KIND_INVALID");
    if (installer.native !== true && !pin.artifactDigest) throw Error("CHILD_ARTIFACT_DIGEST_REQUIRED");
    if (typeof installer.install !== "function") throw Error("CHILD_INSTALLER_INVALID");
    // Prevent an installer from rewriting the trusted deployment pin.
    const fixedPin = Object.freeze({ ...pin });
    const install = installer.install.bind(installer);
    return { packageName: fixedPin.packageName, install: (target, context) => install(target, fixedPin, context) };
  });
}

/** Stage the complete configured set in isolated, temporary instances of the
 * existing registry and executor map. Installers must only add their own
 * contracts/adapters; they never receive previously installed executors.
 * No runtime/provider call or resource rollback is implied by staging. */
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
  if (!installations.length) return;

  const occupied = new Set((await target.registry.list()).map(contract => contract.id));
  for (const id of target.executors.keys()) occupied.add(id);
  const stagedContracts: Awaited<ReturnType<CapabilityRegistry["list"]>> = [];
  const stagedExecutors: CapabilityInstallationTarget["executors"] = new Map();

  for (const installation of installations) {
    // Use the same registry implementation and normal package staging path.
    // These are composition-local containers, not runtime registries.
    const local: CapabilityInstallationTarget = {
      registry: new CapabilityRegistry(),
      executors: new Map(),
    };
    const ids = await installation.install(local, context);
    if (!Array.isArray(ids) || !ids.length ||
        ids.some(id => typeof id !== "string" || !id.trim()) ||
        new Set(ids).size !== ids.length) {
      throw Error("CHILD_INSTALLATION_RESULT_INVALID: " + installation.packageName);
    }
    const declared = new Set(ids);
    const contracts = await local.registry.list();
    if (contracts.length !== declared.size || local.executors.size !== declared.size ||
        contracts.some(contract => !declared.has(contract.id)) ||
        [...local.executors.keys()].some(id => !declared.has(id))) {
      throw Error("CHILD_INSTALLATION_RESULT_MISMATCH: " + installation.packageName);
    }
    for (const contract of contracts) {
      const id = contract.id;
      if (occupied.has(id)) throw Error("CHILD_INSTALLATION_COLLISION: " + id);
      const executor = local.executors.get(id);
      if (!executor || typeof executor.run !== "function") {
        throw Error("CHILD_INSTALLATION_EXECUTOR_MISSING: " + id);
      }
      occupied.add(id);
      stagedContracts.push(contract);
      // Capture the validated callable, without retaining a mutable map entry.
      stagedExecutors.set(id, { run: executor.run.bind(executor) });
    }
  }

  // No await between the final collision check and publication. registerNewBatch
  // validates the complete contract batch before mutation. The actual runtime
  // target retains its identity and every pre-existing entry.
  for (const id of stagedExecutors.keys()) {
    if (target.executors.has(id)) throw Error("CHILD_INSTALLATION_COLLISION: " + id);
  }
  target.registry.registerNewBatch(stagedContracts);
  for (const [id, executor] of stagedExecutors) target.executors.set(id, executor);
}
