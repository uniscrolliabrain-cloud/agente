// Comprueba que las excursiones salen de sus claros y que los cruces aéreos se pueden pisar.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BIG_SEED } from "../../../packages/domain/src/world-doc.ts";
import { CLAROS_BOSQUE } from "../src/workspaces/world-studio-v1/live/bosque.ts";
import { EXCURSIONES_BOSQUE, dentroExcursion, paradaCercana, suelosDeLasCopas } from "../src/workspaces/world-studio-v1/live/bosque-excursiones.ts";
import { Indice } from "../src/workspaces/world-studio-v1/live/campus/solidos.ts";
import { heightAt, pesoRaices, WATER_Y } from "../src/workspaces/world-studio-v1/live/worldgen.ts";

test("las tres puertas salen de claros de la isla y las paradas se pueden distinguir", () => {
  const puertas = new Set<string>();
  for (const excursion of EXCURSIONES_BOSQUE) {
    puertas.add(excursion.desde);
    assert.equal(dentroExcursion(excursion, -760, 20), false);
    assert.ok(CLAROS_BOSQUE.some(c => c.id === excursion.desde && c.capa === "isla"));
    for (const parada of excursion.paradas) {
      assert.equal(paradaCercana(excursion, parada.x, parada.z), parada);
      assert.equal(dentroExcursion(excursion, parada.x, parada.z), true);
      assert.equal(pesoRaices(parada.x, parada.z), 0);
      for (const seed of [BIG_SEED, 1, 77, 9921, -42]) {
        assert.ok(heightAt(seed, parada.x, parada.z) > WATER_Y + 2);
      }
    }
  }
  assert.equal(puertas.size, 3);
});

test("el índice de suelos une las tres islas suspendidas y deja caer fuera de los puentes", () => {
  const copas = EXCURSIONES_BOSQUE.find(e => e.id === "copas")!;
  const altura = 34, indice = new Indice();
  indice.poner("excursion", [], suelosDeLasCopas(copas, altura));
  const [a, b, c] = copas.paradas;
  for (const [inicio, fin] of [[a, b], [b, c]] as const) {
    for (let i = 0; i <= 50; i++) {
      const t = i / 50, x = inicio.x + (fin.x - inicio.x) * t, z = inicio.z + (fin.z - inicio.z) * t;
      assert.equal(indice.suelo(x, z, altura, 5), altura);
    }
  }
  assert.equal(indice.suelo((a.x + b.x) / 2, (a.z + b.z) / 2 + 5, altura, 5), 5);
  assert.equal(indice.suelo(a.x, a.z, 7, 5), 5);
  indice.quitar("excursion");
  assert.equal(indice.suelo(a.x, a.z, altura, 5), 5);
});
