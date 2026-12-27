// Comprueba que la voz de un personaje colada por el micrófono no se toma por tuya.
import assert from "node:assert/strict";
import test from "node:test";
import { esEco } from "../src/workspaces/world-studio-v1/live/voices.ts";

test("lo que dice el personaje no se cuela como tuyo; lo tuyo sí pasa", () => {
  assert.equal(esEco("hay un nido hay dragones", "Hay un nido. Hay dragones. Tú llevas el tuyo."), true);
  assert.equal(esEco("prefiero ir a la granja", "Hay un nido. Hay dragones."), false);
  assert.equal(esEco("", "Hola"), false);
});
