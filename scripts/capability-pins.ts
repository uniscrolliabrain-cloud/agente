import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createGoogleReadPackage } from "../apps/server/src/engine/capabilities/google-read-package.ts";
import { createCyberCapabilityPackage } from "../apps/server/src/engine/capabilities/cyber-package.ts";
import { createIAMotionCapabilityPackage } from "../apps/server/src/engine/capabilities/iamotion-package.ts";
import { createWebstudioInspectionPackage } from "../apps/server/src/engine/capabilities/webstudio-package.ts";
import { createSalesCapabilityPackage } from "../apps/server/src/engine/capabilities/sales-package.ts";
import { createMarketingCapabilityPackage } from "../apps/server/src/engine/capabilities/marketing-package.ts";
import { createRedesPreparationPackage } from "../apps/server/src/engine/capabilities/redes-package.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { validateCapabilityPackage, type CapabilityPackage } from "../packages/domain/src/capability-package.ts";

// Manifest construction is not installation, authorization or artifact attestation.
const unavailable = (): never => { throw Error("PIN_GENERATION_NO_EXECUTION"); };
const candidates: {pkg:CapabilityPackage; archive?:string}[] = [
  {pkg:createCyberCapabilityPackage({read:unavailable},unavailable),archive:"agntia-ciberseguridad-0.1.0-alpha.2.tgz"},
  {pkg:createGoogleReadPackage({resolve:unavailable,current:unavailable})},
  {pkg:createIAMotionCapabilityPackage({composeBehaviors:unavailable},unavailable),archive:"agntia-motion-0.0.1-alpha.0.tgz"},
  {pkg:createWebstudioInspectionPackage(),archive:"agntia-webstudio-capabilities-0.2.0.tgz"},
  {pkg:createSalesCapabilityPackage({resolve:unavailable,current:unavailable},{calculate:unavailable}),archive:"agntia-ventas-sales-0.1.0.tgz"},
  {pkg:createMarketingCapabilityPackage({segmentAuthorizedSnapshot:unavailable},{resolve:unavailable,current:unavailable}),archive:"agntia-sdk-0.1.0.tgz"},
  {pkg:createRedesPreparationPackage({resolve:unavailable,current:unavailable}),archive:"agntia-redes-0.1.0.tgz"},
];
const selected=process.argv.slice(2);
// Preserve the existing default; explicit --all-vendored is an inventory, never activation.
const names=selected.length===0?["@agntia/ciberseguridad","@agntia/google-drive-read"]:selected;
if(names.includes("--all-vendored") && names.length!==1)throw Error("PIN_SELECTION_INVALID");
if(!names.includes("--all-vendored") && names.some(name=>!candidates.some(({pkg})=>pkg.manifest.packageName===name)))throw Error("UNKNOWN_PACKAGE_PIN");
const pins=candidates.filter(({pkg})=>names.includes("--all-vendored")||names.includes(pkg.manifest.packageName)).map(({pkg,archive})=>{
  const {manifest}=validateCapabilityPackage(pkg);
  return {packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest),
    ...(archive?{artifactDigest:createHash("sha256").update(readFileSync(resolve(process.cwd(),"vendor",archive))).digest("hex")}:{})};
});
process.stdout.write(JSON.stringify(pins,null,2)+"\n");
