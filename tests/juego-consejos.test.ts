// CONSEJOS_MURO_V1 - los carruseles de consejos y las portadas de los mundos del muro: cada foto existe y nada se repite.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { CARRUSELES } from "../apps/web/src/juego/consejos-datos.ts";
import { MUNDOS } from "../apps/server/src/juego-academia-datos.ts";
import { CURSOS } from "../apps/server/src/juego-cursos-datos.ts";

const img = (ruta: string) => existsSync(new URL(`../apps/web/src/juego/img/${ruta}.webp`, import.meta.url));

test("los consejos hablan de los tres temas, con fotos de cursos que existen y sin repetir", () => {
  assert.deepEqual([...new Set(CARRUSELES.map((c) => c.tema))].sort(), ["CREAR EN ROBLOX", "CREAR JUEGOS", "USAR LA IA"]);
  const todos = CARRUSELES.flatMap((c) => c.consejos), slugs = new Set(CURSOS.map((c) => c.slug));
  assert.equal(new Set(todos.map((k) => k.foto)).size, todos.length);
  for (const k of todos) { assert.ok(slugs.has(k.foto) && img(`cursos/${k.foto}`), k.foto); assert.ok(k.quien && k.dice.length <= 110, `${k.foto}: no cabe en la foto (${k.dice.length})`); assert.ok(k.x >= 0 && k.x <= 100); }
  for (const c of CARRUSELES) assert.equal(c.va === "gonzo", Boolean(c.pregunta), c.id);
});

test("cada mundo de la Academia tiene su portada", () => {
  for (const m of MUNDOS) assert.ok(img(`academia/${m.id}`), m.id);
});
