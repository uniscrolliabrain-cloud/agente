// Native engine continuity: remember the engine's own conversation id for a CODE
// session, engine and checkout, and resume exactly that conversation. Never the
// engine's global "most recent" session, which belongs to whatever ran last on
// the machine (including another checkout or another founder session).
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";

// Legacy engine names stay readable so older session records are not lost.
export type NativeEngine = "codex";
const nativeId = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{7,120}$/);
const binding = z.strictObject({
  sessionId: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
  engine: z.enum(["pi", "opencode", "openhands", "codex"]),
  checkout: z.string().min(1).max(400),
  nativeId,
  updatedAt: z.iso.datetime({ offset: true }),
});
export type NativeBinding = z.infer<typeof binding>;
export interface NativeIdentity { sessionId: string; engine: NativeEngine; checkout: string }

const pathOf = (root: string, sessionId: string) => join(root, "sessions", sessionId, "native.json");

// A missing, unreadable or foreign binding is not an error: it means "start a new
// conversation", and the next completed run rewrites the file for this identity.
export async function readNativeBinding(root: string, identity: NativeIdentity): Promise<NativeBinding | undefined> {
  try {
    const value = binding.parse(JSON.parse(await readFile(pathOf(root, identity.sessionId), "utf8")));
    if (value.sessionId !== identity.sessionId || value.engine !== identity.engine || value.checkout !== identity.checkout) return undefined;
    return value;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return undefined;
    return undefined;
  }
}

export async function readSessionNative(root: string, sessionId: string): Promise<NativeBinding | undefined> {
  try { return binding.parse(JSON.parse(await readFile(pathOf(root, sessionId), "utf8"))); }
  catch { return undefined; }
}

export async function writeNativeBinding(root: string, value: Omit<NativeBinding, "updatedAt"> & { updatedAt?: string }) {
  const row = binding.parse({ ...value, updatedAt: value.updatedAt ?? new Date().toISOString() });
  const directory = join(root, "sessions", row.sessionId);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const tmp = join(directory, `.native-${process.pid}-${Date.now()}.tmp`);
  await writeFile(tmp, JSON.stringify(row), { mode: 0o600, flush: true });
  await rename(tmp, pathOf(root, row.sessionId));
  return row;
}
