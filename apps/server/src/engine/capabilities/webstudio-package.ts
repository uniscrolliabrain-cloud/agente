import { capabilityPackage } from "../../../../../vendor/webstudio-capabilities/index.mjs";
import type { CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";
export const webstudioPackage: CapabilityPackage = capabilityPackage;
/** Composition only: trusted deployment supplies artifact evidence; tenant cannot install. */
export async function installWebstudioPackage(target: Parameters<typeof installCapabilityPackages>[0], pin: CapabilityPackagePin, verifyArtifact: PackageArtifactVerifier) {
  if (!pin.artifactDigest) throw Error("WEBSTUDIO_ARTIFACT_PIN_REQUIRED");
  return installCapabilityPackages(target,[pin],[webstudioPackage],verifyArtifact);
}

/** Only trusted process configuration can opt in; legacy global grants are forbidden. */
export async function mountWebstudioFromDeployment(target: Parameters<typeof installCapabilityPackages>[0],
  mode: "published" | "tenant" | "legacy", env: Readonly<Record<string,string|undefined>> = process.env) {
  const flag=env.WEBSTUDIO_C8_ENABLED;
  if (flag===undefined || flag==="" || flag==="false") return [];
  if (flag!=="true") throw Error("WEBSTUDIO_FLAG_INVALID");
  if (mode==="legacy") throw Error("WEBSTUDIO_TENANT_SCOPE_REQUIRED");
  const artifactDigest=env.WEBSTUDIO_C8_ARTIFACT_SHA256;
  const manifestDigest=env.WEBSTUDIO_C8_MANIFEST_SHA256;
  if (!artifactDigest || !manifestDigest || !/^[a-f0-9]{64}$/.test(artifactDigest) || !/^[a-f0-9]{64}$/.test(manifestDigest))
    throw Error("WEBSTUDIO_DEPLOYMENT_PINS_REQUIRED");
  const {createHash}=await import("node:crypto");
  const {readFile}=await import("node:fs/promises");
  const artifactFiles=["audit-html.mjs","index.mjs"];
  const artifactHash=createHash("sha256");
  for (const name of artifactFiles) {
    const bytes=await readFile(new URL("../../../../../vendor/webstudio-capabilities/"+name,import.meta.url));
    artifactHash.update(name+"\0"+bytes.length+"\0").update(bytes);
  }
  const measured=artifactHash.digest("hex");
  return installWebstudioPackage(target,{packageName:webstudioPackage.manifest.packageName,
    version:webstudioPackage.manifest.version,origin:webstudioPackage.manifest.origin,manifestDigest,artifactDigest},
    pkg=>pkg===webstudioPackage?measured:undefined);
}
