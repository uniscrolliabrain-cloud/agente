import { capabilityPackage } from "../../../../../vendor/webstudio-capabilities/index.mjs";
import { createHash } from "node:crypto";
import { z } from "zod";
import { currentTenantScope } from "../../../tenant-scope.ts";
import type { TenantScopedStore } from "../../../db-tenant.ts";
import type { CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";
export const webstudioPackage: CapabilityPackage = capabilityPackage;
const referenceSchema=z.strictObject({artifactRef:z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,159}$/),expectedSha256:z.string().regex(/^[a-f0-9]{64}$/),version:z.number().int().positive()});
const sourceSchema=z.object({id:z.string(),type:z.literal("web_artifact"),status:z.literal("approved"),version:z.number().int().positive(),properties:z.object({html:z.string().max(32768),sha256:z.string().regex(/^[a-f0-9]{64}$/)}),provenance:z.object({source:z.string().min(1),actor:z.string().min(1)})});
/** Parent-owned source resolution. No raw HTML from the operation proposer. */
export function bindWebstudioCompanySource(db: Pick<TenantScopedStore,"get">): CapabilityPackage {
  const id="webstudio.audit.html";
  return {manifest:{...webstudioPackage.manifest,capabilities:webstudioPackage.manifest.capabilities.map(c=>c.id!==id?c:{...c,version:"1.1.0",inputs:{artifactRef:{type:"string"},expectedSha256:{type:"string"},version:{type:"integer"}},preconditions:["Approved web_artifact in active company partition"]})},
    executors:{...webstudioPackage.executors,[id]:async(raw,ctx)=>{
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

/** Only trusted process configuration can opt in; legacy global grants are forbidden. */
export async function mountWebstudioFromDeployment(target: Parameters<typeof installCapabilityPackages>[0],
  mode: "published" | "tenant" | "legacy", env: Readonly<Record<string,string|undefined>> = process.env, db?: Pick<TenantScopedStore,"get">) {
  const flag=env.WEBSTUDIO_C8_ENABLED;
  if (flag===undefined || flag==="" || flag==="false") return [];
  if (flag!=="true") throw Error("WEBSTUDIO_FLAG_INVALID");
  if (mode==="legacy") throw Error("WEBSTUDIO_TENANT_SCOPE_REQUIRED");
  const artifactDigest=env.WEBSTUDIO_C8_ARTIFACT_SHA256;
  const manifestDigest=env.WEBSTUDIO_C8_MANIFEST_SHA256;
  if (!artifactDigest || !manifestDigest || !/^[a-f0-9]{64}$/.test(artifactDigest) || !/^[a-f0-9]{64}$/.test(manifestDigest))
    throw Error("WEBSTUDIO_DEPLOYMENT_PINS_REQUIRED");
  if (!db) throw Error("WEBSTUDIO_COMPANY_SOURCE_REQUIRED");
  const pkg=bindWebstudioCompanySource(db);
  const {readFile}=await import("node:fs/promises");
  const artifactFiles=["audit-html.mjs","index.mjs"];
  const artifactHash=createHash("sha256");
  for (const name of artifactFiles) {
    const bytes=await readFile(new URL("../../../../../vendor/webstudio-capabilities/"+name,import.meta.url));
    artifactHash.update(name+"\0"+bytes.length+"\0").update(bytes);
  }
  const measured=artifactHash.digest("hex");
  return installWebstudioPackage(target,{packageName:webstudioPackage.manifest.packageName,
    version:webstudioPackage.manifest.version,origin:webstudioPackage.manifest.origin,manifestDigest,artifactDigest},
    candidate=>candidate===pkg?measured:undefined,pkg);
}
