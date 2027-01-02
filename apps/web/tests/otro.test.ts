// Los bloques que se apartan con el dedo: cuáles lo son, en qué orden quedan y qué sitios no se tocan.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { alFinal, esBloque } from "../src/lib/otro.ts";

const P = { ancho: 390, alto: 844 }, B = { ancho: 170, alto: 98, radio: 24, fondo: "rgb(255, 255, 255)", suelto: false };
test("una tarjeta es un bloque; un botón, un círculo o algo sin fondo, no", () => {
  assert.ok(esBloque(B, P)); assert.ok(esBloque({ ...B, ancho: 360, alto: 68, radio: 22 }, P));
  assert.ok(!esBloque({ ...B, alto: 48, radio: 24 }, P)); assert.ok(!esBloque({ ...B, alto: 62, radio: 99 }, P)); assert.ok(!esBloque({ ...B, ancho: 64 }, P));
  assert.ok(!esBloque({ ...B, fondo: "rgba(0, 0, 0, 0)" }, P)); assert.ok(!esBloque({ ...B, suelto: true }, P)); assert.ok(!esBloque({ ...B, alto: 2000 }, P));
});
test("el que se aparta va al final de su grupo y los títulos no se mueven", () => {
  assert.deepEqual(alFinal(["t1", "a", "b", "c", "t2", "d"], ["a", "b", "c"], "a"), ["t1", "b", "c", "a", "t2", "d"]);
  assert.deepEqual(alFinal(["a", "b"], ["a", "b"], "b"), ["a", "b"]);
});
test("conversaciones, juego y lo que ya tiene su gesto quedan fuera", () => {
  const s = readFileSync(new URL("../src/lib/otro.ts", import.meta.url), "utf8");
  for (const x of [".chat-ux-v2", ".ws-root", ".bl-mazo", ".pu-dock", "[data-juego]", "input"]) assert.ok(s.includes(x), x);
});
test("donde se elige un modelo o se ve el gasto, nada se aparta", () => {
  const s = readFileSync(new URL("../src/lib/otro.ts", import.meta.url), "utf8"), lista = (n: string) => s.match(new RegExp(`const ${n} = "(.*)";`))![1]!;
  assert.ok(lista("AJENO").includes(".settings-menu"));
  for (const x of ["[role='radio']", "[role='option']", "[aria-pressed]", "[role='radiogroup']"]) assert.ok(lista("ELIGE").includes(x), x);
  // Una tira que se pasa con el dedo manda sobre las tarjetas que lleva dentro.
  assert.match(s, /scrollWidth > el\.clientWidth \+ 4 && [^\n]+return null;/); assert.doesNotMatch(s, /scrollWidth > [^\n]+return hay;/);
});
