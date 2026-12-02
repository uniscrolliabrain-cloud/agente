// Founder-only private Computer bridge. Bind to loopback; reach it over SSH tunnel.
// Separate process from the enterprise API. No arbitrary engine arguments over HTTP.
import { createHash, timingSafeEqual } from "node:crypto";
import { realpath, stat, access, readFile } from "node:fs/promises";
import { resolve, relative, isAbsolute, join } from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { CodeJournal } from "./cognition/journal.ts";
import { CodeCognitiveSession } from "./cognition/session.ts";
import { replayCodeOutput } from "./output.ts";
import { terminalExists, openTerminal, terminalSnapshot, terminalInput, closeTerminal } from "./terminal.ts";
import { codeBridgeHost, codeBridgePort, codeReposRoot, codeStateRoot } from "./state.ts";
import { inspectLease } from "./lease.ts";
import { readSessionNative } from "./native-session.ts";
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const request = z.strictObject({
  sessionId: id, checkout: id, engine: z.enum(["pi", "opencode"]),
  prompt: z.string().min(1).max(32000),
  model: z.string().max(200).optional(),
});
const digest = (s: string) => createHash("sha256").update(s).digest();
export function createCodeBridge(token: string, models: { pi: string; opencode: string }, allowedModels: string[] = []) {
  const normalize = (model: string) => model.replace(/^openrouter\//, "");
  const defaults = { pi: normalize(models.pi), opencode: normalize(models.opencode) };
  const allowed = [...new Set([defaults.pi, defaults.opencode, ...allowedModels.map(normalize)])];
  if (token.length < 32 || allowed.some(m => !/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._:/-]+$/.test(m))) throw Error("CODE_BRIDGE_CONFIG_REQUIRED");
  const app = new Hono();
  const state = codeStateRoot();
  const journal = new CodeJournal(state);
  let active: { sessionId: string; child: ChildProcess } | undefined;
  let launching = false;
  let terminalBusy = false;
  let lastExit: { sessionId: string; code: number | null; signal: string | null } | undefined;
  const session = (sessionId: string) => new CodeCognitiveSession(journal, { tenantId: "code", owner: "founder", sessionId });
  // Static shell contains no credentials or private data; all API calls require auth.
  app.get("/", async c => {
    c.header("Cache-Control", "no-store");
    c.header("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'self' https://agntiapro.com https://www.agntiapro.com http://localhost:* http://127.0.0.1:*; base-uri 'none'");
    return c.html(await readFile(new URL("./chat.html", import.meta.url), "utf8"));
  });
  app.use("*", async (c, next) => {
    const auth = c.req.header("authorization") ?? "";
    if (!timingSafeEqual(digest(auth), digest("Bearer " + token))) return c.json({ error: "unauthorized" }, 401);
    c.header("Cache-Control", "no-store");
    await next();
  });
  app.use("*", bodyLimit({ maxSize: 160000, onError: c => c.json({ error: "body_too_large" }, 413) }));
  app.get("/health", async c => c.json({ ok: true, activeSession: active?.sessionId ?? null, lastExit: lastExit ?? null, lease: await inspectLease(state) }));
  app.get("/models", c => c.json({ provider: "openrouter", configured: Boolean(process.env.OPENROUTER_API_KEY), defaults, models: allowed }));
  // Continuity evidence without exposing anything but engine session identifiers.
  app.get("/sessions/:id/native", async c => c.json({ native: await readSessionNative(state, id.parse(c.req.param("id"))) ?? null }));
  app.post("/runs", async c => {
    const input = request.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "invalid_request" }, 400);
    if (active || launching || terminalBusy) return c.json({ error: "busy" }, 409);
    launching = true;
    try {
      const x = input.data;
      if (await terminalExists()) return c.json({ error: "terminal_open" }, 409);
      if (!process.env.OPENROUTER_API_KEY) return c.json({ error: "openrouter_key_missing" }, 503);
      const model = x.model ?? defaults[x.engine];
      if (!allowed.includes(model)) return c.json({ error: "model_not_allowed" }, 400);
      try { await access(join(state, "writer.lock")); return c.json({ error: "writer_lease_held", lease: await inspectLease(state) }, 409); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      const root = await realpath(codeReposRoot());
      const cwd = await realpath(resolve(root, x.checkout));
      const rel = relative(root, cwd);
      if (!rel || rel === ".." || rel.startsWith("../") || isAbsolute(rel) || !(await stat(cwd)).isDirectory()) {
        return c.json({ error: "invalid_checkout" }, 400);
      }
      // Fixed CLI dialects; verify against the deployed engine versions before enabling.
      const args = x.engine === "pi"
        ? ["--mode", "json", "-p", "--provider", "openrouter", "--model", model]
        : ["run", "--format", "json", "--model", "openrouter/" + model];
      lastExit = undefined;
      const child = spawn(process.execPath, ["--import", "tsx", fileURLToPath(new URL("./cli.ts", import.meta.url)),
        x.engine, x.sessionId, cwd, "--", ...args, "--code-context", x.prompt], {
        stdio: "ignore", shell: false,
        env: Object.fromEntries(Object.entries(process.env).filter(([key]) => key !== "CODE_BRIDGE_TOKEN")),
      });
      active = { sessionId: x.sessionId, child };
      const clear = () => { if (active?.child === child) active = undefined; };
      child.once("error", () => { lastExit = { sessionId: x.sessionId, code: null, signal: null }; clear(); });
      child.once("close", (code, signal) => { lastExit = { sessionId: x.sessionId, code, signal }; clear(); });
      return c.json({ accepted: true, sessionId: x.sessionId }, 202);
    } finally { launching = false; }
  });
  app.get("/terminal", async c => c.json(await terminalSnapshot()));
  app.post("/terminal/open", async c => {
    const body = z.strictObject({ checkout: id }).parse(await c.req.json());
    if (active || launching || terminalBusy) return c.json({ error: "busy" }, 409);
    terminalBusy = true;
    try {
      try { await access(join(state, "writer.lock")); return c.json({ error: "writer_lease_held", lease: await inspectLease(state) }, 409); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      await openTerminal(body.checkout);
      return c.json(await terminalSnapshot());
    } finally { terminalBusy = false; }
  });
  app.post("/terminal/input", async c => {
    const body = z.strictObject({ text: z.string().max(4096), key: z.enum(["Enter", "C-c", "Tab", "Up", "Down", "Escape", "BSpace"]) }).parse(await c.req.json());
    if (active || launching || terminalBusy) return c.json({ error: "busy" }, 409);
    terminalBusy = true;
    try { await terminalInput(body.text, body.key); return c.json({ accepted: true }); }
    finally { terminalBusy = false; }
  });
  app.post("/terminal/close", async c => {
    if (active || launching || terminalBusy) return c.json({ error: "busy" }, 409);
    terminalBusy = true;
    try { await closeTerminal(); return c.json({ closed: true }); }
    finally { terminalBusy = false; }
  });
  app.post("/sessions/:id/cancel", c => {
    if (!active || active.sessionId !== c.req.param("id")) return c.json({ error: "not_active" }, 404);
    return c.json({ requested: active.child.kill("SIGTERM") });
  });
  app.get("/sessions/:id/events", async c => c.json(await journal.eventsFor(id.parse(c.req.param("id")))));
  app.get("/sessions/:id/notices", async c => c.json(await session(id.parse(c.req.param("id"))).pendingNotices()));
  app.post("/sessions/:id/ack", async c => {
    const body = z.strictObject({ noticeId: z.string().min(1).max(500) }).parse(await c.req.json());
    await session(id.parse(c.req.param("id"))).acknowledge(body.noticeId);
    return c.json({ acknowledged: true });
  });
  app.get("/sessions/:id/output/:run", async c => c.json(await replayCodeOutput(join(state, "output"),
    id.parse(c.req.param("id")), c.req.param("run"), Number(c.req.query("after") ?? "0"))));
  app.onError((_error, c) => c.json({ error: "code_bridge_request_failed" }, 400));
  return app;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.getuid?.() === 0) throw Error("CODE_REQUIRES_UNPRIVILEGED_USER");
  const app = createCodeBridge(process.env.CODE_BRIDGE_TOKEN ?? "", {
    pi: process.env.CODE_PI_MODEL ?? "", opencode: process.env.CODE_OPENCODE_MODEL ?? "",
  }, (process.env.CODE_OPENROUTER_MODELS ?? "").split(",").map(s => s.trim()).filter(Boolean));
  serve({ fetch: app.fetch, hostname: codeBridgeHost(), port: codeBridgePort() });
}
