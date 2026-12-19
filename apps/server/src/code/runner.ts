// Local Computer process adapter. Trusted founder-only callers; no HTTP exposure.
// Engine-specific arguments are supplied by the internal adapter, never a shell.
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, open } from "node:fs/promises";
import { join } from "node:path";
import type { FileHandle } from "node:fs/promises";
import { CodeCognitiveSession } from "./cognition/session.ts";

export type CodeEngine = "opencode" | "pi" | "openhands" | "codex";
export interface CodeRunProtocol {
  child: ChildProcessWithoutNullStreams;
  writeOutput: (stream: "stdout" | "stderr", chunk: Buffer | string) => Promise<void>;
}
export interface CodeCommand {
  sessionId: string;
  engine: CodeEngine;
  cwd: string;
  args: readonly string[];
  signal?: AbortSignal;
  env?: NodeJS.ProcessEnv;
  outputRoot?: string;
  runId?: string;
  onOutput?: (stream: "stdout" | "stderr", chunk: Buffer) => void;
  // Interactive protocol engines own their stdout parsing and normalize events
  // through writeOutput; the runner still owns output storage, journal and disk limits.
  protocol?: (io: CodeRunProtocol) => Promise<void>;
  onAbort?: (io: CodeRunProtocol) => Promise<void> | void;
}

export class CodeRunner {
  private active = false;
  constructor(
    private readonly session: CodeCognitiveSession,
    private readonly binaries: Partial<Record<CodeEngine, string>> = { opencode: "opencode", pi: "pi", openhands: "openhands", codex: "codex" },
  ) {}

  async run(command: CodeCommand) {
    if (this.active) throw Error("CODE_RUNNER_BUSY");
    this.active = true;
    const runId = command.runId ?? randomUUID();
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(runId)) { this.active=false; throw Error("INVALID_RUN_ID"); }
    const emit = async (suffix: string, kind: "progress" | "failed" | "macroturn_completed", message: string) => {
      const timestamp = new Date().toISOString();
      await this.session.ingest({ sessionId: command.sessionId, eventId: runId + ":" + suffix,
        engine: command.engine, kind, message, timestamp }, timestamp);
    };
    let log: FileHandle | undefined;
    try {
      if (command.outputRoot) {
        await mkdir(command.outputRoot, { recursive: true, mode: 0o700 });
        log = await open(join(command.outputRoot, runId + ".jsonl"), "wx", 0o600);
      }
      await emit("start", "progress", "Coding process requested");
      if (command.signal?.aborted) {
        await emit("exit", "failed", "Coding process cancelled before launch");
        return { runId, code: null, signal: null, cancelled: true };
      }
      const result = await new Promise<{ code: number | null; signal: NodeJS.Signals | null; cancelled: boolean }>((resolve, reject) => {
        const binary=this.binaries[command.engine];
        if(!binary){reject(Error("CODE_ENGINE_UNCONFIGURED"));return;}
        const sandbox=process.env.CODE_SANDBOX_LAUNCHER;
        if(process.env.CODE_SANDBOX_REQUIRED==="1"&&!sandbox){reject(Error("CODE_SANDBOX_REQUIRED"));return;}
        const child = spawn(sandbox?"bash":binary, sandbox?[sandbox,binary,...command.args]:[...command.args], {
          cwd: command.cwd, env:command.env, shell: false,
          stdio: command.protocol ? ["pipe", "pipe", "pipe"] : ["ignore", "pipe", "pipe"], detached: true,
        }) as ChildProcessWithoutNullStreams;
        let cancelled = false;
        const timers: ReturnType<typeof setTimeout>[] = [];
        let outputError: unknown;
        let pending = Promise.resolve();
        let sequence = 0;
        let storedBytes = 0;
        const maxStoredBytes = 64 * 1024 * 1024;
        const kill = (signal: NodeJS.Signals) => {
          if (!child.pid) return;
          try { process.kill(-child.pid, signal); }
          catch (error) { if ((error as NodeJS.ErrnoException).code !== "ESRCH") outputError ??= error; }
        };
        let abort = () => {};
        const queueOutput = (stream: "stdout" | "stderr", chunk: Buffer | string): Promise<void> => {
          const buffer = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
          try { command.onOutput?.(stream, buffer); } catch (error) { outputError ??= error; abort(); }
          if (!log || outputError || !buffer.length) return Promise.resolve();
          const line = JSON.stringify({ seq: ++sequence, stream, data: buffer.toString("base64") }) + "\n";
          storedBytes += Buffer.byteLength(line);
          if (storedBytes > maxStoredBytes) { outputError ??= Error("CODE_OUTPUT_LIMIT"); abort(); return Promise.resolve(); }
          const write = pending.then(async () => { await log!.writeFile(line); });
          pending = write.catch(error => { outputError ??= error; abort(); });
          return write.catch(() => undefined);
        };
        const io: CodeRunProtocol = { child: child as ChildProcessWithoutNullStreams, writeOutput: queueOutput };
        abort = () => {
          if (cancelled) return;
          cancelled = true;
          if (command.protocol && command.onAbort) {
            // Give protocol engines a bounded chance to interrupt gracefully
            // (Codex turn/interrupt) before the process-group fallback.
            try { void Promise.resolve(command.onAbort(io)).catch(() => {}); } catch {}
            const soft = setTimeout(() => kill("SIGTERM"), 3000); soft.unref(); timers.push(soft);
            const hard = setTimeout(() => kill("SIGKILL"), 8000); hard.unref(); timers.push(hard);
          } else {
            kill("SIGTERM");
            const timer = setTimeout(() => kill("SIGKILL"), 5000);
            timer.unref(); timers.push(timer);
          }
        };
        if (command.protocol) {
          child.stdin.on("error", () => {});
          void Promise.resolve().then(() => command.protocol!(io)).catch(async error => {
            const message = error instanceof Error ? error.message : "CODE_PROTOCOL_FAILED";
            await queueOutput("stderr", message + "\n");
            outputError ??= error instanceof Error ? error : Error(message);
            kill("SIGTERM");
            if (!cancelled) {
              const timer = setTimeout(() => kill("SIGKILL"), 5000);
              timer.unref(); timers.push(timer);
            }
          });
        } else {
          const output = (stream: "stdout" | "stderr", chunk: Buffer) => {
            child.stdout.pause(); child.stderr.pause();
            const written = queueOutput(stream, chunk);
            void written.finally(() => { child.stdout.resume(); child.stderr.resume(); });
          };
          child.stdout.on("data", chunk => output("stdout", chunk));
          child.stderr.on("data", chunk => output("stderr", chunk));
        }
        command.signal?.addEventListener("abort", abort, { once: true });
        if (command.signal?.aborted) abort();
        const cleanup = () => {
          command.signal?.removeEventListener("abort", abort);
          for (const timer of timers) clearTimeout(timer);
          timers.length = 0;
        };
        child.once("error", error => { cleanup(); reject(error); });
        child.once("close", (code, signal) => {
          cleanup();
          void pending.then(() => {
            if (outputError) reject(outputError);
            else resolve({ code, signal, cancelled });
          });
        });
      }).catch(async error => {
        await emit("exit", "failed", "Coding process failed to launch or stream");
        throw error;
      });
      const success = result.code === 0 && !result.cancelled;
      await emit("exit", success ? "macroturn_completed" : "failed",
        success ? "Coding process exited successfully; acceptance not yet verified" :
        result.cancelled ? "Coding process cancelled" : "Coding process exited unsuccessfully");
      return { runId, ...result };
    } finally {
      try { if (log) { try { await log.sync(); } finally { await log.close(); } } }
      finally { this.active = false; }
    }
  }
}
