import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createGoogleReadPackage } from "../apps/server/src/engine/capabilities/google-read-package.ts";
import { createCyberCapabilityPackage } from "../apps/server/src/engine/capabilities/cyber-package.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";

// Manifest construction never executes a capability or resolves authority.
const unavailable = async (): Promise<never> => { throw Error("PIN_GENERATION_NO_EXECUTION"); };
const { manifest } = createCyberCapabilityPackage({ read: unavailable }, unavailable);
const artifact = resolve(process.cwd(), "vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz");
const pin = { packageName: manifest.packageName, version: manifest.version, origin: manifest.origin,
  manifestDigest: digest(manifest), artifactDigest: createHash("sha256").update(readFileSync(artifact)).digest("hex") };
const google = createGoogleReadPackage({resolve:unavailable,current:unavailable}).manifest;
const googlePin = {packageName:google.packageName,version:google.version,origin:google.origin,manifestDigest:digest(google)};
const selected=process.argv.slice(2);
const pins=[pin,googlePin];
if(selected.some(name=>!pins.some(p=>p.packageName===name)))throw Error("UNKNOWN_PACKAGE_PIN");
process.stdout.write(JSON.stringify(selected.length?pins.filter(p=>selected.includes(p.packageName)):pins, null, 2) + "\n");
