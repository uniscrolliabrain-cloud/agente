import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createCyberCapabilityPackage } from "../apps/server/src/engine/capabilities/cyber-package.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";

// Manifest construction never executes a capability or resolves authority.
const unavailable = async (): Promise<never> => { throw Error("PIN_GENERATION_NO_EXECUTION"); };
const { manifest } = createCyberCapabilityPackage({ read: unavailable }, unavailable);
const artifact = resolve(process.cwd(), "vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz");
const pin = { packageName: manifest.packageName, version: manifest.version, origin: manifest.origin,
  manifestDigest: digest(manifest), artifactDigest: createHash("sha256").update(readFileSync(artifact)).digest("hex") };
process.stdout.write(JSON.stringify([pin], null, 2) + "\n");
