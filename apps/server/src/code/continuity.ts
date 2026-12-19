// Persistent founder session binding and transcript. No implicit reuse of another
// checkout or engine's conversation. Native engine resume is separately gated.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
const identity = z.strictObject({
  sessionId: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
  checkout: z.string().min(1), engine: z.enum(["pi", "opencode", "openhands", "codex"]),
});
export async function bindCodeSession(root: string, raw: unknown) {
  const value = identity.parse(raw);
  const dir = join(root, "sessions", value.sessionId);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const path = join(dir, "identity.json");
  try { await writeFile(path, JSON.stringify(value), { flag: "wx", mode: 0o600, flush: true }); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    const previous = identity.parse(JSON.parse(await readFile(path, "utf8")));
    if (previous.checkout !== value.checkout || previous.engine !== value.engine || previous.sessionId !== value.sessionId)
      throw Error("CODE_SESSION_BINDING_MISMATCH");
  }
  return value;
}
