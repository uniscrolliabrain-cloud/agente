// El archivo de casos es el mismo en el motor y en el puente.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";
import { cutSegment, planLength, projectSubtitles, toOutput, toSource, type TimingPlan } from "./video-timing.ts";

interface Case { name: string; plan: TimingPlan; length: number;
  to_output: { asset_id: string; second: number; expect: number[] }[];
  to_source: { second: number; expect: null | { index: number; asset_id: string; source_time: number; audio_id: string | null; audio_time: number | null } }[] }
const cases = JSON.parse(readFileSync(new URL("./video-timing.cases.json", import.meta.url), "utf8")) as { cases: Case[]; cut: any[]; subtitles: any[] };
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6;

it("el cálculo de tiempo da igual en TypeScript y en Python con los mismos casos", () => {
  assert(cases.cases.length >= 4);
  for (const item of cases.cases) {
    assert(close(planLength(item.plan), item.length), item.name);
    for (const point of item.to_output) {
      const got = toOutput(item.plan, point.asset_id, point.second);
      assert.equal(got.length, point.expect.length, `${item.name}: ${point.asset_id}@${point.second}`);
      got.forEach((value, index) => assert(close(value, point.expect[index]!), item.name));
    }
    for (const point of item.to_source) {
      const got = toSource(item.plan, point.second), expected = point.expect;
      if (expected === null) { assert.equal(got, null, item.name); continue; }
      assert(got, item.name);
      assert.deepEqual([got.index, got.asset_id, got.audio_id], [expected.index, expected.asset_id, expected.audio_id], item.name);
      assert(close(got.source_time, expected.source_time), item.name);
      if (expected.audio_time === null) assert.equal(got.audio_time, null); else assert(close(got.audio_time!, expected.audio_time), item.name);
    }
  }
});
it("partir un corte y colocar subtítulos da igual que en el motor", () => {
  for (const item of cases.cut) assert.deepEqual(cutSegment(item.segment, item.left, item.right), item.expect);
  const tidy = (value: unknown) => JSON.parse(JSON.stringify(value), (_key, inner) => typeof inner === "number" ? Math.round(inner * 1e6) / 1e6 : inner);
  for (const item of cases.subtitles) assert.deepEqual(tidy(projectSubtitles(item.plan, item.subtitles)), item.expect);
});
