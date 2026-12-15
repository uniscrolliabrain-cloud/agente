import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {gunzipSync} from "node:zlib";
import type {CapabilityPackagePin} from "./package-loader.ts";
import type {installCapabilityPackages} from "./package-tools.ts";

export const WEBSTUDIO_RELEASE_SHA256 = "6d4069a82c2b33f3cefd0cfc9c985e40ebb08f109251623cfa81c712abb26d7f";
export const WEBSTUDIO_PACKAGE_NAME = "@agntia/webstudio-capabilities";
// Independently measured from AG03 artifact 16906469757, source 14a951da.
export const WEBSTUDIO_CANDIDATE_SHA256 = "bf47dca15da2c1766a9975243d1992b44ac3d4c16270d73e6f79135e31338a8b";

/** Verify the exact pinned npm release and the installed SDK files before import.
 * The lockfile additionally pins the SDK's transitive dependencies. */
export async function verifyWebstudioRelease(expected: string | undefined): Promise<string> {
  const release = expected === WEBSTUDIO_RELEASE_SHA256 ? "0.2.0" : expected === WEBSTUDIO_CANDIDATE_SHA256 ? "0.3.0" : null;
  if (!release) throw Error("WEBSTUDIO_ARTIFACT_PIN_MISMATCH");
  const bytes = await readFile(new URL(`../../../../../vendor/agntia-webstudio-capabilities-${release}.tgz`,import.meta.url));
  const measured = createHash("sha256").update(bytes).digest("hex");
  if (measured !== expected) throw Error("WEBSTUDIO_ARTIFACT_UNVERIFIED");
  const tar = gunzipSync(bytes, {maxOutputLength: 262144});
  const required = new Set(["index.mjs","audit-html.mjs","package.json","index.d.mts"]);
  const seen = new Set<string>();
  const root = new URL("./",import.meta.resolve(WEBSTUDIO_PACKAGE_NAME));
  for (let pos=0; pos+512<=tar.length;) {
    const header=tar.subarray(pos,pos+512);
    if (header.every(b=>b===0)) break;
    const entry=header.subarray(0,100).toString("utf8").replace(/\0.*$/s,"");
    const size=parseInt(header.subarray(124,136).toString("ascii").replace(/\0.*$/s,"").trim(),8);
    if (!Number.isSafeInteger(size) || size<0 || pos+512+size>tar.length) throw Error("WEBSTUDIO_TAR_INVALID");
    const file=entry.startsWith("package/") ? entry.slice(8) : "";
    if (required.has(file)) {
      if (seen.has(file) || (header[156]!==0 && header[156]!==48)) throw Error("WEBSTUDIO_TAR_INVALID");
      const installed=await readFile(new URL(file,root));
      if (!installed.equals(tar.subarray(pos+512,pos+512+size))) throw Error("WEBSTUDIO_INSTALLED_BYTES_MISMATCH");
      seen.add(file);
    }
    pos+=512+Math.ceil(size/512)*512;
  }
  if (seen.size!==required.size) throw Error("WEBSTUDIO_TAR_FILES_MISSING");
  return measured;
}

export async function installWebstudioInspection(target:Parameters<typeof installCapabilityPackages>[0],pin:CapabilityPackagePin):Promise<string[]> {
  // The new release must be mounted with its authorized host source adapter.
  // Never silently downgrade a final pin to the recovered single-capability profile.
  if(pin.version !== "0.2.0") throw Error("WEBSTUDIO_FINAL_HOST_REQUIRED");
  const measured=await verifyWebstudioRelease(pin.artifactDigest);
  // Fixed trusted module, imported only after exact release verification.
  const {createWebstudioInspectionPackage,installWebstudioPackage}=await import("./webstudio-package.ts");
  const pkg=createWebstudioInspectionPackage();
  return installWebstudioPackage(target,pin,candidate=>candidate===pkg?measured:undefined,pkg);
}
