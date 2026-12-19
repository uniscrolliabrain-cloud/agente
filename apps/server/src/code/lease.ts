// Read-only view of the machine-wide writer lease. The lease is never stolen
// automatically: a dead owner is reported so the founder decides, because a
// long engine run may be alive under a different pid namespace.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export interface LeaseState {
  present: boolean;
  pid: number | null;
  sessionId: string | null;
  engine: string | null;
  checkout: string | null;
  alive: boolean;
}

const free: LeaseState = { present: false, pid: null, sessionId: null, engine: null, checkout: null, alive: false };

// Codex sessions use a per-checkout writer lock so unrelated checkouts can run
// concurrently while two writers can never share the same checkout.
export function checkoutLeasePath(root: string, cwd: string) {
  const scope = createHash("sha256").update(cwd).digest("hex").slice(0, 24);
  return join(root, `writer-${scope}.lock`);
}

export async function inspectLease(root: string): Promise<LeaseState> {
  let raw: unknown;
  try { raw = JSON.parse(await readFile(join(root, "writer.lock"), "utf8")); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return free;
    // A truncated lease from a killed writer still means the file exists.
    return { ...free, present: true };
  }
  const row = (raw ?? {}) as Record<string, unknown>;
  const pid = typeof row.pid === "number" && Number.isSafeInteger(row.pid) && row.pid > 0 ? row.pid : null;
  let alive = false;
  if (pid !== null) {
    try { process.kill(pid, 0); alive = true; }
    catch (error) { alive = (error as NodeJS.ErrnoException).code === "EPERM"; }
  }
  return {
    present: true, pid, alive,
    sessionId: typeof row.sessionId === "string" ? row.sessionId : null,
    engine: typeof row.engine === "string" ? row.engine : null,
    checkout: typeof row.checkout === "string" ? row.checkout : null,
  };
}
