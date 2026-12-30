// Comprueba que Ajustes › Espacio de juegos se puede deslizar: sus tres vistas van dentro de «aj-body», que es quien hace scroll.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const lee = (ruta: string) => readFileSync(new URL(`../src/components/${ruta}`, import.meta.url), "utf8");

test("las tres vistas de Espacio de juegos van en el contenedor que se desliza", () => {
  const codigo = lee("JuegoSettings.tsx");
  // La primera etiqueta de cada vista: cargando o error, ya creado y formulario.
  const vistas = [...codigo.matchAll(/return\s*\(?\s*(<(?:div|form|p|section)\b[^>]*>)/g)].map((m) => m[1]!);
  assert.equal(vistas.length, 3);
  for (const vista of vistas) {
    assert.match(vista, /className="aj-body"/);
    assert.doesNotMatch(vista, /style=/);
  }
});

test("la ventana de Ajustes corta lo que no cabe y «aj-body» lo deja deslizar", () => {
  const css = lee("SettingsMenu.css");
  assert.match(css, /\.settings-menu\.aj \{[^}]*overflow: hidden/);
  assert.match(css, /\.aj-body \{[^}]*overflow-y: auto/);
});
