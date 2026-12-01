// Trusted local Computer entrypoint. No public API or enterprise credentials.
// Invoke via tsx in the persistent checkout. CLI arguments following --
// belong to the selected installed coding engine.
import { realpath, stat } from "node:fs/promises";
import { resolve, relative, isAbsolute } from "node:path";
import { CodeRunner, type CodeEngine } from "./runner.ts";
import { CodeJournal } from "./cognition/journal.ts";
import { CodeCognitiveSession } from "./cognition/session.ts";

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
  const abort = new AbortController();
  const stop = () => abort.abort();
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  try {
    const result = await new CodeRunner(session).run({
      engine: engine as CodeEngine, sessionId, cwd, args, signal: abort.signal,
      onOutput: (stream, chunk) => {
        if (stream === "stdout") process.stdout.write(chunk);
        else process.stderr.write(chunk);
      },
    });
    process.exitCode = result.cancelled ? 130 : result.code ?? 1;
  } finally {
    process.off("SIGINT", stop);
    process.off("SIGTERM", stop);
  }
}
main().catch(error => {
  process.stderr.write((error instanceof Error ? error.message : "CODE_RUN_FAILED") + "\n");
  process.exitCode = 1;
});
