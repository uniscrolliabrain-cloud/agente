import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createGoogleReadPackage } from "../apps/server/src/engine/capabilities/google-read-package.ts";
import { createCyberCapabilityPackage } from "../apps/server/src/engine/capabilities/cyber-package.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";

// Manifest construction never executes a capability or resolves authority.
const unavailable = async (): Promise<never> => { throw Error("PIN_GENERATION_NO_EXECUTION"); };
// Selecting a native package must not require unrelated child tarballs.
const selected=process.argv.slice(2);
const known=["@agntia/ciberseguridad","@agntia/google-drive-read"];
if(selected.some(name=>!known.includes(name)))throw Error("UNKNOWN_PACKAGE_PIN");
const wanted=(name:string)=>selected.length===0||selected.includes(name);
const pins: {packageName:string;version:string;origin:string;manifestDigest:string;artifactDigest?:string}[]=[];
if(wanted("@agntia/ciberseguridad")){
  const { manifest } = createCyberCapabilityPackage({ read: unavailable }, unavailable);
  const artifact = resolve(process.cwd(), "vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz");
  pins.push({packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,
    manifestDigest:digest(manifest),artifactDigest:createHash("sha256").update(readFileSync(artifact)).digest("hex")});
}
if(wanted("@agntia/google-drive-read")){
  const google=createGoogleReadPackage({resolve:unavailable,current:unavailable}).manifest;
  pins.push({packageName:google.packageName,version:google.version,origin:google.origin,manifestDigest:digest(google)});
}
process.stdout.write(JSON.stringify(pins,null,2)+"\n");
