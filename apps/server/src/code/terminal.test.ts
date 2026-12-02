// Real tmux session through the real terminal adapter, plus the bridge's mutual
// exclusion between the founder terminal and the coding engines.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeTerminal, openTerminal, terminalExists, terminalInput, terminalSnapshot } from "./terminal.ts";
import { createCodeBridge } from "./bridge.ts";

const run = promisify(execFile);
const available = await run("tmux", ["-V"]).then(() => true).catch(() => false);
const token = "test-token-not-a-real-secret-0123456789";
const auth = { Authorization: "Bearer " + token, "Content-Type": "application/json" };

describe("founder terminal and mutual exclusion", { skip: available ? false : "tmux is not installed" }, () => {
  it("opens, types, snapshots and closes one persistent session", async () => {
    const root = await mkdtemp(join(tmpdir(), "code-terminal-"));
    try {
      await mkdir(join(root, "repos", "agente"), { recursive: true });
      process.env.CODE_REPOS_ROOT = join(root, "repos");
      process.env.CODE_STATE_ROOT = join(root, "state");
      process.env.CODE_TMUX_SOCKET = "code-test-" + process.pid;
      await mkdir(join(root, "state"), { recursive: true });
      assert.equal(await terminalExists(), false);
      assert.equal(await openTerminal("agente"), true);
      assert.equal(await terminalExists(), true);
      await terminalInput("echo CODE_TMUX_OK", "Enter");
      await new Promise(resolve => setTimeout(resolve, 600));
      assert.match((await terminalSnapshot()).output, /CODE_TMUX_OK/);

      // A second engine launch must be refused while the terminal is open.
      const saved = process.env.OPENROUTER_API_KEY;
      process.env.OPENROUTER_API_KEY = "synthetic-not-a-real-key";
      try {
        const app = createCodeBridge(token, { pi: "vendor/model-a", opencode: "vendor/model-b" });
        const response = await app.request("/runs", {
          method: "POST", headers: auth,
          body: JSON.stringify({ sessionId: "s1", checkout: "agente", engine: "pi", prompt: "hola" }),
        });
        assert.equal(response.status, 409);
        assert.equal((await response.json() as { error: string }).error, "terminal_open");
      } finally {
        if (saved === undefined) delete process.env.OPENROUTER_API_KEY;
        else process.env.OPENROUTER_API_KEY = saved;
      }

      await closeTerminal();
      assert.equal(await terminalExists(), false);
    } finally {
      await closeTerminal().catch(() => undefined);
      await rm(root, { recursive: true, force: true });
    }
  });
});
