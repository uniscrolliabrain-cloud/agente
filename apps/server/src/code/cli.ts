// Trusted local Computer entrypoint. No public API or enterprise credentials.
// Invoke via tsx in the persistent checkout. CLI arguments following --
// belong to the selected installed coding engine.
import { realpath, stat, mkdir, open, unlink } from "node:fs/promises";
import { resolve, relative, isAbsolute, join } from "node:path";
import { CodeRunner, type CodeEngine } from "./runner.ts";
import { CodeJournal } from "./cognition/journal.ts";
import { CodeCognitiveSession } from "./cognition/session.ts";
import { buildCodePrompt } from "./cognition/prompt.ts";
import { bindCodeSession } from "./continuity.ts";

async function main() {
  const [engine, sessionId, checkout, separator, ...args] = process.argv.slice(2);
  if ((engine !== "pi" && engine !== "opencode") || !sessionId ||
      !/^[a-zA-Z0-9_-]{1,80}$/.test(sessionId) || !checkout || separator !== "--" || !args.length) {
    throw Error("Usage: code-pmv <pi|opencode> <session-id> <checkout> -- <engine arguments>");
  }
  if (process.getuid?.() === 0) throw Error("CODE_REQUIRES_UNPRIVILEGED_USER");
  const repos = await realpath("/workspace/repos");
  const cwd = await realpath(resolve(checkout));
  const rel = relative(repos, cwd);
  if (!rel || rel === ".." || rel.startsWith("../") || isAbsolute(rel) || !(await stat(cwd)).isDirectory()) {
    throw Error("CODE_CHECKOUT_OUTSIDE_WORKSPACE");
  }
  const session = new CodeCognitiveSession(new CodeJournal("/workspace/home/.code-pmv"),
    { tenantId: "code", owner: "founder", sessionId });
  // A single machine-wide writer lease. A crash leaves the lease in place:
  // inspect running processes before manually removing it; never auto-steal.
  const stateRoot = "/workspace/home/.code-pmv";
  await mkdir(stateRoot, { recursive: true, mode: 0o700 });
  const leasePath = join(stateRoot, "writer.lock");
  const lease = await open(leasePath, "wx", 0o600).catch(error => {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") throw Error("CODE_WRITER_LEASE_HELD");
    throw error;
  });
  const abort = new AbortController();
  const stop = () => abort.abort();
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  try {
    await lease.writeFile(JSON.stringify({ pid: process.pid, sessionId, engine, cwd }));
    await lease.sync();
    await bindCodeSession(stateRoot, { sessionId, engine, checkout: cwd });
    // Explicit opt-in marker: replace exactly one prompt argument with recovered context.
    const marker = args.indexOf("--code-context");
    let engineArgs = args;
    if (marker !== -1) {
      if (marker !== args.length - 2 || args.lastIndexOf("--code-context") !== marker) throw Error("CODE_CONTEXT_REQUIRES_FINAL_PROMPT");
      const built = await buildCodePrompt(session, args[marker + 1]!, new Date().toISOString());
      engineArgs = [...args.slice(0, marker), built.prompt];
    }
    const result = await new CodeRunner(session).run({
      engine: engine as CodeEngine, sessionId, cwd, args: engineArgs, signal: abort.signal,
      outputRoot: join(stateRoot, "output", sessionId),
      onOutput: (stream, chunk) => {
        if (stream === "stdout") process.stdout.write(chunk);
        else process.stderr.write(chunk);
      },
    });
    process.exitCode = result.cancelled ? 130 : result.code ?? 1;
  } finally {
    process.off("SIGINT", stop);
    process.off("SIGTERM", stop);
    await lease.close();
    await unlink(leasePath);
  }
}
main().catch(error => {
  process.stderr.write((error instanceof Error ? error.message : "CODE_RUN_FAILED") + "\n");
  process.exitCode = 1;
});
