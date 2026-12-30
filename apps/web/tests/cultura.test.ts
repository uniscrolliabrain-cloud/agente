// CULTURA_V1 - los libros están enteros, bien cortados y sin marcas ajenas; y de cada película se sabe de dónde sale.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { capitulos, fichaCommons, LIBROS, PELICULAS, reproductor } from "../src/cultura/catalogo";

test("cada libro tiene su texto, con capítulos y con los acentos bien", () => {
  const cuantos: Record<string, number> = { lazarillo: 8, marianela: 22, trafalgar: 17, becquer: 11, quijote: 128 }, licencias = readFileSync("apps/web/public/biblioteca/LICENCIAS.md", "utf8");
  for (const l of LIBROS) { const t = readFileSync(`apps/web/public/biblioteca/${l.id}.txt`, "utf8"), c = capitulos(t); assert.equal(c.length, cuantos[l.id], l.id); assert.ok(c.every((x) => x.parrafos.length), `${l.id}: hay un capítulo vacío`); assert.doesNotMatch(t, /gutenberg|\uFFFD|\r|<[a-z]/i, l.id); assert.match(t, /[áéíóúñ]/); assert.ok(licencias.includes(`| ${l.id}.txt |`), `${l.id} sin licencia apuntada`); }
});
test("las películas salen de Commons y dicen por qué se pueden usar", () => {
  for (const p of PELICULAS) { assert.match(p.porque, /murió en (\d{4})/); assert.ok(Number(/(\d{4})/.exec(p.porque)![1]) <= 2026 - 81, `${p.titulo}: aún no han pasado 80 años`); assert.equal(new URL(fichaCommons(p)).host, "commons.wikimedia.org"); assert.ok(reproductor(p).endsWith("?embedplayer=yes")); }
  assert.deepEqual(capitulos("hola\n# Uno\na\nb\n"), [{ titulo: "Principio", parrafos: ["hola"] }, { titulo: "Uno", parrafos: ["a", "b"] }]);
});
