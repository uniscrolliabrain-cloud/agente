// Runs the real CLI process against fake engine binaries: the checkout, the
// writer lease, the journal, the output store and the native binding are all real.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm, chmod, stat, readdir } from "node:fs/promises";
import { realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./cli.ts", import.meta.url));
const repository = fileURLToPath(new URL("../../../../", import.meta.url));
const piId = "01a23434-4b91-73c3-9b4c-06144a6d1d77";
const opencodeId = "ses_dcbcbbd51ffefpl6krSSpH5Ex8";

interface Run { code: number | null; stdout: string; stderr: string }

function start(engine: string, args: string[], env: Record<string, string>) {
  const child = spawn(process.execPath, ["--import", "tsx", cli, engine, "s1", env.CODE_TEST_CHECKOUT, "--", ...args], {
    cwd: repository, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"], detached: true,
  });
  let stdout = "", stderr = "";
  child.stdout!.on("data", chunk => { stdout += chunk; });
  child.stderr!.on("data", chunk => { stderr += chunk; });
  const done = new Promise<Run>(resolve => child.once("close", code => resolve({ code, stdout, stderr })));
  return { child, done };
}

function execute(engine: string, args: string[], env: Record<string, string>) {
  return start(engine, args, env).done;
}

describe("native continuity through the real CLI", () => {
  it("resumes the conversation recorded for this session and checkout", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-cli-"));
    const repos = join(root, "repos"), checkout = join(repos, "agente"), bin = join(root, "bin");
    const state = join(root, "state"), logs = join(root, "args");
    try {
      for (const directory of [checkout, bin, logs]) await mkdir(directory, { recursive: true });
      const engineBinary = join(bin, "pi");
      await writeFile(engineBinary, [
        "#!/bin/sh",
        'printf "%s\\n" "$@" >> "$CODE_TEST_ARGS"',
        `printf '{"type":"agent_start"}\\n'`,
        `printf '{"type":"session","id":"${piId}"}\\n'`,
        `printf '{"type":"text","text":"ok"}\\n'`,
        "exit 0",
        "",
      ].join("\n"), { mode: 0o755 });
      await chmod(engineBinary, 0o755);
      const env = {
        CODE_STATE_ROOT: state, CODE_REPOS_ROOT: repos, CODE_TEST_CHECKOUT: checkout,
        CODE_TEST_ARGS: join(logs, "pi.log"), PATH: bin + ":" + (process.env.PATH ?? ""),
      };
      const args = ["--mode", "json", "-p", "--provider", "openrouter", "--model", "vendor/model", "--code-context", "primera instrucción"];
      const first = await execute("pi", args, env);
      assert.equal(first.code, 0, first.stderr);
      const firstArgs = (await readFile(join(logs, "pi.log"), "utf8")).trim().split("\n");
      assert.equal(firstArgs.some(a => a === "--session-id"), false, "the first run must not resume anything");
      assert.equal(firstArgs.join("\n").includes("primera instrucción"), true);
      const binding = JSON.parse(await readFile(join(state, "sessions", "s1", "native.json"), "utf8"));
      assert.deepEqual(binding, {
        sessionId: "s1", engine: "pi", checkout: await realpath(checkout), nativeId: piId, updatedAt: binding.updatedAt,
      });

      const second = await execute("pi", ["--mode", "json", "-p", "--provider", "openrouter", "--model", "vendor/model", "--code-context", "sigue"], env);
      assert.equal(second.code, 0, second.stderr);
      const secondArgs = (await readFile(join(logs, "pi.log"), "utf8")).trim().split("\n").slice(firstArgs.length);
      // Only the second invocation carries the resume flag, and only for this id.
      assert.deepEqual(secondArgs.slice(0, 2), ["--session-id", piId]);
      assert.equal(secondArgs.join("\n").includes("sigue"), true);
      await assert.rejects(stat(join(state, "writer.lock")), /ENOENT/, "the lease is released when the run ends");
      const runs = await readdir(join(state, "output", "s1"));
      assert.equal(runs.filter(file => file.endsWith(".jsonl")).length, 2, "each run keeps its own output file");
      const path = join(state, "sessions", "s1", "native.json");
      const log = await readFile(env.CODE_TEST_ARGS, "utf8");
      for (const invalid of ["{", JSON.stringify({...binding,sessionId:"other"}), JSON.stringify({...binding,checkout:"/other"})]) {
        await writeFile(path,invalid);
        const denied = await execute("pi", args, env);
        assert.notEqual(denied.code,0);
        assert.equal(await readFile(env.CODE_TEST_ARGS,"utf8"),log);
        assert.equal(await readFile(path,"utf8"),invalid);
        await assert.rejects(stat(join(state,"writer.lock")), /ENOENT/);
      }
    } finally { await rm(root, { recursive: true, force: true }); }
  });

  it("keeps opencode's subcommand first when resuming", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-cli-"));
    const repos = join(root, "repos"), checkout = join(repos, "agente"), bin = join(root, "bin");
    const state = join(root, "state"), log = join(root, "opencode.args");
    try {
      for (const directory of [checkout, bin]) await mkdir(directory, { recursive: true });
      const engineBinary = join(bin, "opencode");
      await writeFile(engineBinary, [
        "#!/bin/sh",
        'printf "%s\\n" "$@" >> "$CODE_TEST_ARGS"',
        `printf '{"type":"step_start","sessionID":"${opencodeId}"}\\n'`,
        "exit 0",
        "",
      ].join("\n"), { mode: 0o755 });
      await chmod(engineBinary, 0o755);
      const env = {
        CODE_STATE_ROOT: state, CODE_REPOS_ROOT: repos, CODE_TEST_CHECKOUT: checkout,
        CODE_TEST_ARGS: log, PATH: bin + ":" + (process.env.PATH ?? ""),
      };
      const args = ["run", "--format", "json", "--model", "openrouter/vendor/model", "--code-context", "primera"];
      assert.equal((await execute("opencode", args, env)).code, 0);
      assert.equal((await execute("opencode", [...args.slice(0, -2), "--code-context", "sigue"], env)).code, 0);
      const lines = (await readFile(log, "utf8")).trim().split("\n");
      // Args are logged one per line; the second invocation starts at its `run`.
      const resumed = lines.slice(lines.indexOf("run", 1));
      assert.deepEqual(resumed.slice(0, 3), ["run", "--session", opencodeId]);
      assert.equal(resumed.join("\n").includes("sigue"), true);
    } finally { await rm(root, { recursive: true, force: true }); }
  });

  it("cancels a long engine run, releases the lease and keeps the journal", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-cli-"));
    const repos = join(root, "repos"), checkout = join(repos, "agente"), bin = join(root, "bin");
    const state = join(root, "state");
    try {
      for (const directory of [checkout, bin]) await mkdir(directory, { recursive: true });
      const engineBinary = join(bin, "pi");
      await writeFile(engineBinary, [
        "#!/bin/sh",
        "trap 'exit 143' TERM",
        `printf '{"type":"session","id":"${piId}"}\\n'`,
        "sleep 30",
        "",
      ].join("\n"), { mode: 0o755 });
      await chmod(engineBinary, 0o755);
      const env = {
        CODE_STATE_ROOT: state, CODE_REPOS_ROOT: repos, CODE_TEST_CHECKOUT: checkout,
        PATH: bin + ":" + (process.env.PATH ?? ""),
      };
      const run = start("pi", ["--mode", "json", "-p", "--provider", "openrouter", "--model", "vendor/model", "--code-context", "largo"], env);
      await new Promise(resolve => setTimeout(resolve, 1200));
      assert.equal((await stat(join(state, "writer.lock"))).size > 0, true, "the lease must exist while running");
      run.child.kill("SIGTERM");
      const result = await run.done;
      assert.equal(result.code, 130, result.stderr);
      await assert.rejects(stat(join(state, "writer.lock")), /ENOENT/);
      const runs = (await readdir(join(state, "output", "s1"))).filter(file => file.endsWith(".jsonl"));
      assert.equal(runs.length, 1, "the cancelled run still has a persisted output file");
      assert.equal((await stat(join(state, "output", "s1", runs[0]!))).size > 0, true);
    } finally { await rm(root, { recursive: true, force: true }); }
  });
});
