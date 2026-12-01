import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CodeRunner } from "../runner.ts";
import { CodeJournal } from "./journal.ts";
import { CodeCognitiveSession } from "./session.ts";

describe("CODE process integration", () => {
  it("streams a real local process and records its outcome", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-runner-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const journal = new CodeJournal(root);
    const session = new CodeCognitiveSession(journal, { tenantId: "code", owner: "founder", sessionId: "s1" });
    const runner = new CodeRunner(session, { pi: process.execPath, opencode: process.execPath });
    let text = "";
    const result = await runner.run({ sessionId: "s1", engine: "pi", cwd: root,
      args: ["-e", "console.log('hello')"], onOutput: (_, chunk) => { text += chunk.toString(); } });
    assert.equal(result.code, 0);
    assert.match(text, /hello/);
    assert.equal((await journal.eventsFor("s1")).length, 2);
    assert.deepEqual(await session.pendingNotices(), []);
  });
  it("records nonzero exit as intervention", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-runner-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const session = new CodeCognitiveSession(new CodeJournal(root), { tenantId: "code", owner: "founder", sessionId: "s1" });
    const runner = new CodeRunner(session, { pi: process.execPath, opencode: process.execPath });
    assert.equal((await runner.run({ sessionId: "s1", engine: "opencode", cwd: root, args: ["-e", "process.exit(3)"] })).code, 3);
    assert.equal((await session.pendingNotices())[0]?.level, "intervention");
  });
});
