import assert from "node:assert/strict";
import { test } from "node:test";
import { selectEnrollmentRoster } from "../scripts/lib/pmv-enrollment-roster.ts";

const roster = [
  {folder:"laia", personaId:"agntia-laia"},
  {folder:"ana-publicista", personaId:"agntia-ana-publicista"},
  {folder:"carla", personaId:"agntia-carla"},
];
test("selects only the two missing employees in roster order", () => {
  assert.deepEqual(selectEnrollmentRoster(roster, ["agntia-carla", "ana-publicista"]), roster.slice(1));
});
test("defaults to the complete roster without mutating it", () => {
  const result = selectEnrollmentRoster(roster);
  assert.deepEqual(result, roster);
  assert.notEqual(result, roster);
});
test("rejects unknown, empty and duplicate selections", () => {
  for (const invalid of [[], [""], ["intruso"], ["carla", "agntia-carla"]]) {
    assert.throws(() => selectEnrollmentRoster(roster, invalid));
  }
});
