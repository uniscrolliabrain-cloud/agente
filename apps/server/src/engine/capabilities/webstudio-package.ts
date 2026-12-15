import { capabilityPackage } from "@agntia/webstudio-capabilities";
import { createHash } from "node:crypto";
import { z } from "zod";
import { currentTenantScope } from "../../tenant-scope.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";
import type { CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";
export const webstudioPackage: CapabilityPackage = capabilityPackage;
const referenceSchema=z.strictObject({artifactRef:z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,159}$/),expectedSha256:z.string().regex(/^[a-f0-9]{64}$/),version:z.number().int().positive()});
const sourceSchema=z.object({id:z.string(),type:z.literal("web_artifact"),status:z.literal("approved"),version:z.number().int().positive(),properties:z.object({html:z.string().max(32768),sha256:z.string().regex(/^[a-f0-9]{64}$/)}),provenance:z.object({source:z.string().min(1),actor:z.string().min(1)})});
/** Parent-owned source resolution. No raw HTML from the operation proposer. */
export function bindWebstudioCompanySource(db: Pick<TenantScopedStore,"get">): CapabilityPackage {
  const id="webstudio.audit.html";
  const inspection = createWebstudioInspectionPackage();
  return {manifest:{...webstudioPackage.manifest,capabilities:webstudioPackage.manifest.capabilities.map(c=>c.id!==id?inspection.manifest.capabilities[0]!:{...c,version:"1.1.0",inputs:{artifactRef:{type:"string"},expectedSha256:{type:"string"},version:{type:"integer"}},preconditions:["Approved web_artifact in active company partition"]})},
    executors:{...inspection.executors,[id]:async(raw,ctx)=>{
      const input=referenceSchema.parse(raw);
      const scope=currentTenantScope();
      if(!scope||scope.tenantId!==ctx.tenantId||scope.actorId!==ctx.actorId)throw Error("WEBSTUDIO_SOURCE_SCOPE_DENIED");
      ctx.signal.throwIfAborted();
      const entity=sourceSchema.parse(await db.get(ctx.actorId,"business-entities",input.artifactRef));
      if(entity.id!==input.artifactRef||entity.version!==input.version||entity.properties.sha256!==input.expectedSha256||createHash("sha256").update(entity.properties.html).digest("hex")!==input.expectedSha256)throw Error("WEBSTUDIO_SOURCE_CHANGED");
      ctx.signal.throwIfAborted();
      return webstudioPackage.executors[id]({html:entity.properties.html,artifactRef:entity.id,expectedSha256:input.expectedSha256},ctx);
    }}};
}
/** Composition only: trusted deployment supplies artifact evidence; tenant cannot install. */
export async function installWebstudioPackage(target: Parameters<typeof installCapabilityPackages>[0], pin: CapabilityPackagePin, verifyArtifact: PackageArtifactVerifier, pkg: CapabilityPackage = webstudioPackage) {
  if (!pin.artifactDigest) throw Error("WEBSTUDIO_ARTIFACT_PIN_REQUIRED");
  return installCapabilityPackages(target,[pin],[pkg],verifyArtifact);
}


/** Restricted production profile: only the pure inspection of bytes supplied
 * in an authorized operation. No company-source lookup, network or write.
 * The reference-bound audit remains available to a trusted composition that
 * can inject a scoped source reader; the common installer cannot grant it. */
export function createWebstudioInspectionPackage(): CapabilityPackage {
  const id = "webstudio.artifact.inspect";
  const contract = webstudioPackage.manifest.capabilities.find(c => c.id === id);
  if (!contract) throw Error("WEBSTUDIO_INSPECTION_CONTRACT_MISSING");
  return { manifest: {...webstudioPackage.manifest, capabilities: [{
    ...contract, version:"1.1.0", inputs:{schema:{type:"object",properties:{html:{type:"string",maxLength:32768}},required:["html"],additionalProperties:false}},
    tags:[...contract.tags,"child-repository"],
    preconditions:["Kernel-authorized supplied bytes; active tenant and actor scope"]
  }]}, executors:{[id]:async(input,ctx)=>{
    const scope=currentTenantScope();
    if (!scope || scope.tenantId!==ctx.tenantId || scope.actorId!==ctx.actorId) throw Error("WEBSTUDIO_SOURCE_SCOPE_DENIED");
    ctx.signal.throwIfAborted();
    return webstudioPackage.executors[id](z.strictObject({html:z.string().max(32768)}).parse(input),ctx);
  }}};
}
