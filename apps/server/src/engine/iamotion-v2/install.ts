import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { installIamotionCapabilityPackage } from "../capabilities/iamotion-package.ts";
import { configuredMotionAuthorization, createMotionAssetResolver, motionCompiler } from "./sdk-adapter.ts";

export function installConfiguredIamotion(
  target: Parameters<typeof installIamotionCapabilityPackage>[0],
  pin: Parameters<typeof installIamotionCapabilityPackage>[1],
) {
  // The immutable deployment must include the same archive used by frozen pnpm install.
  const path = resolve(process.cwd(), "vendor/agntia-motion-0.0.1-alpha.0.tgz");
  const actual = createHash("sha256").update(readFileSync(path)).digest("hex");
  if (actual !== "fe5814cf62ae64e03f18042eb5d55617d545d04f2abf017b6dd7202e9420e764" || actual !== pin.artifactDigest)
    throw Error("IAMOTION_ARTIFACT_UNVERIFIED");
  const auth = configuredMotionAuthorization(process.env.IAMOTION_ASSET_GRANTS);
  return installIamotionCapabilityPackage(target,pin,motionCompiler,createMotionAssetResolver(auth),()=>actual);
}
