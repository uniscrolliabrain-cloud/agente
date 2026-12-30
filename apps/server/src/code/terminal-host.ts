// CODE_TERMINALS_V1 - el proceso que tiene los terminales. Escucha solo en un socket del contenedor:
// el puente entra por ahi, y los hooks de Claude avisan por ahi.
import { chmod, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createAdaptorServer } from "@hono/node-server";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { MAX_TERMINALS, TERMINAL_AGENTS, TERMINAL_KEYS, TerminalError, TerminalManager } from "./terminals.ts";

/** Diez megas de foto, escritos en base64. */
export const PHOTO_JSON = 14 * 1024 * 1024;
const size = { cols: z.number().int().min(20).max(400), rows: z.number().int().min(4).max(200) };
const hookEvent = z.looseObject({ hook_event_name: z.string(), notification_type: z.string().optional(), message: z.string().optional(), last_assistant_message: z.string().nullish(), transcript_path: z.string().nullish(), tool_name: z.string().optional() });

export function createTerminalHost(terminals: TerminalManager) {
  const app = new Hono();
  const large = (c: { json(value: unknown, status: 413): Response }) => c.json({ error: "body_too_large" }, 413);
  app.post("/terminals/:id/photo", bodyLimit({ maxSize: PHOTO_JSON, onError: large }), async (c) => {
    const { name, data } = z.strictObject({ name: z.string().max(255), data: z.base64() }).parse(await c.req.json());
    return c.json(await terminals.photo(c.req.param("id"), name, Buffer.from(data, "base64")), 201);
  });
  app.use("*", bodyLimit({ maxSize: 1024 * 1024, onError: (c) => c.json({ error: "body_too_large" }, 413) }));
  app.get("/terminals", async (c) => c.json({ max: MAX_TERMINALS, server: terminals.hasServer, terminals: await terminals.list() }));
  app.post("/terminals", async (c) => c.json(await terminals.create(z.strictObject({ target: z.enum(["computer", "server"]), ...size }).parse(await c.req.json())), 201));
  app.get("/terminals/:id", async (c) => c.json(await terminals.get(c.req.param("id"))));
  app.post("/terminals/:id/input", async (c) => {
    await terminals.input(c.req.param("id"), z.strictObject({ data: z.string().min(1).max(8192) }).parse(await c.req.json()).data);
    return c.json({ accepted: true });
  });
  app.post("/terminals/:id/key", async (c) => {
    await terminals.key(c.req.param("id"), z.strictObject({ key: z.enum(TERMINAL_KEYS) }).parse(await c.req.json()).key);
    return c.json({ accepted: true });
  });
  app.post("/terminals/:id/paste", async (c) => {
    await terminals.paste(c.req.param("id"), z.strictObject({ text: z.string().min(1).max(100_000) }).parse(await c.req.json()).text);
    return c.json({ accepted: true });
  });
  app.post("/terminals/:id/say", async (c) => {
    const { agent, text } = z.strictObject({ agent: z.enum(TERMINAL_AGENTS), text: z.string().trim().min(1).max(4000) }).parse(await c.req.json());
    return c.json(await terminals.say(c.req.param("id"), agent, text));
  });
  app.post("/terminals/:id/resize", async (c) => {
    const { cols, rows } = z.strictObject(size).parse(await c.req.json());
    await terminals.resize(c.req.param("id"), cols, rows);
    return c.json({ accepted: true });
  });
  app.post("/terminals/:id/close", async (c) => { await terminals.close(c.req.param("id")); return c.json({ closed: true }); });
  app.get("/terminals/:id/read", async (c) => {
    const query = z.object({ lines: z.coerce.number().int().min(1).max(2000).default(80), after: z.coerce.number().int().min(0).optional() }).parse(c.req.query());
    return c.json(await terminals.read(c.req.param("id"), query));
  });
  app.get("/terminals/:id/events", async (c) => c.json(terminals.eventsAfter(c.req.param("id"), z.coerce.number().int().min(0).parse(c.req.query("after") ?? "0"))));
  app.get("/terminals/:id/stream", async (c) => {
    const id = c.req.param("id");
    await terminals.get(id);
    const encoder = new TextEncoder();
    let stop = () => {}, beat: ReturnType<typeof setInterval> | undefined;
    const end = () => { clearInterval(beat); stop(); };
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        const send = (value: unknown) => {
          // Un movil que no lee no puede llenar la memoria: se corta y al volver recibe la foto entera.
          if ((controller.desiredSize ?? 0) < -4_000_000) { end(); try { controller.close(); } catch {} return; }
          try { controller.enqueue(encoder.encode("data: " + JSON.stringify(value) + "\n\n")); } catch { end(); }
        };
        stop = terminals.stream(id, (message) => { send(message); if (message.t === "exit") { end(); try { controller.close(); } catch {} } });
        beat = setInterval(() => send({ t: "ping" }), 15_000);
      },
      cancel: end,
    }, new ByteLengthQueuingStrategy({ highWaterMark: 64 * 1024 }));
    return new Response(body, { headers: { "content-type": "text/event-stream", "cache-control": "no-store, no-transform" } });
  });
  // Lo llama code-terminal-hook con lo que Claude Code o Codex le dan por la entrada.
  app.post("/hook/:id", async (c) => {
    const event = hookEvent.parse(await c.req.json());
    const id = c.req.param("id");
    // Codex pone titulo a la conversacion en un turno aparte, sin historial: no es una respuesta.
    if (event.transcript_path === null) return c.json({ accepted: true });
    if (event.hook_event_name === "UserPromptSubmit") terminals.notify(id, "prompt", "");
    else if (event.hook_event_name === "Stop") terminals.notify(id, "stop", event.last_assistant_message ?? "");
    else if (event.hook_event_name === "SessionEnd") terminals.notify(id, "end", "");
    else if (event.hook_event_name === "PermissionRequest") terminals.notify(id, "asking", event.tool_name ?? "");
    else if (event.hook_event_name === "Notification" && event.notification_type !== "idle_prompt" && event.notification_type !== "auth_success") terminals.notify(id, "asking", event.message ?? "");
    return c.json({ accepted: true });
  });
  app.onError((error, c) => error instanceof TerminalError ? c.json({ error: error.code }, error.status)
    : error instanceof z.ZodError || error instanceof SyntaxError ? c.json({ error: "invalid_request" }, 400)
      : (console.error(JSON.stringify({ event: "terminal_host_failed", name: error.name })), c.json({ error: "terminal_failed" }, 500)));
  return app;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.getuid?.() === 0) throw Error("CODE_REQUIRES_UNPRIVILEGED_USER");
  const socket = process.env.CODE_TERMINAL_SOCKET, home = process.env.HOME;
  if (!socket?.startsWith("/") || !home?.startsWith("/")) throw Error("CODE_TERMINAL_CONFIG_REQUIRED");
  const server = process.env.CODE_TERMINAL_SERVER, key = home + "/.ssh/agntia-server";
  if (server && !/^[a-z_][a-z0-9_-]{0,31}@[a-zA-Z0-9.-]{1,200}$/.test(server)) throw Error("CODE_TERMINAL_SERVER_INVALID");
  const terminals = new TerminalManager({
    tmuxSocket: process.env.CODE_TMUX_SOCKET ?? "agntia-terminals", cwd: process.env.CODE_TERMINAL_CWD ?? home,
    env: Object.fromEntries(["PATH", "HOME", "USER", "LOGNAME", "SHELL", "LANG", "TERM", "TMUX_TMPDIR", "CODE_TERMINAL_SOCKET"].flatMap((name) => process.env[name] ? [[name, process.env[name]]] : [])),
    ...(server ? { serverCommand: ["ssh", "-tt", "-F", "/dev/null", "-i", key, "-o", "IdentitiesOnly=yes", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=yes",
      "-o", "UserKnownHostsFile=" + home + "/.ssh/agntia-server-known-hosts", "-o", "ServerAliveInterval=30", server] } : {}),
  });
  const http = createAdaptorServer({ fetch: createTerminalHost(terminals).fetch });
  // Sin await de primer nivel: en la imagen este arbol se carga como CommonJS.
  void unlink(socket).catch((error) => { if (error.code !== "ENOENT") throw error; }).then(() => http.listen(socket, () => { void chmod(socket, 0o660); }));
}
