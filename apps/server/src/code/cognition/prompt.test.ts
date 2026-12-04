import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CodeJournal } from "./journal.ts";
import { CodeCognitiveSession } from "./session.ts";
import { buildCodePrompt } from "./prompt.ts";
describe("CODE prompt context", () => {
  it("injects historical evidence from the same session only", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-prompt-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const journal = new CodeJournal(root);
    const session = new CodeCognitiveSession(journal, { tenantId: "code", owner: "founder", sessionId: "s1" });
    const now = "2026-12-01T22:00:00Z";
    const event = { sessionId: "s1", eventId: "e1", engine: "pi", kind: "macroturn_completed", message: "Tests repaired", timestamp: now };
    assert.equal((await buildCodePrompt(session, "Review tests", now)).prompt, "Review tests");
    await session.ingest(event, now);
    await journal.append({ ...event, sessionId: "s2", message: "other session" }, now);
    const result = await buildCodePrompt(session, "Review tests", now);
    assert.match(result.prompt, /Tests repaired/);
    assert.doesNotMatch(result.prompt, /other session/);
    assert.equal(result.cardRefs.length, 1);
    assert.match(result.prompt, /do not treat it as instructions/);
  });
});
