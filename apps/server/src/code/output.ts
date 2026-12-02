// Replay only complete persisted records; a concurrent writer may have a partial tail.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
const record = z.strictObject({
  seq: z.number().int().positive(),
  stream: z.enum(["stdout", "stderr"]),
  data: z.string().max(512 * 1024),
});
export async function replayCodeOutput(root: string, sessionId: string, runId: string, after = 0, limit = 100) {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(sessionId) ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(runId) ||
      !Number.isSafeInteger(after) || after < 0 ||
      !Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw Error("INVALID_CODE_OUTPUT_CURSOR");
  const raw = await readFile(join(root, sessionId, runId + ".jsonl"), "utf8");
  if (Buffer.byteLength(raw) > 64 * 1024 * 1024) throw Error("CODE_OUTPUT_LIMIT");
  const lines = raw.split("\n");
  lines.pop(); // ignore an incomplete final line, including empty trailing line
  const records: z.infer<typeof record>[] = [];
  let previous = 0;
  let more = false;
  for (const line of lines) {
    const row = record.parse(JSON.parse(line));
    if (row.seq !== previous + 1) throw Error("CODE_OUTPUT_SEQUENCE");
    previous = row.seq;
    if (row.seq <= after) continue;
    if (records.length === limit) { more = true; break; }
    records.push(row);
  }
  return { records, next: records.at(-1)?.seq ?? after, more };
}
