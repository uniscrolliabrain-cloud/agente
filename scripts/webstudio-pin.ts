import {createWebstudioInspectionPackage} from "../apps/server/src/engine/capabilities/webstudio-package.ts";
import {WEBSTUDIO_RELEASE_SHA256,verifyWebstudioRelease} from "../apps/server/src/engine/capabilities/webstudio-installation.ts";
import {digest} from "../apps/server/src/engine/cognition/v2/storage.ts";
import {validateCapabilityPackage} from "../packages/domain/src/capability-package.ts";
await verifyWebstudioRelease(WEBSTUDIO_RELEASE_SHA256);
const {manifest}=validateCapabilityPackage(createWebstudioInspectionPackage());
console.log(JSON.stringify([{packageName:manifest.packageName,version:manifest.version,origin:manifest.origin,manifestDigest:digest(manifest),artifactDigest:WEBSTUDIO_RELEASE_SHA256}]));
