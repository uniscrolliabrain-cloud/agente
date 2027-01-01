// Vigila la traducción: que los textos salgan en su idioma y que cada catálogo tenga bien lo que ya tiene (a medias puede estar mientras se traduce).
import assert from "node:assert/strict";
import { test } from "node:test";
import { mensaje, MODULOS } from "../src/workspaces/fichas-v1/modelo";
import { cargaIdioma, IDIOMAS, idioma, local, txt, txtDato, txtN } from "../src/i18n/index.ts";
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
test("cada catálogo nuevo se reconoce solo y lo que ya tiene está bien; a medias no hace fallar", () => {
  const { pedidos, mal } = pedidosDeLaWeb(); assert.deepEqual(mal, []);
  for (const c of catalogos()) {
    assert.ok(Object.hasOwn(IDIOMAS, c), `el catálogo ${c}.json no está en IDIOMAS`);
    // Que falten claves es normal mientras se traduce: eso lo comprueba `comprueba.ts <código>`. Aquí solo se miran los errores.
    assert.deepEqual(compara(c, pedidos, catalogo(c)).mal.filter((x) => !x.includes(": falta «")), [], c);
  }
});
test("lo que lee un cliente sale en español aunque la app esté en inglés", async () => {
  await cargaIdioma("en");
  const ficha = { nombre: "Reforma", estado: "Pendiente", datos: { importe: 1200, vence: "2027-01-15" } } as unknown as Parameters<typeof mensaje>[1];
  assert.match(mensaje(MODULOS.cobros, ficha) ?? "", /^Hola: te recuerdo el pago de «Reforma», 1\.200\s€, para el 15 de enero\. Gracias\.$/);
});
