import { createGoogleReadPackage, type GoogleReadAuthorization } from "./google-read-package.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityRegistry } from "./registry.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";

/** Deployment configuration is trusted; a tenant cannot install a package.
 * Installation is not publication or a grant. No network activity at bootstrap. */
export async function installGoogleReadPackage(
  target:{registry:CapabilityRegistry;executors:Map<string,ToolExecutor>},
  auth:GoogleReadAuthorization,
  options:{mode:string;capabilityMode:string;manifestDigest?:string},
):Promise<string[]> {
  if(options.manifestDigest===undefined || options.manifestDigest==="") return [];
  if(options.mode!=="live" || !["published","tenant"].includes(options.capabilityMode))
    throw Error("GOOGLE_READ_GOVERNED_LIVE_REQUIRED");
  return installCapabilityPackages(target,[{
    packageName:"@agntia/google-drive-read",version:"1.0.0",
    origin:"connector:google-workspace",manifestDigest:options.manifestDigest,
  }],[createGoogleReadPackage(auth)]);
}
