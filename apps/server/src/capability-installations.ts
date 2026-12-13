import type { installCapabilityPackages } from "./engine/capabilities/package-tools.ts";

export interface CapabilityInstallation {
  packageName: string;
  install(target: Parameters<typeof installCapabilityPackages>[0]): Promise<string[]>;
}
