// A verified publication reader is a composition dependency, not a new
// source of business knowledge. Editorial notebook text is never executable.
import { z } from "zod";
import type { BrandingCompilerPort, BrandingTokenRequest } from "./branding-package.ts";
import type { CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";
import { createHash } from "node:crypto";
const pin = z.object({tenantId:z.string().min(1),sourceRef:z.string().min(1),revision:z.number().int().positive(),
  sourceDigest:z.string().regex(/^[a-f0-9]{64}$/),payload:z.unknown()}).strict();
function canonical(value:unknown):string {
  if(value===null||typeof value!=="object")return JSON.stringify(value??null);
  if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";
  return "{"+Object.entries(value).filter(([,v])=>v!==undefined)
    .sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>JSON.stringify(k)+":"+canonical(v)).join(",")+"}";
}
export interface PublishedBrandReader {
  // Must enforce fresh resource-level access and verify approved publication,
  // not merely read a notebook or resolve a tenant capability grant.
  readApprovedBrand(ctx:CapabilityExecutionContext,request:BrandingTokenRequest):Promise<unknown>;
}
export function createPublishedBrandPort(reader:PublishedBrandReader,compile:BrandingCompilerPort["compile"]):BrandingCompilerPort {
  return {compile,async resolveAuthorizedSnapshot(request,ctx) {
    ctx.signal.throwIfAborted();
    const row=pin.parse(await reader.readApprovedBrand(ctx,request));
    if(row.tenantId!==ctx.tenantId||row.sourceRef!==request.sourceRef||
      row.revision!==request.revision||row.sourceDigest!==request.sourceDigest||
      createHash("sha256").update(canonical(row.payload)).digest("hex")!==row.sourceDigest)
      throw Error("BRANDING_PUBLICATION_BINDING_INVALID");
    const payload=z.object({tokenSet:z.object({tenantId:z.string()}).passthrough(),
      contrastPairs:z.array(z.unknown()),formats:z.array(z.unknown())}).strict().parse(row.payload);
    if(payload.tokenSet.tenantId!==ctx.tenantId)throw Error("BRANDING_PUBLICATION_TENANT_MISMATCH");
    ctx.signal.throwIfAborted();
    return {tenantId:row.tenantId,sourceRef:row.sourceRef,revision:row.revision,sourceDigest:row.sourceDigest,
      snapshot:{...payload,sourceRef:row.sourceRef,revision:row.revision,sourceDigest:row.sourceDigest}};
  }};
}
