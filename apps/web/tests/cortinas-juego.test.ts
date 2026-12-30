// Comprueba las cuentas de las cortinas del juego: apertura libre, reparto entre las dos, curva del borde y rueda de botones.
import assert from "node:assert/strict";
import { test } from "node:test";
import { abertura, ancho, CERCA, curva, puesto, recuerda, reparte, SAG } from "../src/workspaces/world-studio-v1/live/cortinas.ts";
import { explica, nombreDe, PISTAS } from "../src/workspaces/world-studio-v1/live/pistas.ts";

test("la cortina no tiene paradas: cualquier apertura de 0 a 100 se conserva", () => {
  for (const total of [390, 844, 1280]) for (let p = 0; p <= 100; p += 0.5) assert.ok(Math.abs(abertura(ancho(p, total), total) - p) < 1e-9, `${p} en ${total}`);
  assert.equal(ancho(0, 844), CERCA); assert.equal(ancho(100, 844), 844); assert.equal(ancho(150, 844), 844);
});
test("la que se usa manda y la otra cede, sin salirse nunca de la pantalla", () => {
  for (let a = 0; a <= 100; a += 5) for (let b = 0; b <= 100; b += 5) for (const manda of ["iz", "de"] as const) {
    const r = reparte(844, manda, { iz: a, de: b });
    assert.ok(r.iz + r.de <= 844 + 1e-9 && r.iz >= 0 && r.de >= 0); assert.equal(r[manda], ancho(manda === "iz" ? a : b, 844));
  }
});
test("el borde es un arco: sale en el centro y se mete en las puntas", () => {
  assert.equal(curva(195, 390), 0); assert.ok(Math.abs(curva(0, 390) + SAG) < 1e-9); assert.ok(Math.abs(curva(390, 390) + SAG) < 1e-9);
});
test("la rueda da la vuelta y no pierde ningún botón", () => {
  for (const giro of [0, 0.4, 1, -3, 9]) { const p = [0, 1, 2, 3].map((i) => puesto(i, 4, giro)).sort((a, b) => a - b); for (let i = 1; i < 4; i++) assert.ok(Math.abs(p[i]! - p[i - 1]! - 1) < 1e-9); assert.ok(p[0]! >= -2 && p[3]! < 2); }
});
test("sin nada guardado, o con algo roto, abre como la primera vez", () => { assert.deepEqual(recuerda("x"), { iz: 0, de: 38 }); assert.deepEqual(recuerda("x", 0), { iz: 0, de: 0 }); });
test("la explicación de un botón cabe en quince palabras", () => {
  for (const [nombre, dice] of Object.entries(PISTAS)) { const n = dice.split(/\s+/).length; assert.ok(n >= 3 && n <= 15, `${nombre}: ${n}`); assert.equal(nombre, nombre.toLocaleLowerCase("es")); }
  assert.equal(nombreDe("Mapa. Explorar, 1 de 4"), "Mapa"); assert.equal(nombreDe("Micro de la empresa: hablar con tus agentes"), "Micro de la empresa"); assert.ok(explica(nombreDe("Mapa. Explorar, 1 de 4")));
});
