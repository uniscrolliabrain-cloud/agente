import { createHash } from "node:crypto";
import { rasterImageType } from "./attachment-vision.ts";
import type { Files } from "../files.ts";
import { currentTenantScope } from "../tenant-scope.ts";

// Server-side only. Never accept owner or tenant from the browser payload.
export async function resolveCodeAttachment(files: Pick<Files, "get" | "bytes">, owner: string, tenantId: string, id: string) {
  if (!owner || !tenantId || currentTenantScope()?.tenantId !== tenantId) throw Error("CODE_ATTACHMENT_SCOPE_REQUIRED");
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)) throw Error("CODE_ATTACHMENT_INVALID_ID");
  const artifact = await files.get(owner, id);
  if (artifact.id !== id || !Number.isSafeInteger(artifact.size) || artifact.size < 1 || artifact.size > 10 * 1024 * 1024) throw Error("CODE_ATTACHMENT_INVALID_METADATA");
  const bytes = await files.bytes(owner, id, tenantId);
  if (bytes.length !== artifact.size) throw Error("CODE_ATTACHMENT_SIZE_MISMATCH");
  const declared=artifact.mimeType.toLowerCase();
  const rasterTypes=["image/png","image/jpeg","image/gif","image/webp"];
  if(rasterTypes.includes(declared)&&rasterImageType(bytes)!==declared)throw Error("CODE_ATTACHMENT_IMAGE_SIGNATURE_MISMATCH");
  return { id, name: artifact.name, mimeType: artifact.mimeType, size: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex"), bytes };
}
