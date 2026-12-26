// Native engine continuity: remember the engine's own conversation id for a CODE
// session, engine and checkout, and resume exactly that conversation. Never the
// engine's global "most recent" session, which belongs to whatever ran last on
// the machine (including another checkout or another founder session).
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";

export type NativeEngine = "pi" | "opencode" | "openhands";
const nativeId = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{7,120}$/);
const binding = z.strictObject({
  sessionId: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
  engine: z.enum(["pi", "opencode", "openhands"]),
  checkout: z.string().min(1).max(400),
  nativeId,
  updatedAt: z.iso.datetime({ offset: true }),
});
export type NativeBinding = z.infer<typeof binding>;
export interface NativeIdentity { sessionId: string; engine: NativeEngine; checkout: string }

// Ids emitted by the installed CLIs: opencode 2.4.x uses `ses_…`; pi 1.7.x uses
// UUIDs. Anything else is ignored rather than trusted or persisted.
const accepted: Record<NativeEngine, RegExp> = {
  opencode: /^ses_[A-Za-z0-9]{8,}$/,
  openhands: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
  pi: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
};

// Engine output is a JSONL stream on stdout; a chunk may split a line in half.
export class NativeSessionScanner {
  private buffer = "";
  private discarding = false;
  private openhandsSummary?: string;
  private openhandsId?: string;
  finish(success: boolean) {
    // AG4_NATIVE_SCANNER_EOF_V1: the CLI may exit without a final newline.
    const final = this.buffer.trim();
    this.buffer = "";
    if (!this.discarding && final) this.inspect(final);
    this.discarding = false;
    if (success && this.engine === "openhands" && this.openhandsId) {
      const id = this.openhandsId;
      this.openhandsId = undefined;
      this.seen(id);
    }
  }
  constructor(private readonly engine: NativeEngine, private readonly seen: (id: string) => void) {}

  push(chunk: Buffer | string) {
    if (typeof chunk === "string") this.buffer += chunk;
    else if (chunk.length) this.buffer += chunk.toString("utf8");
    let end: number;
    while ((end = this.buffer.indexOf("\n")) !== -1) {
      const line = this.buffer.slice(0, end).trim();
      this.buffer = this.buffer.slice(end + 1);
      if (!this.discarding && line && end <= 1_000_000) this.inspect(line);
      this.discarding = false;
    }
    // Drop the ENTIRE oversized record, not only its current prefix.
    if (this.buffer.length > 1_000_000) {
      this.discarding = true;
      this.buffer = "";
    }
  }

  private inspect(line: string) {
    if (this.engine === "openhands") {
      // Only accept the paired CLI summary lines, never a MessageEvent id.
      const summary = /^Conversation ID: ([0-9a-f]{32})$/.exec(line);
      if (summary) { this.openhandsSummary = summary[1]; return; }
      const hint = /^Hint: run openhands --resume ([0-9a-f-]{36}) to resume this$/.exec(line);
      if (hint && accepted.openhands.test(hint[1]!) && hint[1]!.replaceAll("-", "") === this.openhandsSummary) this.openhandsId = hint[1];
      return;
    }
    let row: unknown;
    try { row = JSON.parse(line); } catch { return; }
    if (!row || typeof row !== "object") return;
    const event = row as Record<string, unknown>;
    const part = event.part && typeof event.part === "object" ? event.part as Record<string, unknown> : undefined;
    const candidate = this.engine === "opencode"
      ? (typeof event.sessionID === "string" ? event.sessionID : typeof part?.sessionID === "string" ? part.sessionID : undefined)
      : (event.type === "session" && typeof event.id === "string" ? event.id : undefined);
    if (typeof candidate === "string" && accepted[this.engine].test(candidate)) this.seen(candidate);
  }
}

export function resumeArguments(engine: NativeEngine, id: string) {
  if (!accepted[engine].test(id)) throw Error("CODE_NATIVE_SESSION_ID_INVALID");
  return engine === "opencode" ? ["--session", id] : engine === "openhands" ? ["--resume", id] : ["--session-id", id];
}

// `opencode run <flags> <message>`; pi takes global flags before the message.
export function withResume(engine: NativeEngine, args: readonly string[], id: string) {
  const flags = resumeArguments(engine, id);
  if (engine === "opencode" && args[0] === "run") return ["run", ...flags, ...args.slice(1)];
  return [...flags, ...args];
}

const pathOf = (root: string, sessionId: string) => {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(sessionId)) throw Error("INVALID_SESSION");
  return join(root, "sessions", sessionId, "native.json");
};

// AG4_NATIVE_STRICT_V1: inspection stays tolerant, execution may only start
// fresh when the binding is absent. Never overwrite damaged continuity evidence.
export async function readNativeBinding(root: string, identity: NativeIdentity, strict = false): Promise<NativeBinding | undefined> {
  try {
    const value = binding.parse(JSON.parse(await readFile(pathOf(root, identity.sessionId), "utf8")));
    if (value.sessionId !== identity.sessionId || value.engine !== identity.engine || value.checkout !== identity.checkout || !accepted[value.engine].test(value.nativeId)) {
      if (strict) throw Error("CODE_NATIVE_SESSION_CHANGED");
      return undefined;
    }
    return value;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return undefined;
    if (strict) throw Error("CODE_NATIVE_SESSION_UNAVAILABLE");
    return undefined;
  }
}

export async function readSessionNative(root: string, sessionId: string): Promise<NativeBinding | undefined> {
  try {
    const row = binding.parse(JSON.parse(await readFile(pathOf(root, sessionId), "utf8")));
    return row.sessionId === sessionId && accepted[row.engine].test(row.nativeId) ? row : undefined;
  }
  catch { return undefined; }
}

export async function writeNativeBinding(root: string, value: Omit<NativeBinding, "updatedAt"> & { updatedAt?: string }) {
  const row = binding.parse({ ...value, updatedAt: value.updatedAt ?? new Date().toISOString() });
  if (!accepted[row.engine].test(row.nativeId)) throw Error("CODE_NATIVE_SESSION_ID_INVALID");
  // Called under the existing machine-wide writer lease; never rebind a valid native conversation.
  const prior = await readNativeBinding(root, row, true);
  if (prior && (prior.engine !== row.engine || prior.checkout !== row.checkout || prior.nativeId !== row.nativeId)) throw Error("CODE_NATIVE_SESSION_CHANGED");
  const directory = join(root, "sessions", row.sessionId);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const tmp = join(directory, `.native-${randomUUID()}.tmp`);
  await writeFile(tmp, JSON.stringify(row), { mode: 0o600, flush: true });
  await rename(tmp, pathOf(root, row.sessionId));
  return row;
}
