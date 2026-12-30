// Comprueba que la voz de un personaje colada por el micrófono no se toma por tuya.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { muestras } from "../src/lib/pcm.ts";
import { esEco } from "../src/workspaces/world-studio-v1/live/voices.ts";

test("lo que dice el personaje no se cuela como tuyo; lo tuyo sí pasa", () => {
  assert.equal(esEco("hay un nido hay dragones", "Hay un nido. Hay dragones. Tú llevas el tuyo."), true);
  assert.equal(esEco("prefiero ir a la granja", "Hay un nido. Hay dragones."), false);
  assert.equal(esEco("", "Hola"), false);
});

test("una muestra partida por la red se junta: la voz no se corta ni se vuelve ruido", () => {
  const join = muestras(), out: number[] = [];
  for (const part of [[1], [2, 3], [4, 5, 6], []]) { const whole = join(Uint8Array.from(part)); if (whole) { assert.equal(whole.length % 2, 0); out.push(...whole); } }
  assert.deepEqual(out, [1, 2, 3, 4, 5, 6]);
});
test("los botones de jugar son los de siempre", () => {
  const de = (f: string) => readFileSync(new URL(`../src/workspaces/world-studio-v1/${f}`, import.meta.url), "utf8"), mandos = de("PlayMode.tsx"), juego = de("live/GranMundo.tsx");
  for (const x of ["ws-exit", "Hablar por el micrófono", "Escribir un mensaje", "Usar o saltar"]) assert.ok(mandos.includes(x), x);
  // CORTINAS_V1: las barras fijas pasan a ser dos ruedas, pero cada botón sigue siendo el que se mantiene y se desliza.
  for (const x of ["<Cortinas", "MorphingToolButton", 'exitLabel="Construir"']) assert.ok(juego.includes(x), x);
});
