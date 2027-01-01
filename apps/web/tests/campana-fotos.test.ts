// Fase 1 de la campaña: las 49 fotos están en su sitio y las pantallas las cargan solas.
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { test } from "node:test";
import { FRANCES } from "../../server/src/juego-frances-datos.ts";
import { TALLER } from "../../../packages/domain/src/manga/taller.ts";

const img = (ruta: string) => new URL(`../src/juego/img/${ruta}`, import.meta.url);
const hay = (ruta: string) => {
  const p = img(ruta);
  return existsSync(p) && statSync(p).size > 1000;
};

test("las tres fotos nuevas del taller de manga salen solas", () => {
  const hojas = TALLER.flatMap((p) => p.elige.flatMap((e) => e.opciones.map((o) => o.foto?.hoja).filter(Boolean)));
  for (const hoja of ["mercado", "estadio", "faro"]) {
    assert.ok(hojas.includes(hoja), `el taller no usa ${hoja}`);
    assert.ok(hay(`manga/${hoja}.webp`), `falta manga/${hoja}.webp`);
  }
});

test("la Academia de francés tiene portadas fr0 a fr6 y fr7 sigue de reserva", () => {
  const ids = FRANCES.mundos.map((m) => m.id);
  for (const id of ["fr0", "fr1", "fr2", "fr3", "fr4", "fr5", "fr6"]) {
    assert.ok(ids.includes(id), `falta el mundo ${id}`);
    assert.ok(hay(`academia/${id}.webp`), `falta la portada ${id}.webp`);
  }
  assert.ok(ids.includes("fr7"));
  assert.equal(existsSync(img("academia/fr7.webp")), false);
});

test("las fotos de Ciencias y Francés del muro están todas", () => {
  const ciencias = ["arbol", "autobus", "azucar", "bacteria", "balon", "barco", "bici-cohete", "calculadora", "caracol", "celula", "dibujo", "estadio", "estufa", "fosil", "gato", "globo", "lobo", "metal-frio", "mochila", "pizza", "seta", "silla", "sofa", "tiburon", "tostada", "unas", "volcan", "zapato"];
  for (const n of ciencias) assert.ok(hay(`muro/ciencias/${n}.webp`), `falta ciencias/${n}.webp`);
  for (const n of ["bocadillo", "conejo", "dedos", "farmacia", "gato-avait", "noventa", "pum", "sombrero", "tres-ojos", "truco-vendre", "verlan"]) assert.ok(hay(`muro/frances/${n}.webp`), `falta frances/${n}.webp`);
});
