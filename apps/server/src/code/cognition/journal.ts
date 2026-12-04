// Founder-only CODE journal. Independent of enterprise persistence.
// One immutable record per normalized event; publication is atomic on a local filesystem.
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, writeFile, link, unlink } from "node:fs/promises";
import { join } from "node:path";
import { codeProgressSchema, observeCodeProgress, type CodeProgress, type CodeNotice } from "./observer.ts";

type RecordEntry = { event: CodeProgress; notice?: CodeNotice };
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const keyOf = (e: CodeProgress) => digest(JSON.stringify([e.sessionId, e.eventId]));
const isMissing = (e: unknown) => (e as NodeJS.ErrnoException)?.code === "ENOENT";

export class CodeJournal {
  constructor(private readonly root: string) {}

  private async publish(directory: string, key: string, body: string): Promise<boolean> {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const target = join(directory, key + ".json");
    const tmp = join(directory, "." + randomUUID() + ".tmp");
    try {
      await writeFile(tmp, body, { flag: "wx", mode: 0o600, flush: true });
      try {
        await link(tmp, target);
        return true;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
        return false;
      }
    } finally {
      await unlink(tmp).catch(e => { if (!isMissing(e)) throw e; });
    }
  }

  async append(raw: unknown, now: string): Promise<{ inserted: boolean; notice?: CodeNotice }> {
    const event = codeProgressSchema.parse(raw);
    const notice = observeCodeProgress(event, now);
    const record: RecordEntry = { event, ...(notice ? { notice } : {}) };
    const directory = join(this.root, "events");
    const key = keyOf(event);
    const body = JSON.stringify(record);
    const inserted = await this.publish(directory, key, body);
    if (!inserted && await readFile(join(directory, key + ".json"), "utf8") !== body) {
      throw Error("CODE_EVENT_ID_CONFLICT");
    }
    return { inserted, notice };
  }

  async eventsFor(sessionId: string): Promise<CodeProgress[]> {
    const directory = join(this.root, "events");
    const files = await readdir(directory).catch(e => {
      if (isMissing(e)) return [];
      throw e;
    });
    const events: CodeProgress[] = [];
    for (const file of files.filter(f => /^[a-f0-9]{64}\.json$/.test(f))) {
      const row = JSON.parse(await readFile(join(directory, file), "utf8")) as RecordEntry;
      const event = codeProgressSchema.parse(row.event);
      if (event.sessionId === sessionId) events.push(event);
    }
    return events.sort((a,b) => Date.parse(a.timestamp) - Date.parse(b.timestamp) || a.eventId.localeCompare(b.eventId));
  }

  async pendingNotices(sessionId: string): Promise<CodeNotice[]> {
    const directory = join(this.root, "events");
    const files = await readdir(directory).catch(e => {
      if (isMissing(e)) return [];
      throw e;
    });
    const notices: CodeNotice[] = [];
    for (const file of files.filter(f => /^[a-f0-9]{64}\.json$/.test(f)).sort()) {
      const row = JSON.parse(await readFile(join(directory, file), "utf8")) as RecordEntry;
      if (row.event.sessionId !== sessionId || !row.notice) continue;
      const acknowledged = await readFile(join(this.root, "acks", digest(row.notice.id) + ".json"), "utf8")
        .then(() => true).catch(e => { if (isMissing(e)) return false; throw e; });
      if (!acknowledged) notices.push(row.notice);
    }
    return notices;
  }

  async acknowledge(sessionId: string, noticeId: string): Promise<void> {
    const parsed: unknown = JSON.parse(noticeId);
    if (!Array.isArray(parsed) || parsed.length !== 2 || parsed[0] !== sessionId ||
        typeof parsed[1] !== "string" || JSON.stringify(parsed) !== noticeId) {
      throw Error("INVALID_CODE_NOTICE_ID");
    }
    const key = digest(noticeId);
    const row = JSON.parse(await readFile(join(this.root, "events", key + ".json"), "utf8")) as RecordEntry;
    if (row.notice?.id !== noticeId || row.event.sessionId !== sessionId) throw Error("CODE_NOTICE_NOT_FOUND");
    await this.publish(join(this.root, "acks"), key, JSON.stringify({ noticeId }));
  }
}
