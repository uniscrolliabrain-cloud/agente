import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile, link, unlink, readFile } from "node:fs/promises";
import { join } from "node:path";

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
