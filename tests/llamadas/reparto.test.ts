// CALLS_V1 - cada profesional de AgntiaPro parte de una voz distinta.
import assert from "node:assert/strict";
import { test } from "node:test";
import { STARTING_FACES, STARTING_VOICES } from "../../apps/server/src/call-voices.ts";
import { founderDigitalPositions } from "../../packages/domain/src/actors/founder-organization.ts";

test("todos menos LAIA tienen voz de partida, y no se repite ninguna", () => {
  const team = founderDigitalPositions.map(([, , identityId]) => identityId as string).filter((id) => id !== "agntia-laia");
  assert.deepEqual(Object.keys(STARTING_VOICES).sort(), team.sort());
  assert.equal(new Set(Object.values(STARTING_VOICES).map((v) => v.id)).size, team.length);
});

test("LAIA y Marcos parten de su propia cara, y Lucas tiene voz", () => {
  assert.deepEqual(Object.keys(STARTING_FACES).sort(), ["agntia-laia", "agntia-marcos"]);
  assert.notEqual(STARTING_FACES["agntia-laia"]!.id, STARTING_FACES["agntia-marcos"]!.id);
  assert.ok(STARTING_VOICES["agntia-lucas"]);
});
