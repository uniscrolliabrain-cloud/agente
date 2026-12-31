// Pruebas de la música bajita de las llamadas: qué canciones hay, cuánto baja y qué recuerda.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DE_CASA, leeGustos, siguienteDe, volumen } from "../src/juego/musica-fondo";

test("de la casa solo salen las tranquilas y «otra» da la vuelta", () => {
  assert.deepEqual(DE_CASA.map((t) => t.nombre), ["Prado al sol", "Agua quieta", "Entre raíces", "Luciérnagas"]);
  assert.equal(siguienteDe(DE_CASA, DE_CASA.at(-1)!.id).id, DE_CASA[0]!.id);
  assert.equal(siguienteDe(DE_CASA, "borrada").id, DE_CASA[0]!.id);
});
test("la música baja a menos de la mitad cuando alguien habla y a cero no suena", () => {
  assert.ok(volumen(50, true) < volumen(50, false) / 2); assert.equal(volumen(0, false), 0);
});
test("sin nada guardado, o con algo roto, empieza puesta y bajita", () => {
  const antes = globalThis.localStorage; let hay: string | null = null;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: () => hay } });
  try {
    for (hay of [null, "{", '{"vol":900,"on":"si"}']) { const g = leeGustos(); assert.equal(g.on, true); assert.equal(g.vol, 50); }
    hay = '{"on":false,"vol":20,"cual":"x"}'; assert.deepEqual(leeGustos(), { on: false, vol: 20, cual: "x" });
  } finally { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: antes }); }
});
