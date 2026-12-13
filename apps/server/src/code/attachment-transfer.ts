import type { Files } from "../files.ts";
import { resolveCodeAttachment } from "./attachment-source.ts";
import { attachmentMetadata } from "./attachment-metadata.ts";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const sessionPattern = /^[a-zA-Z0-9_-]{1,80}$/;

// Only the authenticated application proxy may call this function.
// base and token must come from trusted server configuration, never request data.
export async function transferCodeAttachment(input: {
  files: Pick<Files, "get" | "bytes">;
  owner: string; tenantId: string; sessionId: string; runId: string;
  authorize: () => Promise<boolean>; artifactId: string; base: string; token: string; signal?: AbortSignal;
}) {
  if (!sessionPattern.test(input.sessionId) || !uuid.test(input.runId) || !uuid.test(input.artifactId)) throw Error("CODE_ATTACHMENT_INVALID_SCOPE");
  if (input.token.length < 32) throw Error("CODE_ATTACHMENT_CONFIG_REQUIRED");
  input.signal?.throwIfAborted();
  const artifact = await resolveCodeAttachment(input.files, input.owner, input.tenantId, input.artifactId);
  const metadata = attachmentMetadata({name:artifact.name,mimeType:artifact.mimeType,size:artifact.size});
  if (!await input.authorize()) throw Error("CODE_TRANSFER_REVOKED");
  const response = await fetch(input.base + "/attachment-stage/" + input.sessionId + "/" + input.runId + "/" + artifact.id, {
    method: "POST",
    headers: { authorization: "Bearer " + input.token, "content-type": "application/octet-stream", "x-attachment-sha256": artifact.sha256 },
    body: new Uint8Array(artifact.bytes),
    redirect: "error",
    signal: input.signal ? AbortSignal.any([input.signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  });
  if (response.status !== 201) { await response.body?.cancel(); throw Error("CODE_ATTACHMENT_TRANSFER_FAILED"); }
  const receipt: unknown = await response.json();
  if (!receipt || typeof receipt !== "object" || !("id" in receipt) || !("size" in receipt) || !("sha256" in receipt) ||
      receipt.id !== artifact.id || receipt.size !== artifact.size || receipt.sha256 !== artifact.sha256) throw Error("CODE_ATTACHMENT_RECEIPT_MISMATCH");
  return { id: artifact.id, ...metadata, sha256: artifact.sha256 };
}

/** Prepare an ordered collection; callers must not launch until all receipts exist. */
export async function transferCodeAttachments(input: Omit<Parameters<typeof transferCodeAttachment>[0], "artifactId"> & { artifactIds: readonly string[] }) {
  const { artifactIds, ...scope } = input;
  if (artifactIds.length < 1 || artifactIds.length > 5 ||
      new Set(artifactIds).size !== artifactIds.length ||
      artifactIds.some(id => !uuid.test(id))) throw Error("CODE_ATTACHMENT_INVALID_COLLECTION");
  const deadline=AbortSignal.timeout(15000);
  const signal=scope.signal?AbortSignal.any([scope.signal,deadline]):deadline;
  const receipts: Awaited<ReturnType<typeof transferCodeAttachment>>[] = [];
  for (const artifactId of artifactIds) {
    receipts.push(await transferCodeAttachment({ ...scope, artifactId, signal }));
  }
  return receipts;
}
