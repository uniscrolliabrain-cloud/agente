import { describe, it, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, readdir, stat, rm, chmod, realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { getRequestListener } from "@hono/node-server";
import { ModelosAbiertos } from "./modelos-abiertos.ts";
import { ETHICAL_HANDS, ETHICAL_MODEL, Expert } from "./ethical-hacker.ts";
import { createCodeBridge } from "./bridge.ts";
import { checkoutLeasePath } from "./lease.ts";
import { writeControls } from "./control.ts";

const token = "test-token-not-a-real-secret-0123456789";
const model = "deepseek/deepseek-v3.2";
const models = { codex: model };
const auth = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
const SECRET = "synthetic-agntia-code-not-real-0123456789";
const fakeServer = fileURLToPath(new URL("./codex-fake-server.cjs", import.meta.url));
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

type TraceRow = { method: string; params?: Record<string, unknown>; hasAuth?: boolean };

async function fakeCodex(bin: string, trace: string, registry: string) {
  await mkdir(bin, { recursive: true });
  await mkdir(registry, { recursive: true });
  const quote = (value: string) => "'" + value.replaceAll("'", "'\\''") + "'";
  const script = "#!/bin/sh\nexec " + quote(process.execPath) + " " + quote(fakeServer) +
    " --fake-trace " + quote(trace) + " --fake-registry " + quote(registry) + " \"$@\"\n";
  await writeFile(join(bin, "codex"), script, { mode: 0o755 });
  await chmod(join(bin, "codex"), 0o755);
  await writeFile(join(bin, "tmux"), "#!/bin/sh\necho 'no server running' >&2\nexit 1\n", { mode: 0o755 });
  await chmod(join(bin, "tmux"), 0o755);
}

async function waitUntil(check: () => Promise<boolean> | boolean, timeoutMs = 12000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await check()) return;
    await delay(30);
  }
  throw Error("test timeout");
}

async function allFiles(root: string): Promise<string[]> {
  const out: string[] = [];
  const walk = async (directory: string) => {
    for (const item of await readdir(directory, { withFileTypes: true })) {
      const full = join(directory, item.name);
      if (item.isDirectory()) await walk(full);
      else if (item.isFile()) out.push(full);
    }
  };
  await walk(root);
  return out;
}

async function harness(t: TestContext, options: { checkouts?: string[]; allowedCheckout?: string; env?: Record<string, string | undefined>; allowed?: string[]; bridge?: Parameters<typeof createCodeBridge>[3] } = {}) {
  const root = await mkdtemp(join(tmpdir(), "code-codex-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const state = join(root, "state"), repos = join(root, "repos"), bin = join(root, "bin");
  const registry = join(root, "registry"), trace = join(root, "trace.jsonl");
  const checkouts = options.checkouts ?? ["agente"];
  for (const checkout of checkouts) await mkdir(join(repos, checkout), { recursive: true });
  await fakeCodex(bin, trace, registry);
  const env: Record<string, string | undefined> = {
    CODE_STATE_ROOT: state, CODE_REPOS_ROOT: repos,
    CODE_ALLOWED_CHECKOUT: options.allowedCheckout,
    AGNTIA_CODE: SECRET, OPENROUTER_API_KEY: undefined,
    CODE_SANDBOX_REQUIRED: "0", CODE_SANDBOX_LAUNCHER: undefined,
    PATH: bin + ":" + (process.env.PATH ?? ""),
    ...options.env,
  };
  const saved = new Map<string, string | undefined>();
  for (const [key, value] of Object.entries(env)) {
    saved.set(key, process.env[key]);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  t.after(() => {
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  await writeControls(state, { engineRuns: true, terminal: false, sprints: false });
  const app = createCodeBridge(token, models, options.allowed, options.bridge);
  const post = (path: string, body: unknown) => app.request(path, { method: "POST", headers: auth, body: JSON.stringify(body) });
  const health = async () => await (await app.request("/health", { headers: auth })).json();
  const traceRows = async (): Promise<TraceRow[]> => {
    const raw = await readFile(trace, "utf8").catch(() => "");
    const rows: TraceRow[] = [];
    for (const line of raw.split("\n")) {
      if (!line.trim()) continue;
      try { rows.push(JSON.parse(line)); } catch {}
    }
    return rows;
  };
  const waitIdle = (sessionId: string) => waitUntil(async () => {
    const current = await health();
    return !current.activeSessions.some((run: { sessionId: string }) => run.sessionId === sessionId);
  });
  const outputText = async (sessionId: string, runId: string) => {
    let after = 0, stdout = "", stderr = "";
    for (let page = 0; page < 20; page++) {
      const response = await app.request(`/sessions/${sessionId}/output/${runId}?after=${after}`, { headers: auth });
      assert.equal(response.status, 200);
      const payload = await response.json();
      for (const record of payload.records) {
        const text = Buffer.from(record.data, "base64").toString("utf8");
        if (record.stream === "stdout") stdout += text;
        else stderr += text;
      }
      after = payload.next;
      if (!payload.more) break;
    }
    const events = stdout.split("\n").filter(Boolean).map(line => { try { return JSON.parse(line); } catch { return {}; } });
    return { stdout, stderr, events, text: events.filter((event: { type?: string }) => event.type === "text").map((event: { text?: string }) => event.text ?? "").join("") };
  };
  const readTrace = traceRows;
  return { root, state, repos, bin, registry, trace, app, post, health, waitIdle, outputText, traceRows: readTrace };
}

describe("Codex App Server integration", () => {
  it("uses AGNTIA_CODE, externalSandbox, streaming, persistence and resume across turns", async t => {
    const h = await harness(t, { allowedCheckout: "agente" });
    const first = await h.post("/runs", { sessionId: "cx1", checkout: "agente", engine: "codex", prompt: "hola codex" });
    assert.equal(first.status, 202);
    const firstBody = await first.json();
    assert.equal(firstBody.runId, first.headers.get("X-Code-Run-Id"));
    assert.ok(uuid.test(firstBody.runId));
    await h.waitIdle("cx1");
    const current = await h.health();
    assert.equal(current.activeSession, null);
    assert.deepEqual(current.activeSessions, []);
    assert.equal(current.lastExit.runId, firstBody.runId);
    assert.equal(current.lastExit.code, 0);
    assert.ok(current.lastExit.timing.firstOutputMs === null || typeof current.lastExit.timing.firstOutputMs === "number");

    const output = await h.outputText("cx1", firstBody.runId);
    assert.equal(output.text, "hola mundo");
    assert.ok(output.events.some((event: { type?: string; method?: string }) => event.type === "codex_progress" && event.method === "turn/started"));
    assert.ok(!output.stdout.includes(SECRET));

    const events = await (await h.app.request("/sessions/cx1/events", { headers: auth })).json();
    assert.ok(events.some((event: { eventId: string; engine: string; kind: string }) => event.eventId === firstBody.runId + ":exit" && event.engine === "codex"));
    assert.ok(events.some((event: { eventId: string; kind: string }) => event.eventId === firstBody.runId + ":bridge_exit" && event.kind === "progress"));
    const turns = await (await h.app.request("/sessions/cx1/messages", { headers: auth })).json();
    assert.equal(turns.length, 1);
    assert.equal(turns[0].engine, "codex");
    assert.equal(turns[0].provider, "openrouter");
    assert.equal(turns[0].model, model);
    const native = (await (await h.app.request("/sessions/cx1/native", { headers: auth })).json()).native;
    assert.equal(native.engine, "codex");
    assert.equal(native.checkout, await realpath(join(h.repos, "agente")));
    assert.ok(uuid.test(native.nativeId));

    const rows = await h.traceRows();
    const threadStart = rows.find(row => row.method === "thread/start");
    assert.equal(threadStart?.hasAuth, true);
    assert.equal(threadStart?.params?.modelProvider, "openrouter");
    assert.equal(threadStart?.params?.approvalPolicy, "never");
    const turnStart = rows.find(row => row.method === "turn/start");
    assert.equal(turnStart?.params?.sandboxPolicy && (turnStart.params.sandboxPolicy as Record<string, unknown>).type, "externalSandbox");
    assert.equal(turnStart?.params?.sandboxPolicy && (turnStart.params.sandboxPolicy as Record<string, unknown>).networkAccess, "enabled");
    assert.equal(turnStart?.params?.approvalPolicy, "never");
    assert.equal(turnStart?.params?.model, model);
    assert.equal(turnStart?.params?.cwd, native.checkout);
    assert.equal(turnStart?.hasAuth, true);

    const second = await h.post("/runs", { sessionId: "cx1", checkout: "agente", engine: "codex", prompt: "segundo turno" });
    assert.equal(second.status, 202);
    const secondRun = (await second.json()).runId;
    await h.waitIdle("cx1");
    assert.equal((await h.outputText("cx1", secondRun)).text, "hola mundo");
    const resumedRows = await h.traceRows();
    const resumes = resumedRows.filter(row => row.method === "thread/resume");
    assert.equal(resumes.length, 1);
    assert.equal(resumes[0]?.params?.threadId, native.nativeId);
    assert.equal(resumedRows.filter(row => row.method === "thread/start").length, 1);
    const afterResume = (await (await h.app.request("/sessions/cx1/native", { headers: auth })).json()).native;
    assert.equal(afterResume.nativeId, native.nativeId);
    assert.equal((await (await h.app.request("/sessions/cx1/messages", { headers: auth })).json()).length, 2);

    for (const file of [...await allFiles(h.state), h.trace]) {
      const content = await readFile(file, "utf8").catch(() => "");
      assert.ok(!content.includes(SECRET), "credential value must not be persisted: " + file);
    }
  });

  it("cancels with turn/interrupt, rejects a busy checkout and releases its lease", async t => {
    const h = await harness(t, { allowedCheckout: "agente" });
    const started = await h.post("/runs", { sessionId: "slow", checkout: "agente", engine: "codex", prompt: "SLOW turn" });
    assert.equal(started.status, 202);
    const runId = (await started.json()).runId;
    await waitUntil(async () => (await h.traceRows()).some(row => row.method === "turn/start"));
    const cwd = await realpath(join(h.repos, "agente"));
    const lease = checkoutLeasePath(h.state, cwd);
    await waitUntil(async () => (await stat(lease).then(info => info.size > 0).catch(() => false)));
    await assert.rejects(stat(join(h.state, "writer.lock")), /ENOENT/);
    assert.ok((await h.health()).activeSessions.some((run: { sessionId: string }) => run.sessionId === "slow"));

    const sameCheckout = await h.post("/runs", { sessionId: "other", checkout: "agente", engine: "codex", prompt: "otro" });
    assert.equal(sameCheckout.status, 409);
    assert.equal((await sameCheckout.json()).error, "checkout_busy");

    const wrongRun = await h.post("/sessions/slow/cancel", { runId: randomUUID() });
    assert.equal(wrongRun.status, 409);
    assert.equal((await wrongRun.json()).error, "code_run_changed");
    // El texto parcial llega despues de turn/start: cancelar antes comprobaria otra cosa.
    await waitUntil(async () => (await h.outputText("slow", runId)).text === "parcial ");
    const cancel = await h.post("/sessions/slow/cancel", { runId });
    assert.equal(cancel.status, 200);
    assert.deepEqual(await cancel.json(), { requested: true });
    await h.waitIdle("slow");
    const health = await h.health();
    assert.equal(health.lastExit.code, 130);
    assert.equal(health.lastExit.signal, null);
    await assert.rejects(stat(lease), /ENOENT/);

    const events = await (await h.app.request("/sessions/slow/events", { headers: auth })).json();
    assert.ok(events.some((event: { eventId: string; kind: string }) => event.eventId === runId + ":bridge_cancelled" && event.kind === "progress"));
    assert.equal((await h.outputText("slow", runId)).text, "parcial ");
    const rows = await h.traceRows();
    const interrupt = rows.find(row => row.method === "turn/interrupt");
    assert.ok(interrupt);
    const native = (await (await h.app.request("/sessions/slow/native", { headers: auth })).json()).native;
    assert.equal(interrupt?.params?.threadId, native.nativeId);
    assert.equal(typeof interrupt?.params?.turnId, "string");
    assert.equal(interrupt?.hasAuth, true);
  });

  it("runs independent checkouts concurrently without a global writer lock", async t => {
    const h = await harness(t, { checkouts: ["a", "b"] });
    const a = await h.post("/runs", { sessionId: "sa", checkout: "a", engine: "codex", prompt: "SLOW a" });
    const b = await h.post("/runs", { sessionId: "sb", checkout: "b", engine: "codex", prompt: "SLOW b" });
    assert.equal(a.status, 202);
    assert.equal(b.status, 202);
    const runA = (await a.json()).runId, runB = (await b.json()).runId;
    await waitUntil(async () => {
      const health = await h.health();
      return health.activeSessions.some((run: { sessionId: string }) => run.sessionId === "sa") &&
        health.activeSessions.some((run: { sessionId: string }) => run.sessionId === "sb");
    });
    const cwdA = await realpath(join(h.repos, "a")), cwdB = await realpath(join(h.repos, "b"));
    const leaseA = checkoutLeasePath(h.state, cwdA), leaseB = checkoutLeasePath(h.state, cwdB);
    assert.notEqual(leaseA, leaseB);
    await waitUntil(async () => (await stat(leaseA).catch(() => undefined)) !== undefined &&
      (await stat(leaseB).catch(() => undefined)) !== undefined);
    await assert.rejects(stat(join(h.state, "writer.lock")), /ENOENT/);
    const readNative = async (sessionId: string) => (await (await h.app.request(`/sessions/${sessionId}/native`, { headers: auth })).json()).native;
    await waitUntil(async () => Boolean(await readNative("sa")) && Boolean(await readNative("sb")));
    const nativeABefore = await readNative("sa"), nativeBBefore = await readNative("sb");
    assert.notEqual(nativeABefore.nativeId, nativeBBefore.nativeId);

    const conflict = await h.post("/runs", { sessionId: "sc", checkout: "a", engine: "codex", prompt: "SLOW c" });
    assert.equal(conflict.status, 409);
    assert.equal((await conflict.json()).error, "checkout_busy");
    // Retired harnesses are rejected by the request schema.
    const legacy = await h.post("/runs", { sessionId: "pi", checkout: "a", engine: "pi", prompt: "no" });
    assert.equal(legacy.status, 400);
    assert.equal((await legacy.json()).error, "invalid_request");

    assert.equal((await h.post("/sessions/sa/cancel", { runId: runA })).status, 200);
    assert.equal((await h.post("/sessions/sb/cancel", { runId: runB })).status, 200);
    await h.waitIdle("sa");
    await h.waitIdle("sb");
    await assert.rejects(stat(leaseA), /ENOENT/);
    await assert.rejects(stat(leaseB), /ENOENT/);
    const nativeA = await readNative("sa"), nativeB = await readNative("sb");
    assert.equal(nativeA.nativeId, nativeABefore.nativeId);
    assert.equal(nativeB.nativeId, nativeBBefore.nativeId);
    assert.notEqual(nativeA.nativeId, nativeB.nativeId);
    const rows = await h.traceRows();
    assert.equal(rows.filter(row => row.method === "thread/start").length, 2);
    assert.equal(rows.filter(row => row.method === "turn/interrupt").length, 2);
  });

  it("fails closed on turn failure, keeps the thread resumable and validates provider/config gates", async t => {
    const h = await harness(t, { allowedCheckout: "agente" });
    const missingKey = process.env.AGNTIA_CODE;
    delete process.env.AGNTIA_CODE;
    const noKey = await h.post("/runs", { sessionId: "gate", checkout: "agente", engine: "codex", prompt: "x" });
    assert.equal(noKey.status, 503);
    assert.equal((await noKey.json()).error, "provider_key_missing");
    if (missingKey !== undefined) process.env.AGNTIA_CODE = missingKey;
    const loop = await h.post("/runs", { sessionId: "gate", checkout: "agente", engine: "codex", prompt: "x", loop: true });
    assert.equal(loop.status, 400);
    assert.equal((await loop.json()).error, "codex_loop_unavailable");
    const muse = await h.post("/runs", { sessionId: "gate", checkout: "agente", engine: "codex", prompt: "x", provider: "muse" });
    assert.equal(muse.status, 400);
    assert.equal((await muse.json()).error, "invalid_request");
    assert.equal((await h.traceRows()).length, 0, "validation must fail before spawning Codex");

    const failedStart = await h.post("/runs", { sessionId: "recover", checkout: "agente", engine: "codex", prompt: "FAIL now" });
    assert.equal(failedStart.status, 202);
    const failedRun = (await failedStart.json()).runId;
    await h.waitIdle("recover");
    const failedHealth = await h.health();
    assert.notEqual(failedHealth.lastExit.code, 0);
    const failedEvents = await (await h.app.request("/sessions/recover/events", { headers: auth })).json();
    assert.ok(failedEvents.some((event: { eventId: string; kind: string }) => event.eventId === failedRun + ":bridge_exit" && event.kind === "failed"));
    const failedOutput = await h.outputText("recover", failedRun);
    assert.match(failedOutput.stderr, /synthetic codex failure/);
    assert.ok(!failedOutput.stderr.includes(SECRET));
    await assert.rejects(stat(checkoutLeasePath(h.state, await realpath(join(h.repos, "agente")))), /ENOENT/);

    const native = (await (await h.app.request("/sessions/recover/native", { headers: auth })).json()).native;
    assert.equal(native.engine, "codex");
    const recovered = await h.post("/runs", { sessionId: "recover", checkout: "agente", engine: "codex", prompt: "reintenta" });
    assert.equal(recovered.status, 202);
    const recoveredRun = (await recovered.json()).runId;
    await h.waitIdle("recover");
    assert.equal((await h.health()).lastExit.code, 0);
    assert.equal((await h.outputText("recover", recoveredRun)).text, "hola mundo");
    const rows = await h.traceRows();
    assert.equal(rows.filter(row => row.method === "thread/start").length, 1);
    assert.equal(rows.find(row => row.method === "thread/resume")?.params?.threadId, native.nativeId);
  });

  it("fails closed when the recorded thread has no rollout and never starts fresh silently", async t => {
    const h = await harness(t, { allowedCheckout: "agente" });
    const first = await h.post("/runs", { sessionId: "lost", checkout: "agente", engine: "codex", prompt: "primero" });
    assert.equal(first.status, 202);
    await h.waitIdle("lost");
    const native = (await (await h.app.request("/sessions/lost/native", { headers: auth })).json()).native;
    await rm(join(h.registry, native.nativeId));
    const second = await h.post("/runs", { sessionId: "lost", checkout: "agente", engine: "codex", prompt: "segundo" });
    assert.equal(second.status, 202);
    const secondRun = (await second.json()).runId;
    await h.waitIdle("lost");
    assert.notEqual((await h.health()).lastExit.code, 0);
    const events = await (await h.app.request("/sessions/lost/events", { headers: auth })).json();
    const exit = events.find((event: { eventId: string }) => event.eventId === secondRun + ":bridge_exit");
    assert.equal(exit?.kind, "failed");
    const output = await h.outputText("lost", secondRun);
    assert.match(output.stderr, /no rollout found/);
    assert.ok(!output.stderr.includes(SECRET));
    const rows = await h.traceRows();
    assert.equal(rows.filter(row => row.method === "thread/start").length, 1);
    assert.equal(rows.filter(row => row.method === "thread/resume").length, 1);
    assert.equal((await (await h.app.request("/sessions/lost/messages", { headers: auth })).json()).length, 2);
    await assert.rejects(stat(checkoutLeasePath(h.state, await realpath(join(h.repos, "agente")))), /ENOENT/);
  });

  it("emits the completed agent message when no streaming deltas arrive", async t => {
    const h = await harness(t, { allowedCheckout: "agente" });
    const started = await h.post("/runs", { sessionId: "final", checkout: "agente", engine: "codex", prompt: "NO_DELTAS please" });
    assert.equal(started.status, 202);
    const runId = (await started.json()).runId;
    await h.waitIdle("final");
    assert.equal((await h.outputText("final", runId)).text, "solo final");
  });

  it("switches to any open model inside the same chat, but never in or out of Ethical Hacker", async t => {
    const open = new ModelosAbiertos(async () => ({ data: [{ id: "casa/otro", name: "Casa: Otro", architecture: { input_modalities: ["text"], output_modalities: ["text"] }, pricing: { prompt: "0", completion: "0" }, supported_parameters: ["tools"] }] }));
    const h = await harness(t, { allowedCheckout: "agente", allowed: [ETHICAL_MODEL], bridge: { abiertos: open } });
    const run = (model: string, sessionId = "cambia") => h.post("/runs", { sessionId, checkout: "agente", engine: "codex", model, prompt: "sigue" });
    const catalog = await (await h.app.request("/open-models", { headers: auth })).json();
    assert.deepEqual(catalog.models.map((m: { id: string; configured: boolean }) => [m.id, m.configured]), [["casa/otro", true]]);
    assert.equal((await run(model)).status, 202); await h.waitIdle("cambia");
    assert.equal((await run("casa/otro")).status, 202); await h.waitIdle("cambia");
    const rows = await h.traceRows();
    assert.equal(rows.filter(row => row.method === "thread/start").length, 1);
    assert.equal((rows.find(row => row.method === "thread/resume")!.params as { model: string }).model, "casa/otro");
    assert.equal((await (await h.app.request("/chats", { headers: auth })).json())[0].model, "casa/otro");
    assert.equal((await run("casa/no-existe")).status, 400);
    assert.equal((await run(ETHICAL_MODEL)).status, 409);
  });

  it("gives Ethical Hacker its expert and nothing else, without leaking the expert key", async t => {
    const KEY = "fs_synthetic_expert_key_000000", asked: { auth: string; body: string }[] = [];
    const expert = new Expert(KEY, (async (_url: unknown, init: RequestInit) => {
      asked.push({ auth: new Headers(init.headers).get("authorization")!, body: String(init.body) });
      return Response.json({ choices: [{ message: { content: "Falta comprobar el dueno." } }] });
    }) as typeof fetch);
    const h = await harness(t, { allowedCheckout: "agente", allowed: [ETHICAL_MODEL], bridge: { expert }, env: { DEEPSEEK_CIBERSAFE: KEY, GITHUB_ETHICAL_HACKER: "synthetic-limited" } });
    const http = createServer(getRequestListener(h.app.fetch)); await new Promise<void>(done => http.listen(0, "127.0.0.1", done)); t.after(() => { http.close(); });
    const port = process.env.CODE_BRIDGE_PORT; process.env.CODE_BRIDGE_PORT = String((http.address() as AddressInfo).port);
    t.after(() => { if (port === undefined) delete process.env.CODE_BRIDGE_PORT; else process.env.CODE_BRIDGE_PORT = port; });
    const response = await h.post("/runs", { sessionId: "etico", checkout: "agente", engine: "codex", model: ETHICAL_MODEL, prompt: 'CALL experto.preguntar {"pregunta":"mira esto: token=abcdef123456 de ana@ejemplo.com"}' });
    assert.equal(response.status, 202, await response.clone().text());
    await h.waitIdle("etico");
    const rows = await h.traceRows();
    assert.equal((rows.find(row => row.method === "thread/start")!.params as { model: string }).model, ETHICAL_HANDS);
    assert.match(JSON.stringify(rows.find(row => row.method === "mcp")), /Falta comprobar el dueno/);
    assert.equal(asked.length, 1); assert.equal(asked[0]!.auth, "Bearer " + KEY);
    assert.doesNotMatch(asked[0]!.body, /abcdef123456|ana@ejemplo/);
    for (const file of await allFiles(h.root)) assert.ok(!(await readFile(file, "utf8")).includes(KEY), file);
  });
});
