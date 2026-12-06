import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile, link, unlink, readFile, lstat, realpath } from "node:fs/promises";
import { join, relative, isAbsolute } from "node:path";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const sessionPattern = /^[a-zA-Z0-9_-]{1,80}$/;
const maxBytes = 10 * 1024 * 1024;
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

// root must be a trusted private Computer state directory, outside all checkouts.
// Caller must authenticate and authorize session ownership before invoking.
export async function stageCodeAttachment(root: string, sessionId: string, runId: string, id: string, expectedHash: string, bytes: Uint8Array) {
  if (!sessionPattern.test(sessionId) || !uuid.test(runId) || !uuid.test(id)) throw Error("CODE_ATTACHMENT_INVALID_SCOPE");
  if (bytes.length < 1 || bytes.length > maxBytes || !/^[a-f0-9]{64}$/.test(expectedHash) || hash(bytes) !== expectedHash) throw Error("CODE_ATTACHMENT_INTEGRITY");
  const dir = join(root, "attachments", sessionId, runId);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const target = join(dir, id + ".bin");
  const tmp = join(dir, randomUUID() + ".tmp");
  try {
    await writeFile(tmp, bytes, { flag: "wx", mode: 0o600, flush: true });
    try { await link(tmp, target); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      if (hash(await readFile(target)) !== expectedHash) throw Error("CODE_ATTACHMENT_CONFLICT");
    }
  } finally {
    await unlink(tmp).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
  return { id, size: bytes.length, sha256: expectedHash, path: target };
}

 // Resolve only the exact staged object for this execution, never a caller path.
export async function inspectCodeAttachment(root:string, sessionId:string, runId:string, id:string) {
  if (!sessionPattern.test(sessionId) || !uuid.test(runId) || !uuid.test(id)) throw Error("CODE_ATTACHMENT_INVALID_SCOPE");
  const base = await realpath(root);
  const target = join(base,"attachments",sessionId,runId,id+".bin");
  const info = await lstat(target);
  if (!info.isFile() || info.isSymbolicLink() || info.size < 1 || info.size > maxBytes) throw Error("CODE_ATTACHMENT_INVALID_FILE");
  const resolved = await realpath(target);
  const rel = relative(base,resolved);
  if (resolved !== target || !rel || rel === ".." || rel.startsWith("../") || isAbsolute(rel)) throw Error("CODE_ATTACHMENT_PATH_ESCAPE");
  const bytes = await readFile(resolved);
  if (bytes.length !== info.size) throw Error("CODE_ATTACHMENT_SIZE_MISMATCH");
  return {id,size:bytes.length,sha256:hash(bytes),path:resolved};
}

/** Verify every member before exposing any path to an engine. */
export async function inspectCodeAttachments(root:string, sessionId:string, runId:string, refs:readonly {id:string;sha256:string}[]) {
  if(refs.length<1||refs.length>5||new Set(refs.map(ref=>ref.id)).size!==refs.length)throw Error("CODE_ATTACHMENT_INVALID_COLLECTION");
  const files: Awaited<ReturnType<typeof inspectCodeAttachment>>[]=[];
  for(const ref of refs){
    const file=await inspectCodeAttachment(root,sessionId,runId,ref.id);
    if(file.sha256!==ref.sha256)throw Error("CODE_ATTACHMENT_INTEGRITY");
    files.push(file);
  }
  return files;
}
