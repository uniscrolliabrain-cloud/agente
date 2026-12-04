import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CodeJournal } from "./journal.ts";
import { CodeCognitiveSession } from "./session.ts";

const now = "2026-12-01T22:00:00Z";
const scope = { tenantId: "code", owner: "founder", sessionId: "s1" };
const event = { sessionId: "s1", eventId: "e1", engine: "pi", kind: "macroturn_completed", message: "Tests repaired", timestamp: now };

describe("CODE cognitive session", () => {
  it("recovers execution evidence as context after restart", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-session-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    await new CodeCognitiveSession(new CodeJournal(root), scope).ingest(event, now);
    const reopened = new CodeCognitiveSession(new CodeJournal(root), scope);
    assert.match((await reopened.context("Tests", now)).block, /Tests repaired/);
    assert.deepEqual(await reopened.pendingNotices(), []);
  });
  it("isolates sessions and routes failures to intervention", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-session-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const journal = new CodeJournal(root);
    const session = new CodeCognitiveSession(journal, scope);
    await assert.rejects(session.ingest({ ...event, sessionId: "s2" }, now), /CODE_SESSION_SCOPE_MISMATCH/);
    await session.ingest({ ...event, kind: "failed" }, now);
    assert.equal((await session.pendingNotices())[0]?.level, "intervention");
    const other = new CodeCognitiveSession(journal, { ...scope, sessionId: "s2" });
    assert.equal((await other.context("Tests", now)).block, "");
  });
});
