// Official Codex App Server protocol adapter for the installed Codex CLI.
// Stdio JSON-RPC only; the outer bridge sandbox remains the execution boundary
// and every turn explicitly uses Codex's externalSandbox policy.
import { createInterface } from "node:readline";
import type { CodeRunProtocol } from "./runner.ts";

const THREAD_ID = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|thr_[A-Za-z0-9]{8,})$/;
type UnknownRecord = Record<string, unknown>;
type PendingCall = { resolve: (value: unknown) => void; reject: (error: Error) => void };

function record(value: unknown): UnknownRecord | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? value as UnknownRecord : undefined;
}
function errorText(value: unknown) {
  const message = record(value)?.message;
  return typeof message === "string" && message.trim() ? message.replace(/\s+/g, " ").slice(0, 400) : undefined;
}

export class CodexAppServerProtocol {
  private io?: CodeRunProtocol;
  private nextId = 0;
  private pending = new Map<number, PendingCall>();
  private threadId?: string;
  private turnId?: string;
  private turnDone = false;
  private turnStatus?: string;
  private turnError?: string;
  private waiters: Array<() => void> = [];
  private abortRequested = false;
  private lastProgressAt = 0;
  private deltaItems = new Set<string>();
  private spokenItem?: string;
  private usageBase?: { input: number; output: number };
  private budgetExceeded = false;
  private budgetTimer?: ReturnType<typeof setTimeout>;

  constructor(private readonly options: {
    model: string;
    cwd: string;
    prompt: string;
    resumeThreadId?: string;
    onThreadId: (id: string) => void;
    maxInputTokens?: number;
    /** Fotos adjuntas, tal como las ve Codex dentro de su caja. */
    images?: readonly string[];
  }) {}

  async run(io: CodeRunProtocol) {
    this.io = io;
    io.child.stderr.on("data", (chunk: Buffer) => { void io.writeOutput("stderr", chunk); });
    const lines = createInterface({ input: io.child.stdout, crlfDelay: Infinity });
    const readDone = (async () => {
      for await (const line of lines) if (line.trim()) await this.handleLine(line);
    })();
    readDone.catch(() => {});
    try {
      await this.request("initialize", {
        clientInfo: { name: "agntia-code", title: "Agntia Code", version: "0.1.0" },
      });
      this.send({ jsonrpc: "2.0", method: "initialized", params: {} });
      const threadId = await this.openThread();
      this.threadId = threadId;
      const started = await this.request("turn/start", this.turnStartParams());
      const turnId = record(record(started)?.turn)?.id;
      if (typeof turnId !== "string" || !turnId) throw Error("CODEX_TURN_ID_MISSING");
      this.turnId = turnId;
      // Persist only after the turn was accepted so a rollout exists for resume.
      this.options.onThreadId(threadId);
      await this.waitForTurn();
      try { io.child.stdin.end(); } catch {}
      await readDone.catch(() => {});
    } catch (error) {
      if (this.budgetExceeded) throw Error("CODEX_INPUT_TOKEN_BUDGET");
      if (this.abortRequested) {
        try { io.child.stdin.end(); } catch {}
        return;
      }
      throw error;
    } finally {
      if (this.budgetTimer) clearTimeout(this.budgetTimer);
    }
  }

  // Called by the runner on SIGTERM/SIGINT cancellation. Ask Codex to interrupt
  // the active turn and let the normal turn/completed(interrupted) path finish.
  interrupt() {
    if (this.abortRequested) return;
    this.abortRequested = true;
    const io = this.io;
    if (!io) return;
    if (this.threadId && this.turnId && !this.turnDone) {
      void this.request("turn/interrupt", { threadId: this.threadId, turnId: this.turnId }).catch(error => {
        void io.writeOutput("stderr", "Codex turn/interrupt failed: " +
          (error instanceof Error ? error.message : "request failed") + "\n");
        try { io.child.stdin.end(); } catch {}
      });
    } else {
      try { io.child.stdin.end(); } catch {}
    }
  }

  private async openThread() {
    const base = {
      model: this.options.model,
      modelProvider: "openrouter",
      cwd: this.options.cwd,
      approvalPolicy: "never",
    };
    const result = this.options.resumeThreadId
      ? await this.request("thread/resume", { threadId: this.options.resumeThreadId, ...base })
      : await this.request("thread/start", base);
    const id = record(record(result)?.thread)?.id;
    if (typeof id !== "string" || !THREAD_ID.test(id)) throw Error("CODEX_THREAD_ID_INVALID");
    if (this.options.resumeThreadId && id !== this.options.resumeThreadId) throw Error("CODE_NATIVE_SESSION_CHANGED");
    return id;
  }

  private turnStartParams() {
    return {
      threadId: this.threadId,
      input: [{ type: "text", text: this.options.prompt }, ...(this.options.images ?? []).map((path) => ({ type: "localImage", path }))],
      model: this.options.model,
      cwd: this.options.cwd,
      approvalPolicy: "never",
      sandboxPolicy: { type: "externalSandbox", networkAccess: "enabled" },
    };
  }

  private request(method: string, params: unknown): Promise<unknown> {
    if (!this.io) return Promise.reject(Error("CODEX_NOT_STARTED"));
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.send({ jsonrpc: "2.0", id, method, params });
    });
  }

  private send(payload: unknown) {
    const stdin = this.io?.child.stdin;
    if (!stdin || stdin.destroyed) return;
    try { stdin.write(JSON.stringify(payload) + "\n"); } catch {}
  }

  private async handleLine(line: string) {
    let raw: unknown;
    try { raw = JSON.parse(line); } catch { return; }
    const message = record(raw);
    if (!message) return;
    const method = typeof message.method === "string" ? message.method : undefined;
    if (method) {
      if (message.id !== undefined && message.id !== null) await this.handleServerRequest(message.id, method);
      else await this.handleNotification(method, message.params);
      return;
    }
    if (message.id === undefined || message.id === null) return;
    const id = typeof message.id === "number" ? message.id : Number(message.id);
    if (!Number.isFinite(id)) return;
    const waiter = this.pending.get(id);
    if (!waiter) return;
    this.pending.delete(id);
    if (message.error) waiter.reject(Error("CODEX_RPC_ERROR: " + (errorText(message.error) ?? "request failed")));
    else waiter.resolve(message.result);
  }

  // externalSandbox + approvalPolicy never must not ask the client for approvals.
  // If Codex ever sends a server request, deny it and fail the turn (fail closed).
  private async handleServerRequest(id: unknown, method: string) {
    const reason = "unsupported Codex server request: " + method;
    await this.io?.writeOutput("stderr", reason + "\n");
    this.send({ jsonrpc: "2.0", id, error: { code: -32601, message: reason } });
    this.turnError = reason;
    this.completeTurn("failed", reason);
  }

  private async handleNotification(method: string, rawParams: unknown) {
    const params = record(rawParams) ?? {};
    if (typeof params.threadId === "string" && this.threadId && params.threadId !== this.threadId) return;
    if (typeof params.turnId === "string" && this.turnId && params.turnId !== this.turnId) return;
    switch (method) {
      case "thread/tokenUsage/updated": {
        // Ignore the resume-time replay of a previous turn. The first current
        // update's total minus last establishes the pre-turn baseline.
        if (!this.turnId || params.turnId !== this.turnId) return;
        const usage = record(params.tokenUsage);
        const total = record(usage?.total), last = record(usage?.last);
        const valid = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
        const input = total?.inputTokens, output = total?.outputTokens;
        const lastInput = last?.inputTokens, lastOutput = last?.outputTokens;
        if (!valid(input) || !valid(output) || !valid(lastInput) || !valid(lastOutput) || lastInput > input || lastOutput > output) return;
        this.usageBase ??= { input: input - lastInput, output: output - lastOutput };
        const inputTokens = Math.max(0, input - this.usageBase.input);
        const outputTokens = Math.max(0, output - this.usageBase.output);
        const maxInputTokens = this.options.maxInputTokens ?? 500_000;
        await this.writeEvent({ type: "codex_token_usage", inputTokens, outputTokens, maxInputTokens });
        if (!this.budgetExceeded && inputTokens >= maxInputTokens && !this.turnDone) {
          this.budgetExceeded = true;
          await this.writeEvent({ type: "codex_budget_exceeded", inputTokens, maxInputTokens });
          this.interrupt();
          // Protocol interruption is cooperative; the runner terminates the
          // process group if Codex does not acknowledge the stop.
          this.budgetTimer = setTimeout(() => this.completeTurn("failed", "CODEX_INPUT_TOKEN_BUDGET"), 3000);
          this.budgetTimer.unref();
        }
        return;
      }
      case "item/agentMessage/delta": {
        if (typeof params.delta !== "string" || !params.delta) return;
        if (typeof params.itemId === "string") this.deltaItems.add(params.itemId);
        await this.separate(params.itemId);
        await this.writeEvent({ type: "text", text: params.delta });
        return;
      }
      // JUEGO_CAJA_V1 - en El Mundo se ve en directo lo que va ejecutando, solo la primera línea.
      case "item/started": {
        const item = record(params.item);
        if (process.env.CODE_JUEGO === "1" && item?.type === "commandExecution" && typeof item.command === "string") await this.writeEvent({ type: "juego_hace", texto: item.command.replace(/^\/bin\/(?:ba)?sh -l?c ["']?/, "").split("\n")[0]!.slice(0, 160) });
        await this.progress(method);
        return;
      }
      case "item/completed": {
        const item = record(params.item);
        if (item?.type === "agentMessage" && typeof item.text === "string") {
          const id = typeof item.id === "string" ? item.id : "";
          if (!id || !this.deltaItems.has(id)) { await this.separate(id); await this.writeEvent({ type: "text", text: item.text }); }
          if (id) this.deltaItems.delete(id);
          return;
        }
        await this.progress(method);
        return;
      }
      case "turn/started": {
        const started = record(params.turn)?.id;
        if (typeof started === "string" && started && !this.turnId) this.turnId = started;
        await this.progress(method);
        return;
      }
      case "turn/completed": {
        const turn = record(params.turn);
        const status = typeof turn?.status === "string" ? turn.status : "failed";
        const error = errorText(turn?.error);
        if (error) this.turnError = error;
        this.completeTurn(status, error);
        return;
      }
      case "error": {
        const message = errorText(params.error);
        if (message && params.willRetry !== true) this.turnError = message;
        await this.progress(method);
        return;
      }
      default:
        if (method.startsWith("item/") || method.startsWith("turn/") || method.startsWith("thread/tokenUsage") || method === "warning" || method === "configWarning") {
          await this.progress(method);
        }
    }
  }

  private completeTurn(status: string, error?: string) {
    if (this.turnDone) return;
    this.turnDone = true;
    this.turnStatus = status;
    this.turnError = error ?? this.turnError;
    for (const wake of this.waiters.splice(0)) wake();
  }

  private async waitForTurn() {
    if (!this.turnDone) await new Promise<void>(resolve => this.waiters.push(resolve));
    if (this.budgetExceeded) throw Error("CODEX_INPUT_TOKEN_BUDGET");
    if (this.turnStatus === "completed") return;
    if (this.turnStatus === "interrupted") {
      if (this.abortRequested) return;
      throw Error("CODEX_TURN_INTERRUPTED");
    }
    throw Error("CODEX_TURN_FAILED" + (this.turnError ? ": " + this.turnError : ""));
  }

  /** Lo que dice antes y despues de usar una herramienta son parrafos distintos. */
  private async separate(itemId: unknown) {
    if (typeof itemId !== "string" || !itemId || itemId === this.spokenItem) return;
    if (this.spokenItem !== undefined) await this.writeEvent({ type: "text", text: "\n\n" });
    this.spokenItem = itemId;
  }

  private async progress(method: string) {
    const now = Date.now();
    if (now - this.lastProgressAt < 1000) return;
    this.lastProgressAt = now;
    await this.writeEvent({ type: "codex_progress", method });
  }

  private async writeEvent(event: UnknownRecord) {
    if (!this.io) return;
    await this.io.writeOutput("stdout", JSON.stringify(event) + "\n");
  }
}
