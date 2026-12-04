import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { replayCodeOutput } from "../output.ts";
const runId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
describe("CODE output replay", () => {
  it("replays by cursor and ignores an incomplete tail", async t => {
    const root = await mkdtemp(join(tmpdir(), "code-output-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    await mkdir(join(root, "s1"));
    const rows = [1,2,3].map(seq => JSON.stringify({ seq, stream: "stdout", data: Buffer.from(String(seq)).toString("base64") }));
    await writeFile(join(root, "s1", runId + ".jsonl"), rows.join("\n") + "\n{");
    const first = await replayCodeOutput(root, "s1", runId, 0, 2);
    assert.deepEqual(first.records.map(r => r.seq), [1,2]);
    assert.equal(first.more, true);
    const second = await replayCodeOutput(root, "s1", runId, first.next);
    assert.deepEqual(second.records.map(r => r.seq), [3]);
    assert.equal(second.more, false);
  });
  it("rejects traversal and invalid cursors", async () => {
    await assert.rejects(replayCodeOutput("/tmp", "../other", runId), /INVALID_CODE_OUTPUT_CURSOR/);
    await assert.rejects(replayCodeOutput("/tmp", "s1", runId, -1), /INVALID_CODE_OUTPUT_CURSOR/);
  });
});
