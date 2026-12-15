import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { validateCapabilityPackage, type CapabilityPackage } from "../packages/domain/src/capability-package.ts";

// Only selected factories are imported. Native pin generation must not depend
// on unrelated child artifacts. These are recovered versions, not final releases.
const unavailable = (): never => { throw Error("PIN_GENERATION_NO_EXECUTION"); };
type Candidate = {name:string; archive?:string; load:()=>Promise<CapabilityPackage>};
const candidates:Candidate[] = [
  {name:"@agntia/ciberseguridad",archive:"agntia-ciberseguridad-0.1.0-alpha.2.tgz",load:async()=> (await import("../apps/server/src/engine/capabilities/cyber-package.ts")).createCyberCapabilityPackage({read:unavailable},unavailable)},
  {name:"@agntia/google-drive-read",load:async()=> (await import("../apps/server/src/engine/capabilities/google-read-package.ts")).createGoogleReadPackage({resolve:unavailable,current:unavailable})},
  {name:"@agntia/motion",archive:"agntia-motion-0.0.1-alpha.0.tgz",load:async()=> (await import("../apps/server/src/engine/capabilities/iamotion-package.ts")).createIAMotionCapabilityPackage({composeBehaviors:unavailable},unavailable)},
  {name:"@agntia/webstudio-capabilities",archive:"agntia-webstudio-capabilities-0.3.0.tgz",load:async()=> (await import("../apps/server/src/engine/capabilities/webstudio-package.ts")).createWebstudioInspectionPackage()},
  {name:"@agntia-ventas/sales",archive:"dogfooding-02/agntia-ventas-sales-0.1.0.tgz",load:async()=> (await import("../apps/server/src/engine/capabilities/sales-package.ts")).createSalesCapabilityPackage({resolve:unavailable,current:unavailable},{calculate:unavailable})},
  {name:"@agntia/sdk",archive:"agntia-sdk-0.1.0.tgz",load:async()=> (await import("../apps/server/src/engine/capabilities/marketing-package.ts")).createMarketingCapabilityPackage({segmentAuthorizedSnapshot:unavailable},{resolve:unavailable,current:unavailable})},
  {name:"agntia-redes",archive:"agntia-redes-0.1.0.tgz",load:async()=> (await import("../apps/server/src/engine/capabilities/redes-package.ts")).createRedesPreparationPackage({resolve:unavailable,current:unavailable})},
];
const selected=process.argv.slice(2);
const names=selected.length===0?["@agntia/ciberseguridad","@agntia/google-drive-read"]:selected;
if(new Set(names).size!==names.length || (names.includes("--all-vendored") && names.length!==1))throw Error("PIN_SELECTION_INVALID");
if(!names.includes("--all-vendored") && names.some(name=>!candidates.some(c=>c.name===name)))throw Error("UNKNOWN_PACKAGE_PIN");
const pins=[];
for(const candidate of candidates.filter(c=>names.includes("--all-vendored")||names.includes(c.name))){
  const {manifest}=validateCapabilityPackage(await candidate.load());
  if(manifest.packageName!==candidate.name)throw Error("PIN_FACTORY_NAME_MISMATCH: "+candidate.name);
  const archive=candidate.archive;
  pins.push({packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest),
    ...(archive?{artifactDigest:createHash("sha256").update(readFileSync(resolve(process.cwd(),"vendor",archive))).digest("hex")}:{})});
}
process.stdout.write(JSON.stringify(pins,null,2)+"\n");
