import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CodeJournal } from "./journal.ts";
const now = "2026-12-01T22:00:00Z";
const event = { sessionId: "s1", eventId: "e1", engine: "pi", kind: "failed", message: "test failed", timestamp: now };
describe("CODE journal", () => {
  it("persists notices and acknowledgements across instances", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-journal-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const result = await new CodeJournal(root).append(event, now);
    assert.equal(result.inserted, true);
    const reopened = new CodeJournal(root);
    assert.deepEqual(await reopened.pendingNotices("s1"), [result.notice]);
    assert.deepEqual(await reopened.pendingNotices("s2"), []);
    await reopened.acknowledge("s1", result.notice!.id);
    assert.deepEqual(await new CodeJournal(root).pendingNotices("s1"), []);
  });
  it("deduplicates concurrent inserts and rejects conflicting IDs", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-journal-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const j = new CodeJournal(root);
    const results = await Promise.all([j.append(event, now), j.append(event, now)]);
    assert.equal(results.filter(r => r.inserted).length, 1);
    await assert.rejects(j.append({ ...event, message: "different" }, now), /CODE_EVENT_ID_CONFLICT/);
  });
  it("stores progress silently and refuses cross-session ack", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-journal-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const j = new CodeJournal(root);
    await j.append({ ...event, eventId: "progress", kind: "progress" }, now);
    assert.deepEqual(await j.pendingNotices("s1"), []);
    const result = await j.append(event, now);
    await assert.rejects(j.acknowledge("s2", result.notice!.id), /INVALID_CODE_NOTICE_ID/);
  });
});
