// Pruebas de la música bajita de las llamadas: qué pone el DJ, cuánto baja y qué recuerda.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Banda, conMarcha, cuantoPega, gustoDe } from "../src/dj/banda";
import { MAQUETAS } from "../../../packages/domain/src/dj/prueba";
import { gustoDeFondo, leeGustos, volumen } from "../src/juego/musica-fondo";

test("de fondo, movida y tranquila piden cosas distintas, y siempre hay una de la casa que le va", () => {
  const gana = (movida: boolean) => { const x = gustoDeFondo(movida); return [...MAQUETAS].sort((a, b) => cuantoPega({ ...b, casa: true }, x) - cuantoPega({ ...a, casa: true }, x))[0]!; };
  assert.ok(gana(true).energia >= 7); assert.equal(gana(false).aire, "calma"); assert.ok(cuantoPega({ ...gana(true), casa: false }, gustoDeFondo(true)) > cuantoPega({ ...gana(true), casa: true }, gustoDeFondo(true)), "las tuyas, por delante");
});
test("jugando, con marcha, el prado pide una canción con energía; si se habla con calma, no", () => {
  const aqui = { sitio: "Prado", detalle: "", hora: 12, mision: null, vuela: false, fiesta: 900, charla: "" }, x = conMarcha(gustoDe(aqui));
  const gana = [...MAQUETAS].sort((a, b) => cuantoPega({ ...b, casa: true }, x) - cuantoPega({ ...a, casa: true }, x))[0]!;
  assert.ok(gana.energia >= 7, gana.nombre); const calma = gustoDe({ ...aqui, charla: "estoy triste" }); assert.equal(conMarcha(calma), calma);
});
test("la música baja a menos de la mitad cuando alguien habla y a cero no suena", () => {
  assert.ok(volumen(50, true) < volumen(50, false) / 2); assert.equal(volumen(0, false), 0);
});
test("sin nada guardado, o con algo roto, empieza puesta, movida y bajita", () => {
  const antes = globalThis.localStorage; let hay: string | null = null;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: () => hay } });
  try {
    for (hay of [null, "{", '{"vol":900,"on":"si"}']) { const g = leeGustos(); assert.equal(g.on, true); assert.equal(g.vol, 50); assert.equal(g.movida, true); }
    hay = '{"on":false,"vol":20,"cual":"x","movida":false}'; assert.deepEqual(leeGustos(), { on: false, vol: 20, movida: false, estilo: "" }, "lo guardado de antes sigue valiendo");
  } finally { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: antes }); }
});
test("«otra» en el juego espera a que la siguiente esté lista, y cambiar a tranquila trae una nueva antes de entrar", () => {
  const p = { setTargetAtTime() {}, value: 0 }, nodo = () => ({ type: "", frequency: p, gain: p, connect() {}, disconnect() {} }), hace: string[] = []; let lista = false;
  const dj = { activo: true, mezclando: false, empieza() {}, cambia: () => true, recarga() { hace.push("trae"); return true; }, salta() { if (lista) hace.push("entra"); return lista; } };
  const b = new Banda({ mesa: { ctx: { currentTime: 0, createBiquadFilter: nodo, createGain: nodo }, estado: {} }, gusto: null, temas: [], sonando: null, dj } as never, () => 0), m = { sitio: "Prado", detalle: "", hora: 12, mision: null, vuela: false, fiesta: 900, charla: "" };
  b.marcha(true); b.siente(m); b.empieza(); assert.equal(b.gusto?.clave, "prado-movida");
  b.otra(); b.siente(m); assert.deepEqual(hace, []); lista = true; b.siente(m); b.siente(m); assert.deepEqual(hace, ["entra"]);
  b.marcha(false); assert.equal(b.gusto?.clave, "prado"); b.siente(m); assert.deepEqual(hace, ["entra", "trae", "entra"]);
});
