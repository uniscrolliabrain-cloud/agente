// Vigila que se pueda jugar: que el mando de Nácar lea bien los avisos de nipplejs y que el móvil de pie tape todos los juegos.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const lee = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), "utf8");

test("NACAR_MANDO - nipplejs avisa con un solo dato: ningún mando espera un segundo", () => {
  const entrada = lee("../../../juego/nacar-aerea/mundo/src/motor/entrada.ts");
  assert.match(entrada, /\.on\('move', \(\{ data \}\)/);
  assert.doesNotMatch(entrada, /as unknown as/, "sin tapar los tipos de la librería: así se coló el fallo");
  assert.match(lee("../node_modules/nipplejs/package.json"), /"version": "1\./);
});

test("SOLO_TUMBADO_V1 - el aviso está en El Mundo, en los juegos hechos aquí y en Nácar, y solo mira pantallas táctiles", () => {
  for (const ruta of ["../src/workspaces/world-studio-v1/live/WorldStudio.tsx", "../src/juego/Jugar.tsx"]) assert.match(lee(ruta), /<Tumba salir=/);
  assert.match(lee("../../../juego/nacar-aerea/mundo/src/main.ts"), /if \(tumbado\(\) && reproduciendo\)/);
  for (const ruta of ["../src/workspaces/world-studio-v1/live/Tumba.tsx", "../../../juego/nacar-aerea/mundo/src/mundo/tumbado.ts"]) assert.match(lee(ruta), /\(pointer: coarse\) and \(orientation: portrait\)/);
});
