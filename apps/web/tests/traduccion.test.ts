// Vigila la traducción: que los textos salgan en su idioma y que ningún catálogo se quede a medias.
import assert from "node:assert/strict";
import { test } from "node:test";
import { mensaje, MODULOS } from "../src/workspaces/fichas-v1/modelo";
import { eligeVoz } from "../src/lib/voz-navegador.ts";
import { nombrePieza } from "../src/workspaces/world-studio-v1/live/nombre-pieza.ts";
import { banderaA, cargaIdioma, datosDe, idioma, idiomaDeLlegada, local, original, txt, txtDato, txtForma, txtN } from "../src/i18n/index.ts";
import { catalogo, catalogos, compara, datosQueFaltan, lee, pedidosDeLaWeb, type Pedido } from "../../../scripts/traduccion/comprueba.ts";

test("sin elegir idioma sale el español del código, con sus variables y plurales", async () => {
  await cargaIdioma();
  assert.equal(idioma(), "es"); assert.equal(local(), "es-ES");
  assert.equal(txt("Hola, {quien}", { quien: "Ana" }), "Hola, Ana");
  assert.equal(txt("Falta {esto}", { otra: 1 }), "Falta {esto}");
  assert.equal(txtN(1, "{n} tarea", "{n} tareas"), "1 tarea"); assert.equal(txtN(12000, "{n} tarea", "{n} tareas"), "12.000 tareas");
});
test("en otro idioma, lo que aún no está traducido se ve en español y nunca vacío", async () => {
  await cargaIdioma("en");
  assert.equal(local(), "en-GB"); assert.equal(txt("Una frase que nadie ha traducido"), "Una frase que nadie ha traducido");
  assert.equal(txtDato("Un estado que nadie ha traducido"), "Un estado que nadie ha traducido");
  assert.equal(txtN(12000, "{n} cosa rara", "{n} cosas raras"), "12,000 cosas raras");
});
test("la comprobación encuentra lo que falta, lo que sobra y lo mal puesto", () => {
  const p = new Map<string, Pedido>(), mal: string[] = [];
  lee("a.tsx", 'txt("Hola, {q}", { q }); txt("Abierto", undefined, "tienda"); txtN(n, "{n} día", "{n} días"); txt(cosa); txt(`Hola ${q}`)', p, mal);
  assert.deepEqual([...p.keys()], ["Hola, {q}", "tienda|Abierto", "{n} días"]); assert.equal(mal.length, 2);
  assert.deepEqual(compara("en", p, { "Hola, {q}": "Hello, {q}", "tienda|Abierto": "Open", "{n} días": { one: "One day", other: "{n} days" }, "dato|Firmado": "Signed" }).mal, []);
  const r = compara("en", p, { "Hola, {q}": "Hello", "{n} días": { other: "{n} days" }, Sobra: "Left over" });
  assert.equal(r.mal.length, 4); assert.deepEqual(r.faltan, { "tienda|Abierto": "" });
});
test("un dato traducido en un idioma tiene que estar en todos", () => {
  const r = datosQueFaltan({ en: { "dato|Firmado": "Signed", Hoy: "Today" }, fr: { Hoy: "Aujourd’hui" } });
  assert.deepEqual(r.faltan, { en: [], fr: ["dato|Firmado"] }); assert.equal(r.mal.length, 1);
});
test("todos los catálogos están completos", () => {
  assert.deepEqual(datosQueFaltan(Object.fromEntries(catalogos().map((c) => [c, catalogo(c)]))).mal, []);
  const { pedidos, mal } = pedidosDeLaWeb(); assert.deepEqual(mal, []);
  for (const c of catalogos()) assert.deepEqual(compara(c, pedidos, catalogo(c)).mal, [], c);
});
test("lo que lee un cliente sale en español aunque la app esté en inglés", async () => {
  await cargaIdioma("en");
  const ficha = { nombre: "Reforma", estado: "Pendiente", datos: { importe: 1200, vence: "2027-01-15" } } as unknown as Parameters<typeof mensaje>[1];
  assert.match(mensaje(MODULOS.cobros, ficha) ?? "", /^Hola: te recuerdo el pago de «Reforma», 1\.200\s€, para el 15 de enero\. Gracias\.$/);
});
test("la primera vez manda el idioma del aparato y, si no lo tenemos, el país", () => {
  const casos = [[["es-ES", "en"], "Europe/London", "es"], [["fr-CA"], "America/Toronto", "fr"], [["en-US", "es"], "Europe/Madrid", "en"], [["ca"], "Europe/Madrid", "es"], [["de-DE"], "Europe/Paris", "fr"], [["de", "fr"], "Europe/Berlin", "fr"], [["pt-BR"], "Atlantic/Canary", "es"], [["ar"], "Africa/Casablanca", "fr"], [["it"], "America/Argentina/Buenos_Aires", "es"], [["ja"], "Asia/Tokyo", "en"], [[], "", "en"]] as const;
  for (const [lenguas, zona, sale] of casos) assert.equal(idiomaDeLlegada(lenguas, zona), sale, `${lenguas.join()} ${zona}`);
});
test("las banderas dan la vuelta hacia los dos lados y la voz es la del idioma", () => {
  assert.deepEqual([banderaA(0, 1), banderaA(2, 1), banderaA(0, -1)], [1, 0, 2]);
  const voces = [{ name: "Mónica", lang: "es-ES" }, { name: "Thomas", lang: "fr-FR" }, { name: "Amélie", lang: "fr-CA" }, { name: "Alex", lang: "en-US" }];
  assert.equal(eligeVoz(voces, "fr", true)?.name, "Amélie"); assert.equal(eligeVoz(voces, "fr", false)?.name, "Thomas"); assert.equal(eligeVoz(voces, "en", true)?.name, "Alex"); assert.equal(eligeVoz(voces, "de", true), undefined);
});
test("en El Mundo lo que llega montado en español sale traducido y las piezas tienen nombre", async () => {
  await cargaIdioma("en");
  assert.equal(txtForma("Plantado. Vuelve en 12 minutos"), "Planted. Come back in 12 minutes"); assert.equal(txtForma("Algo que nadie ha escrito"), "Algo que nadie ha escrito");
  assert.deepEqual(datosDe({ id: "x", nombre: "Torre", n: 3 }), { id: "x", nombre: "Tower", n: 3 }); assert.equal(original("Tower"), "Torre");
  assert.equal(nombrePieza("Árbol pino alto"), "Tree pine tall"); assert.equal(nombrePieza("Casa de Leo"), "Casa de Leo");
  await cargaIdioma("fr"); assert.equal(nombrePieza("Puente recta 2"), "Pont droite 2");
  await cargaIdioma("es"); assert.equal(nombrePieza("Árbol pino alto"), "Árbol pino alto"); assert.equal(original("Torre"), "Torre");
});
