import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CodeJournal } from "./journal.ts";
const now = "2026-12-01T22:00:00Z";
const event = { sessionId: "s1", eventId: "e1", engine: "pi", kind: "failed", message: "test failed", timestamp: now };
let root: string;
beforeEach(async () => { root = await mkdtemp(join(tmpdir(), "code-journal-")); });
afterEach(async () => { await rm(root, { recursive: true, force: true }); });
describe("CODE journal", () => {
  it("persists notices and acknowledgements across instances", async () => {
    const j = new CodeJournal(root);
    const result = await j.append(event, now);
    expect(result.inserted).toBe(true);
    const reopened = new CodeJournal(root);
    expect(await reopened.pendingNotices("s1")).toEqual([result.notice]);
    expect(await reopened.pendingNotices("s2")).toEqual([]);
    await reopened.acknowledge("s1", result.notice!.id);
    expect(await new CodeJournal(root).pendingNotices("s1")).toEqual([]);
  });
  it("deduplicates concurrent inserts and rejects conflicting IDs", async () => {
    const j = new CodeJournal(root);
    const results = await Promise.all([j.append(event, now), j.append(event, now)]);
    expect(results.filter(r => r.inserted)).toHaveLength(1);
    await expect(j.append({ ...event, message: "different" }, now)).rejects.toThrow("CODE_EVENT_ID_CONFLICT");
  });
  it("stores progress without notifying and refuses cross-session ack", async () => {
    const j = new CodeJournal(root);
    await j.append({ ...event, eventId: "progress", kind: "progress" }, now);
    expect(await j.pendingNotices("s1")).toEqual([]);
    const result = await j.append(event, now);
    await expect(j.acknowledge("s2", result.notice!.id)).rejects.toThrow("INVALID_CODE_NOTICE_ID");
  });
});
