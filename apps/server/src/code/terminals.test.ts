// Real tmux and real shells through the real host and bridge. Only the model is a fake.
import { describe, it, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer, type AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { createAdaptorServer } from "@hono/node-server";
import { createCodeBridge } from "./bridge.ts";
import { writeControls } from "./control.ts";
import { NOTICE_PREFIX, redactSecrets, TerminalControl } from "./terminal-control.ts";
import { socketTerminalRequest, splitTerminalRequest, type TerminalRequest } from "./terminal-client.ts";
import { createTerminalHost } from "./terminal-host.ts";
import { MAX_TERMINALS, pasteable, TerminalManager, type StreamMessage, type TerminalInfo } from "./terminals.ts";
import { ToolGateway } from "./tool-gateway.ts";

const available = await promisify(execFile)("tmux", ["-V"]).then(() => true).catch(() => false);
const skip = available ? false : "tmux is not installed";
const token = "test-token-not-a-real-secret-0123456789";
const auth = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
const size = { target: "computer" as const, cols: 60, rows: 12 };

async function until(check: () => Promise<boolean> | boolean, label: string, timeoutMs = 12_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) { if (await check()) return; await delay(40); }
  throw Error("timeout: " + label);
}
async function manager(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), "code-terminals-"));
  await mkdir(join(root, "home"));
  await writeFile(join(root, "home", ".bash_profile"), "PS1='$ '\n");
  const terminals = new TerminalManager({ tmuxSocket: "code-test-" + randomUUID().slice(0, 8), cwd: join(root, "home"),
    env: { PATH: process.env.PATH, HOME: join(root, "home"), LANG: "C.UTF-8", TERM: "xterm-256color" } });
  t.after(async () => { await terminals.shutdown(); await rm(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }); });
  const shows = (id: string, text: RegExp) => until(async () => text.test((await terminals.read(id, { lines: 100 })).text), String(text));
  const ready = async () => { const made = await terminals.create(size); await shows(made.id, /\$/); return made; };
  return { root, terminals, shows, ready };
}

describe("terminal sessions", { skip }, () => {
  it("leaves a photo where the program can open it and types its path without Enter", async (t) => {
    const { root, terminals, shows, ready } = await manager(t), one = await ready(), png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2]);
    const { path } = await terminals.photo(one.id, "../Mi foto ñ.heic", png);
    assert.match(path, /\/home\/fotos\/Mi-foto-n-[a-f0-9]{6}\.png$/); assert.ok(path.startsWith(root)); assert.deepEqual(await readFile(path), png);
    await shows(one.id, /fotos/);
    await assert.rejects(terminals.photo(one.id, "x.png", Buffer.from("#!/bin/sh")), /terminal_not_a_photo/);
  });
  it("keeps independent sessions, types accents and closes only one", async (t) => {
    const { terminals, shows, ready } = await manager(t);
    const one = await ready(), two = await ready();
    assert.deepEqual([one.name, two.name, one.used], ["Terminal 1", "Terminal 2", false]);
    await terminals.input(one.id, "echo ñandú-日本\r");
    await shows(one.id, /^ñandú-日本$/m);
    assert.doesNotMatch((await terminals.read(two.id, { lines: 50 })).text, /ñandú/);
    assert.equal((await terminals.get(one.id)).used, true);
    await terminals.input(two.id, "sleep 30\r");
    await until(async () => (await terminals.get(two.id)).busy, "busy");
    await terminals.close(one.id);
    await assert.rejects(terminals.input(one.id, "x"), /terminal_closed/);
    assert.deepEqual((await terminals.list()).map((item) => item.id), [two.id]);
    await terminals.close(two.id);
    await assert.rejects(terminals.input(two.id, "x"), /terminal_closed/);
    assert.deepEqual(await terminals.list(), []);
  });
  it("pastes several lines as one block without running them", async (t) => {
    const { terminals, shows, ready } = await manager(t);
    const { id } = await ready();
    await terminals.paste(id, "echo pegado-$((40+1))\necho pegado-$((40+2))\n");
    await shows(id, /echo pegado-\$\(\(40\+2/);
    await delay(200);
    assert.doesNotMatch((await terminals.read(id, { lines: 50 })).text, /pegado-41/);
    await terminals.key(id, "Enter");
    await shows(id, /^pegado-42$/m);
    assert.equal(pasteable("a\x1b[201~b\r\nc\n\n"), "a[201~b\nc");
  });
  it("reads only what is new from a position", async (t) => {
    const { terminals, shows, ready } = await manager(t);
    const { id } = await ready();
    await terminals.input(id, "seq 1 40\r");
    await shows(id, /^40$/m);
    const { position } = await terminals.read(id, { lines: 10 });
    await terminals.input(id, "echo nuevo\r");
    await shows(id, /^nuevo$/m);
    const fresh = (await terminals.read(id, { lines: 100, after: position })).text;
    assert.match(fresh, /^nuevo$/m);
    assert.doesNotMatch(fresh, /^40$/m);
  });
  it("streams a full picture, then live bytes, and again after a resize", async (t) => {
    const { terminals, shows, ready } = await manager(t);
    const { id } = await ready();
    await terminals.input(id, "echo antes\r");
    await shows(id, /^antes$/m);
    const got: StreamMessage[] = [];
    const text = (kind: string) => Buffer.concat(got.flatMap((m) => m.t === kind && "data" in m ? [Buffer.from(m.data, "base64")] : [])).toString("utf8");
    terminals.stream(id, (message) => got.push(message));
    await until(() => got.length > 0, "init");
    assert.equal(got[0]!.t, "init");
    assert.match(text("init"), /antes/);
    await terminals.input(id, "echo después\r");
    await until(() => text("out").includes("después\r\n"), "live");
    await terminals.resize(id, 40, 10);
    await until(() => got.filter((m) => m.t === "init").length === 2, "resync");
    const last = got.findLast((m) => m.t === "init");
    assert.ok(last?.t === "init" && last.cols === 40 && last.rows === 10);
    await terminals.close(id);
    await until(() => got.at(-1)?.t === "exit", "exit");
  });
  it("has a maximum and no server destination unless configured", async (t) => {
    const { terminals } = await manager(t);
    await assert.rejects(terminals.create({ ...size, target: "server" }), /terminal_server_unavailable/);
    for (let i = 0; i < MAX_TERMINALS; i += 1) await terminals.create(size);
    await assert.rejects(terminals.create(size), /terminal_limit/);
  });
  it("answers over its private socket, including the stream", async (t) => {
    const { terminals, root, ready } = await manager(t);
    const { id } = await ready();
    const server = createAdaptorServer({ fetch: createTerminalHost(terminals).fetch });
    const socket = join(root, "host.sock");
    await new Promise<void>((resolve) => server.listen(socket, resolve));
    t.after(() => new Promise((resolve) => { (server as import("node:http").Server).closeAllConnections(); server.close(resolve); }));
    const request = socketTerminalRequest(socket);
    assert.equal((await (await request("/terminals")).json() as { terminals: unknown[] }).terminals.length, 1);
    assert.equal((await request("/terminals/t-00000000/stream")).status, 404);
    const cut = new AbortController();
    const reader = (await request(`/terminals/${id}/stream`, { signal: cut.signal })).body!.getReader();
    assert.match(new TextDecoder().decode((await reader.read()).value), /^data: \{"t":"init"/);
    cut.abort();
    await reader.cancel().catch(() => {});
  });
});

type Trace = { method: string; params?: { name?: string; text?: string; isError?: boolean; prompt?: string } };
async function harness(t: TestContext, terminalEnv: string | undefined = "1") {
  const { root, terminals, shows, ready } = await manager(t);
  const state = join(root, "state"), bin = join(root, "bin"), trace = join(root, "trace.jsonl");
  await mkdir(join(root, "repos", "agente"), { recursive: true });
  await mkdir(bin);
  const fake = fileURLToPath(new URL("./codex-fake-server.cjs", import.meta.url));
  await writeFile(join(bin, "codex"), `#!/bin/sh\nexec '${process.execPath}' '${fake}' --fake-trace '${trace}' --fake-registry '${join(root, "registry")}' "$@"\n`);
  await chmod(join(bin, "codex"), 0o755);
  const probe = createServer();
  await new Promise<void>((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const port = (probe.address() as AddressInfo).port;
  await new Promise((resolve) => probe.close(resolve));
  const env: Record<string, string | undefined> = { CODE_STATE_ROOT: state, CODE_REPOS_ROOT: join(root, "repos"), CODE_ALLOWED_CHECKOUT: "agente", AGNTIA_CODE: "synthetic-not-a-real-key",
    CODE_SANDBOX_REQUIRED: "0", CODE_SANDBOX_LAUNCHER: undefined, CODE_SESSION_WORKTREES: undefined, CODE_BRIDGE_PORT: String(port), CODE_BRIDGE_HOST: undefined,
    CODE_TERMINAL_ENABLED: terminalEnv, PATH: bin + ":" + process.env.PATH };
  const saved = Object.keys(env).map((key) => [key, process.env[key]] as const);
  const apply = (entries: Iterable<readonly [string, string | undefined]>) => { for (const [key, value] of entries) if (value === undefined) delete process.env[key]; else process.env[key] = value; };
  apply(Object.entries(env));
  await writeControls(state, { engineRuns: true, terminal: true, sprints: false });
  const host = createTerminalHost(terminals);
  const terminalRequest: TerminalRequest = async (path, init = {}) => host.request(path, { method: init.method ?? "GET", ...(init.body === undefined ? {} : { body: JSON.stringify(init.body), headers: { "content-type": "application/json" } }) });
  const app = createCodeBridge(token, { codex: "deepseek/deepseek-v3.2" }, [], { terminalRequest, terminalTimings: { pollMs: 100, settleMs: 150, quietMs: 500, openLineMs: 1200, maxWaitMs: 1500 } });
  const server = createAdaptorServer({ fetch: app.fetch });
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  const post = (path: string, body: unknown) => app.request(path, { method: "POST", headers: auth, body: JSON.stringify(body) });
  const health = async () => (await app.request("/health", { headers: auth })).json() as Promise<{ activeSessions: unknown[]; watches: { terminalId: string }[] }>;
  const rows = async (method: string) => (await readFile(trace, "utf8").catch(() => "")).split("\n").filter(Boolean).map((line) => JSON.parse(line) as Trace).filter((row) => row.method === method);
  const idle = () => until(async () => (await health()).activeSessions.length === 0, "idle");
  t.after(async () => { await idle().catch(() => {}); apply(saved); (server as import("node:http").Server).closeAllConnections(); await new Promise((resolve) => server.close(resolve)); });
  const run = (prompt: string, terminalId?: string, sessionId = "s1") => post("/runs", { sessionId, checkout: "agente", engine: "codex", prompt, ...(terminalId ? { terminalId } : {}) });
  const hook = (id: string, event: object) => host.request("/hook/" + id, { method: "POST", body: JSON.stringify(event), headers: { "content-type": "application/json" } });
  const listed = async () => (await (await app.request("/terminals", { headers: auth })).json()) as { enabled: boolean; terminals: TerminalInfo[] };
  const call = async (prompt: string, terminalId?: string) => { const before = (await rows("mcp")).length; assert.equal((await run(prompt, terminalId)).status, 202); await idle(); return (await rows("mcp")).slice(before).map((row) => row.params!); };
  return { state, app, terminals, shows, ready, post, health, rows, idle, run, hook, listed, call };
}

describe("Codex and the founder's terminals", { skip }, () => {
  it("stays off without its own permission", async (t) => {
    const h = await harness(t, "0");
    assert.deepEqual(await h.listed(), { enabled: false, server: false, max: 0, terminals: [] });
    assert.equal((await h.post("/terminals", size)).status, 403);
    process.env.CODE_TERMINAL_ENABLED = "1";
    await writeControls(h.state, { engineRuns: true, terminal: false, sprints: false });
    assert.equal((await h.post("/terminals", size)).status, 403);
    assert.equal((await h.app.request("/terminals")).status, 401);
  });
  // Decision del producto: antes Codex y el terminal se excluian; ahora trabajan a la vez.
  it("runs with terminals open and knows the visible one", async (t) => {
    const h = await harness(t);
    assert.equal((await h.post("/terminals", size)).status, 201);
    const one = (await h.listed()).terminals[0]!, two = await h.ready();
    assert.equal((await h.post(`/terminals/${two.id}/input`, { data: "echo ERROR-VISIBLE export API_KEY=abcdef123456\r" })).status, 200);
    await h.shows(two.id, /^ERROR-VISIBLE/m);
    assert.equal((await h.run("¿qué ves aquí?", two.id)).status, 202);
    assert.equal((await h.post(`/terminals/${one.id}/input`, { data: "x" })).status, 200, "the founder can type while Codex works");
    await h.idle();
    const prompt = (await h.rows("turn/start"))[0]!.params!.prompt!;
    assert.match(prompt, new RegExp(`Delante del fundador: ${two.id} · «Terminal 2»`));
    assert.match(prompt, /ERROR-VISIBLE/);
    assert.doesNotMatch(prompt, /abcdef123456/);
    assert.match(prompt, new RegExp(`Otros abiertos:\\n- ${one.id}`));
    const turns = await (await h.app.request("/sessions/s1/messages", { headers: auth })).json() as { text: string }[];
    assert.equal(turns[0]!.text, "¿qué ves aquí?");
  });
  it("writes only in the named terminal and never in another when it is closed", async (t) => {
    const h = await harness(t);
    const one = await h.ready(), two = await h.ready();
    const [sent, multi] = await h.call(`CALL send {"terminal":"${two.id}","text":"echo de-codex"}\nCALL send {"terminal":"${two.id}","text":"echo linea-1\\necho linea-2"}`, one.id);
    assert.equal(sent!.isError, false, sent!.text);
    assert.match(multi!.text!, /^linea-2$/m);
    assert.match((await h.terminals.read(two.id, { lines: 50 })).text, /^de-codex$/m);
    assert.doesNotMatch((await h.terminals.read(one.id, { lines: 50 })).text, /codex/);
    await h.terminals.close(two.id);
    const [closed] = await h.call(`CALL send {"terminal":"${two.id}","text":"echo perdido"}`, one.id);
    assert.equal(closed!.isError, true);
    assert.match(closed!.text!, /cerrado/);
    assert.doesNotMatch((await h.terminals.read(one.id, { lines: 50 })).text, /perdido/);
    const log = (await readFile(join(h.state, "terminal-log.jsonl"), "utf8")).trim().split("\n").map((line) => JSON.parse(line) as { terminal: string; text: string });
    assert.deepEqual(log.map((row) => [row.terminal, row.text]), [[two.id, "echo de-codex"], [two.id, "echo linea-1\necho linea-2"]]);
    await h.run("hola", two.id);
    await h.idle();
    assert.match((await h.rows("turn/start")).at(-1)!.params!.prompt!, /se ha cerrado/);
  });
  it("accepts each run's own token on the tool channel and nothing else", async (t) => {
    const h = await harness(t);
    const mcp = (value: string) => h.app.request("/engine-tools/mcp", { method: "POST", headers: { Authorization: "Bearer " + value, "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) });
    assert.equal((await mcp(token)).status, 401);
    assert.equal((await mcp("x".repeat(64))).status, 401);
    const [list] = await h.call("CALL list {}");
    assert.match(list!.text!, /ningun terminal/);
  });
  it("waits while the founder is typing", async (t) => {
    const h = await harness(t);
    const { id } = await h.ready();
    await h.post(`/terminals/${id}/input`, { data: "echo a-medi" });
    const typed = Date.now();
    const [sent] = await h.call(`CALL send {"terminal":"${id}","text":"as"}`, id);
    assert.equal(sent!.isError, false, sent!.text);
    assert.ok(Date.now() - typed >= 1200);
  });
  it("wakes the conversation when Claude stops, and stops doing it after Parar", async (t) => {
    const h = await harness(t);
    const { id } = await h.ready();
    await h.terminals.input(id, "sleep 1; echo listo\r");
    await until(async () => (await h.terminals.get(id)).busy, "busy");
    const [watch] = await h.call(`CALL watch {"terminal":"${id}"}`, id);
    assert.match(watch!.text!, /Termina ahora tu turno/);
    assert.equal((await h.health()).watches[0]!.terminalId, id);
    await until(async () => (await h.rows("turn/start")).length === 2, "automatic turn");
    await h.idle();
    const turns = await (await h.app.request("/sessions/s1/messages", { headers: auth })).json() as { text: string }[];
    assert.equal(turns[1]!.text, NOTICE_PREFIX + "Ha terminado lo que habia en «Terminal 1».");
    assert.deepEqual((await h.health()).watches, []);
    await h.terminals.input(id, "sleep 2\r");
    await until(async () => (await h.terminals.get(id)).busy, "busy again");
    await h.call(`CALL watch {"terminal":"${id}"}`, id);
    assert.equal((await h.post("/sessions/s1/cancel", {})).status, 200);
    await until(async () => !(await h.terminals.get(id)).busy, "finished");
    await delay(400);
    assert.equal((await h.rows("turn/start")).length, 3, "no turn after Parar");
  });
  it("leaves Claude's permission questions to the founder", async (t) => {
    const h = await harness(t);
    const { id } = await h.ready();
    // Una orden que se llama "claude" y se queda abierta, como el programa real. Se copia bash y no
    // sleep: donde coreutils es un solo programa, una copia con otro nombre no arranca.
    await h.terminals.input(id, "cp $(command -v bash) claude && ./claude -c 'sleep 60; :'\r");
    await until(async () => (await h.terminals.get(id)).program === "claude", "claude");
    await h.hook(id, { hook_event_name: "UserPromptSubmit" });
    assert.equal((await h.terminals.get(id)).agent, "working");
    await h.call(`CALL watch {"terminal":"${id}"}`, id);
    await h.hook(id, { hook_event_name: "Notification", notification_type: "permission_prompt", message: "Claude needs your permission" });
    await until(async () => (await h.rows("turn/start")).length === 2, "question turn");
    await h.idle();
    const session = await (await h.app.request("/sessions/s1/messages", { headers: auth })).json() as { text: string }[];
    assert.match(session[1]!.text, /Claude pregunta algo/);
    // Tras el mensaje del fundador, si puede contestar.
    const [answered] = await h.call(`CALL send {"terminal":"${id}","key":"Enter"}`, id);
    assert.equal(answered!.isError, false, answered!.text);
    assert.equal((await h.terminals.get(id)).agent, "working");
    await h.hook(id, { hook_event_name: "Stop" });
    assert.equal((await h.terminals.get(id)).agent, "idle");
  });
  // ASISTENTE_VOZ_V1 - lo dicho en voz alta solo llega al agente nombrado, nunca al shell ni a un permiso.
  it("types a spoken order only into the named agent", async (t) => {
    const h = await harness(t);
    const { id } = await h.ready();
    const say = async (agent: string, text: string) => { const r = await h.post(`/terminals/${id}/say`, { agent, text }); return { status: r.status, body: await r.json() as { seq?: number; error?: string } }; };
    const events = async (after: number) => (await (await h.app.request(`/terminals/${id}/events?after=${after}`, { headers: auth })).json() as { events: { kind: string; message: string }[] }).events;
    assert.deepEqual(await say("codex", "echo peligro"), { status: 409, body: { error: "terminal_agent_gone" } });
    await h.terminals.input(id, "cp $(command -v bash) codex && ./codex -c 'while read -r l; do echo \"oido:$l\"; done'\r");
    await until(async () => (await h.terminals.get(id)).program === "codex", "codex");
    assert.equal((await say("claude", "hola")).status, 409, "un agente no recibe lo del otro");
    const said = await say("codex", "!revisa el\nultimo cambio");
    assert.equal(said.status, 200);
    await h.shows(id, /oido:revisa el ultimo cambio/);
    // El titulo que Codex pone a la conversacion no es su respuesta.
    await h.hook(id, { hook_event_name: "Stop", transcript_path: null, last_assistant_message: "Titulo" });
    await h.hook(id, { hook_event_name: "Stop", transcript_path: "/x", last_assistant_message: "x".repeat(5000) });
    assert.deepEqual((await events(said.body.seq!)).map((e) => [e.kind, e.message.length]), [["stop", 5000]]);
    await h.hook(id, { hook_event_name: "PermissionRequest", transcript_path: "/x", tool_name: "Bash" });
    assert.equal((await h.terminals.get(id)).agent, "asking");
    assert.deepEqual(await say("codex", "si, dale"), { status: 409, body: { error: "terminal_agent_asking" } });
    assert.doesNotMatch((await h.terminals.read(id, { lines: 100 })).text, /peligro|dale/);
    assert.equal((await h.post(`/terminals/${id}/say`, { agent: "bash", text: "ls" })).status, 400);
  });
  it("takes the terminal away from Codex the moment the founder presses Parar", async (t) => {
    const h = await harness(t);
    const { id } = await h.ready();
    await h.post(`/terminals/${id}/input`, { data: "echo mio" });
    assert.equal((await h.run(`CALL send {"terminal":"${id}","text":"echo intruso"}`, id)).status, 202);
    await until(async () => (await h.rows("turn/start")).length === 1, "turn");
    await delay(200);
    assert.equal((await h.post("/sessions/s1/cancel", {})).status, 200);
    await h.idle();
    await delay(1300);
    assert.doesNotMatch((await h.terminals.read(id, { lines: 50 })).text, /intruso/);
  });
});

describe("terminal text and saved permissions", () => {
  it("hides recognisable secrets and leaves normal text alone", () => {
    const hidden = redactSecrets("ghp_" + "a".repeat(36) + "\nOPENROUTER_API_KEY=sk-or-v1-" + "b".repeat(40) + "\npostgres://u:clave@h/db\nAuthorization: Bearer " + "c".repeat(30));
    assert.doesNotMatch(hidden, /aaaa|bbbb|cccc|:clave@/);
    const normal = "error en src/login.ts:12 token inesperado\n3 pruebas correctas";
    assert.equal(redactSecrets(normal), normal);
  });
  it("ignores permissions of operations that no longer exist", async (t) => {
    const root = await mkdtemp(join(tmpdir(), "code-gateway-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    await writeFile(join(root, "tools.json"), JSON.stringify({ policy: { "linux.info": "auto", "openhands.version": "auto" }, requests: [] }));
    const view = await new ToolGateway(root).view();
    assert.deepEqual(view.policy, { "linux.info": "auto" });
    await writeFile(join(root, "tools.json"), JSON.stringify({ policy: { "linux.info": "siempre" }, requests: [] }));
    await assert.rejects(new ToolGateway(root).view());
  });
});

it("never lets the model type in the administrator terminal, only read it", async (t) => {
  const asked: string[] = [], id = "t-0a0b0c0d";
  const control = new TerminalControl({ state: tmpdir(), wake: async () => "refused", request: async (path) => {
    asked.push(path);
    return Response.json({ id, name: "Servidor 1", target: "server", cwd: "/", repo: null, branch: null, program: "servidor", busy: false, agent: null, used: false, cols: 80, rows: 24, createdAt: new Date(0).toISOString() });
  } });
  t.after(() => control.dispose());
  const run = { sessionId: "s", runId: "r", startedAt: Date.now(), origin: "founder" as const, revoked: false, sentSeq: new Map<string, number>() };
  const answer = JSON.stringify(await control.mcp(run, { id: 1, method: "tools/call", params: { name: "send", arguments: { terminal: id, text: "whoami" } } }));
  assert.match(answer, /solo escribe el fundador/); assert.ok(!asked.some((path) => /paste|key/.test(path)));
});

describe("the server terminal lives in its own process", () => {
  const item = (id: string, target: "computer" | "server", name: string): TerminalInfo => ({ id, name, target, cwd: "/", repo: null, branch: null, program: "bash", busy: false, agent: null, used: false, cols: 80, rows: 24, createdAt: new Date(0).toISOString() });
  function host(items: TerminalInfo[], hasServer: boolean) {
    const calls: string[] = [], state = { down: false };
    const request: TerminalRequest = async (path, init) => {
      if (state.down) throw Error("down");
      calls.push((init?.method ?? "GET") + " " + path);
      if (path === "/terminals") return init?.method === "POST" ? Response.json(items[0], { status: 201 }) : Response.json({ max: 8, server: hasServer, terminals: items });
      const found = items.find((one) => path.startsWith("/terminals/" + one.id));
      return found ? Response.json(found) : Response.json({ error: "terminal_closed" }, { status: 404 });
    };
    return { calls, state, request };
  }
  const normal = "t-0000000a", admin = "t-0000000b";

  it("shows one list and sends every order to its own process", async () => {
    const a = host([item(normal, "computer", "Terminal 1")], false), b = host([item(admin, "server", "Servidor 1")], true), both = splitTerminalRequest(a.request, b.request);
    const list = await (await both("/terminals")).json() as { server: boolean; terminals: TerminalInfo[] };
    assert.equal(list.server, true); assert.deepEqual(list.terminals.map((one) => [one.id, one.target]), [[normal, "computer"], [admin, "server"]]);
    await both(`/terminals/${admin}/input`, { method: "POST", body: { data: "x" } }); await both(`/terminals/${normal}/input`, { method: "POST", body: { data: "y" } });
    assert.ok(b.calls.includes(`POST /terminals/${admin}/input`) && !a.calls.some((call) => call.includes(admin)));
    assert.ok(a.calls.includes(`POST /terminals/${normal}/input`) && !b.calls.some((call) => call.includes(normal)));
    await both("/terminals", { method: "POST", body: { target: "server" } }); await both("/terminals", { method: "POST", body: { target: "computer" } });
    assert.equal(b.calls.at(-1), "POST /terminals"); assert.equal(a.calls.at(-1), "POST /terminals");
  });
  it("finds the process of a terminal it has not listed yet", async () => {
    const a = host([item(normal, "computer", "Terminal 1")], false), b = host([item(admin, "server", "Servidor 1")], true), both = splitTerminalRequest(a.request, b.request);
    assert.equal((await (await both("/terminals/" + admin)).json() as TerminalInfo).target, "server");
    assert.equal((await (await both("/terminals/" + normal)).json() as TerminalInfo).target, "computer");
    assert.equal((await both("/terminals/t-0000000c")).status, 404);
  });
  it("never shows as the server one that is not, nor two with the same id", async () => {
    const a = host([item(normal, "server", "Servidor 1"), item(admin, "computer", "Terminal 2")], true), b = host([item(admin, "server", "Servidor 1")], true);
    const list = await (await splitTerminalRequest(a.request, b.request)("/terminals")).json() as { terminals: TerminalInfo[] };
    assert.deepEqual(list.terminals.map((one) => [one.id, one.target, one.name]), [[normal, "computer", "Terminal"], [admin, "server", "Servidor 1"]]);
    const alone = await (await splitTerminalRequest(a.request)("/terminals")).json() as { server: boolean; terminals: TerminalInfo[] };
    assert.equal(alone.server, false); assert.ok(alone.terminals.every((one) => one.target === "computer"));
  });
  it("keeps the others working while the server one is down, without guessing where a key goes", async () => {
    const a = host([item(normal, "computer", "Terminal 1")], false), b = host([item(admin, "server", "Servidor 1")], true), both = splitTerminalRequest(a.request, b.request);
    await both("/terminals"); b.state.down = true;
    const list = await (await both("/terminals")).json() as { server: boolean; terminals: TerminalInfo[] };
    assert.equal(list.server, false); assert.deepEqual(list.terminals.map((one) => one.id), [normal]);
    assert.equal((await both(`/terminals/${normal}/input`, { method: "POST", body: { data: "x" } })).status, 200);
    await assert.rejects(both(`/terminals/${admin}/input`, { method: "POST", body: { data: "x" } }));
    await assert.rejects(both("/terminals/t-0000000d/input", { method: "POST", body: { data: "x" } }), /terminal_server_unknown|down/);
    assert.ok(!a.calls.some((call) => call.includes(admin) || call.includes("t-0000000d")));
  });
  it("a process with the server connection opens nothing else", { skip }, async (t) => {
    const terminals = new TerminalManager({ tmuxSocket: "code-test-" + randomUUID().slice(0, 8), cwd: tmpdir(), env: { PATH: process.env.PATH, HOME: tmpdir(), TERM: "xterm-256color" }, serverCommand: ["sh"] });
    t.after(() => terminals.shutdown());
    await assert.rejects(terminals.create(size), /terminal_server_only/);
    assert.equal((await terminals.create({ ...size, target: "server" })).target, "server");
  });
});
