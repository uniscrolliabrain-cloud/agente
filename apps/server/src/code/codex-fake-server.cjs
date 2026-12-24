#!/usr/bin/env node
// Test-only fake Codex App Server: speaks the official newline-delimited
// JSON-RPC protocol and records requests without logging credentials.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const readline = require("node:readline");

const args = process.argv.slice(2);
function arg(name) {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
}
const tracePath = arg("--fake-trace");
const registry = arg("--fake-registry");
const hasAuth = Boolean(process.env.AGNTIA_CODE);

function trace(row) {
  if (tracePath) fs.appendFileSync(tracePath, JSON.stringify({ ...row, hasAuth }) + "\n");
}
function send(message) {
  process.stdout.write(JSON.stringify(message) + "\n");
}
function result(id, value) {
  send({ jsonrpc: "2.0", id, result: value });
}
function fail(id, code, message) {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

const timers = new Set();
function later(fn, ms) {
  const timer = setTimeout(() => { timers.delete(timer); fn(); }, ms);
  timers.add(timer);
}

let pendingTurn;
const lines = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
lines.on("line", line => {
  let message;
  try { message = JSON.parse(line); } catch { return; }
  if (!message || typeof message !== "object") return;
  if (message.method === "initialize" && message.id !== undefined) {
    trace({ method: "initialize" });
    result(message.id, { userAgent: "fake-codex/0.179.0" });
    return;
  }
  if (message.method === "initialized") return;
  if (message.method === "thread/start" && message.id !== undefined) {
    const id = crypto.randomUUID();
    if (registry) {
      fs.mkdirSync(registry, { recursive: true });
      fs.writeFileSync(path.join(registry, id), "thread " + id + "\n");
    }
    trace({ method: "thread/start", params: message.params });
    result(message.id, { thread: { id, modelProvider: message.params?.modelProvider, model: message.params?.model, cwd: message.params?.cwd } });
    return;
  }
  if (message.method === "thread/resume" && message.id !== undefined) {
    const id = message.params?.threadId;
    trace({ method: "thread/resume", params: message.params });
    const exists = typeof id === "string" && registry && fs.existsSync(path.join(registry, id));
    if (!exists) {
      fail(message.id, -32600, "no rollout found for thread id " + String(id));
      return;
    }
    result(message.id, { thread: { id, modelProvider: message.params?.modelProvider, model: message.params?.model, cwd: message.params?.cwd } });
    return;
  }
  if (message.method === "turn/start" && message.id !== undefined) {
    const threadId = message.params?.threadId;
    const turnId = crypto.randomUUID();
    const prompt = Array.isArray(message.params?.input)
      ? message.params.input.map(item => typeof item?.text === "string" ? item.text : "").join("\n")
      : "";
    trace({ method: "turn/start", params: { ...message.params, prompt } });
    result(message.id, { turn: { id: turnId, status: "inProgress", items: [] } });
    pendingTurn = { threadId, turnId, status: "inProgress" };
    const notify = (method, params) => send({ jsonrpc: "2.0", method, params });
    const emit = text => notify("item/agentMessage/delta", { threadId, turnId, itemId: "msg-1", delta: text });
    later(() => {
      if (!pendingTurn || pendingTurn.turnId !== turnId || pendingTurn.status !== "inProgress") return;
      notify("turn/started", { threadId, turn: { id: turnId, status: "inProgress", items: [] } });
      // "CALL <tool> <json>" uses the MCP server configured in the real arguments.
      const calls = [...prompt.matchAll(/^CALL (\w+) (\{.*\})$/gm)];
      if (calls.length) {
        const url = JSON.parse((args.find(value => value.startsWith("mcp_servers.terminal.url=")) ?? "=null").split(/=(.*)/s)[1]);
        const variable = JSON.parse((args.find(value => value.startsWith("mcp_servers.terminal.bearer_token_env_var=")) ?? "=null").split(/=(.*)/s)[1]);
        void (async () => {
          for (const [, name, json] of calls) {
            const response = await fetch(url, { method: "POST", headers: { authorization: "Bearer " + process.env[variable], "content-type": "application/json" },
              body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: JSON.parse(json) } }) });
            const value = await response.json();
            trace({ method: "mcp", params: { name, status: response.status, isError: value.result?.isError === true, text: value.result?.content?.[0]?.text ?? JSON.stringify(value) } });
          }
          if (pendingTurn.status !== "inProgress") return;
          emit("hecho");
          pendingTurn.status = "completed";
          notify("turn/completed", { threadId, turn: { id: turnId, status: "completed", items: [] } });
        })().catch(error => { trace({ method: "mcp_failed", params: { message: String(error) } }); });
        return;
      }
      if (prompt.includes("SLOW")) {
        emit("parcial ");
        return;
      }
      if (prompt.includes("FAIL")) {
        notify("item/started", { threadId, turnId, startedAtMs: Date.now(), item: { type: "commandExecution", id: "cmd-1" } });
        pendingTurn.status = "failed";
        notify("turn/completed", { threadId, turn: { id: turnId, status: "failed", items: [], error: { message: "synthetic codex failure" } } });
        return;
      }
      if (prompt.includes("NO_DELTAS")) {
        pendingTurn.status = "completed";
        notify("item/completed", { threadId, turnId, completedAtMs: Date.now(), item: { type: "agentMessage", id: "msg-1", text: "solo final" } });
        notify("turn/completed", { threadId, turn: { id: turnId, status: "completed", items: [] } });
        return;
      }
      notify("item/started", { threadId, turnId, startedAtMs: Date.now(), item: { type: "commandExecution", id: "cmd-1" } });
      emit("hola ");
      later(() => {
        if (!pendingTurn || pendingTurn.turnId !== turnId || pendingTurn.status !== "inProgress") return;
        emit("mundo");
        pendingTurn.status = "completed";
        notify("item/completed", { threadId, turnId, completedAtMs: Date.now(), item: { type: "agentMessage", id: "msg-1", text: "hola mundo" } });
        notify("turn/completed", { threadId, turn: { id: turnId, status: "completed", items: [] } });
      }, 15);
    }, 10);
    return;
  }
  if (message.method === "turn/interrupt" && message.id !== undefined) {
    trace({ method: "turn/interrupt", params: message.params });
    const turn = pendingTurn;
    if (!turn || turn.status !== "inProgress" || turn.turnId !== message.params?.turnId) {
      fail(message.id, -32600, "no active turn");
      return;
    }
    turn.status = "interrupted";
    result(message.id, {});
    send({ jsonrpc: "2.0", method: "turn/completed", params: { threadId: turn.threadId, turn: { id: turn.turnId, status: "interrupted", items: [], error: null } } });
    return;
  }
  if (message.id !== undefined) {
    trace({ method: String(message.method ?? "unknown"), params: message.params });
    fail(message.id, -32601, "method not found");
  }
});
lines.on("close", () => {
  for (const timer of timers) clearTimeout(timer);
  process.exit(0);
});
process.stdin.on("error", () => process.exit(0));
