// Read-only founder CLI for inspecting persisted CODE evidence on Computer.
import { CodeJournal } from "./cognition/journal.ts";
import { CodeCognitiveSession } from "./cognition/session.ts";
async function main() {
  const [sessionId, action, ...args] = process.argv.slice(2);
  if (!sessionId || !/^[a-zA-Z0-9_-]{1,80}$/.test(sessionId) ||
      !["events", "notices", "context", "ack"].includes(action ?? "")) {
    throw Error("Usage: code:inspect <session-id> <events|notices|context|ack> [query or notice-id]");
  }
  if (process.getuid?.() === 0) throw Error("CODE_REQUIRES_UNPRIVILEGED_USER");
  const journal = new CodeJournal("/workspace/home/.code-pmv");
  const session = new CodeCognitiveSession(journal, { tenantId: "code", owner: "founder", sessionId });
  if (action === "ack") {
    if (args.length !== 1) throw Error("CODE_NOTICE_ID_REQUIRED");
    await session.acknowledge(args[0]!);
    process.stdout.write(JSON.stringify({ acknowledged: args[0] }) + "\n");
    return;
  }
  const result = action === "events" ? await journal.eventsFor(sessionId) :
    action === "notices" ? await session.pendingNotices() :
    await session.context(args.join(" ").slice(0, 500), new Date().toISOString());
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}
main().catch(error => {
  process.stderr.write((error instanceof Error ? error.message : "CODE_INSPECT_FAILED") + "\n");
  process.exitCode = 1;
});
