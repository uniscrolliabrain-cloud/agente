// Certifica que los ramales varían, tienen vuelta y dibujan obstáculos sin cerrar las rutas previstas.
import assert from "node:assert/strict";
import { test } from "node:test";
import { RAICES } from "../src/workspaces/world-studio-v1/live/bosque.ts";
import { marcaCercana, trazarRamal } from "../src/workspaces/world-studio-v1/live/bosque-laberinto.ts";
import { Indice } from "../src/workspaces/world-studio-v1/live/campus/solidos.ts";
import { pesoRaices } from "../src/workspaces/world-studio-v1/live/worldgen.ts";

test("los 49 claros del ramal siguen conectados y las tres vueltas cortas abren caminos nuevos", () => {
  const layouts = new Set<string>();
  const ambientes = new Set<string>();
  for (let direccion = 2n; direccion <= 129n; direccion++) {
    const ramal = trazarRamal(20261225, direccion);
    assert.deepEqual(ramal, trazarRamal(20261225, direccion));
    layouts.add(JSON.stringify(ramal.muros));
    ambientes.add(ramal.ambiente.nombre);
    assert.equal(marcaCercana(ramal.marcas, ramal.pasarela.x, ramal.pasarela.z)?.id, "respiro");
    assert.equal(ramal.pasos.length, 48);
    assert.equal(ramal.atajos.length, 3);
    const vistos = new Set([0]);
    const cola = [0];
    while (cola.length) {
      const actual = cola.pop();
      for (const { a, b } of ramal.pasos) {
        const proximo = a === actual ? b : b === actual ? a : null;
        if (proximo === null || vistos.has(proximo)) continue;
        vistos.add(proximo);
        cola.push(proximo);
      }
    }
    assert.equal(vistos.size, 49);
    for (const marca of ramal.marcas) {
      assert.equal(marcaCercana(ramal.marcas, marca.x, marca.z), marca);
      assert.ok(pesoRaices(marca.x, marca.z) > 0.18);
    }
  }
  assert.equal(layouts.size, 128);
  assert.equal(ambientes.size, 4);
});

test("muros y atajos usan el mismo espacio y la colisión se quita al salir", () => {
  for (let direccion = 2n; direccion <= 33n; direccion++) {
    const ramal = trazarRamal(20261225, direccion);
    const indice = new Indice();
    indice.poner("ramal", ramal.muros.map(m => ({
      x: m.x, z: m.z, hw: m.ancho / 2, hd: m.fondo / 2, cos: 1, sin: 0, y0: 0, y1: 4,
    })), []);
    const centro = (id: number) => ({ x: RAICES.x + 10 + (id % 7) * 9, z: RAICES.z - 27 + Math.floor(id / 7) * 9 });
    for (const { a, b } of [...ramal.pasos, ...ramal.atajos]) {
      const p = centro(a), q = centro(b);
      assert.equal(indice.empuja((p.x + q.x) / 2, (p.z + q.z) / 2, 1, 0.34).tocado, false);
    }
    for (const muro of ramal.muros) assert.equal(indice.empuja(muro.x, muro.z, 1, 0.34).tocado, true);
    const muro = ramal.muros[0]!;
    indice.quitar("ramal");
    assert.equal(indice.empuja(muro.x, muro.z, 1, 0.34).tocado, false);
  }
});
