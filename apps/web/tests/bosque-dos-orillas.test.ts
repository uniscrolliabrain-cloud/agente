// Comprueba que se puede recorrer el bosque y volver de los ramales, sin necesitar el motor 3D.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FENOMENOS, momentoFenomeno } from "../src/workspaces/world-studio-v1/live/bosque-fenomenos.ts";
import { BIG_SEED } from "../../../packages/domain/src/world-doc.ts";
import { BOCA, CLAROS_BOSQUE, PRIMERA_ORILLA, RAICES, SENDAS_BOSQUE, claroCercano, orillaAnterior, orillaDe, ramalRaices } from "../src/workspaces/world-studio-v1/live/bosque.ts";
import { WATER_Y, heightAt, pathsOf, pesoRaices, sendasDelBosque } from "../src/workspaces/world-studio-v1/live/worldgen.ts";

test("los claros tienen vecinos y todos se alcanzan desde el comienzo de su capa", () => {
  for (const [capa, inicio] of [["isla", "umbral"], ["raices", "debajo"]] as const) {
    const vistos = new Set([inicio]);
    const abiertos = [inicio];
    while (abiertos.length) {
      const actual = abiertos.pop();
      for (const [a, b] of SENDAS_BOSQUE) {
        const siguiente = a === actual ? b : b === actual ? a : null;
        if (!siguiente || vistos.has(siguiente)) continue;
        vistos.add(siguiente);
        abiertos.push(siguiente);
      }
    }
    const claros = CLAROS_BOSQUE.filter(c => c.capa === capa);
    assert.deepEqual([...vistos].sort(), claros.map(c => c.id).sort());
    for (const claro of claros) {
      assert.ok(claro.vecinos.length);
      assert.equal(claroCercano(claro.x, claro.z, 15)?.id, claro.id);
    }
  }
});

test("la boca baja sobre suelo seco y los senderos dibujados mantienen la altura real", () => {
  for (const seed of [BIG_SEED, 1, 77, 9921, -42]) {
    const fondo = heightAt(seed, BOCA.x, BOCA.z);
    assert.ok(fondo > WATER_Y);
    assert.ok(heightAt(seed, BOCA.x + 29, BOCA.z) - fondo > 6);
    assert.ok(pesoRaices(RAICES.x, RAICES.z) > 0.18);
    assert.equal(pathsOf(seed).length, 3);
    const trazos = sendasDelBosque(seed);
    assert.equal(pathsOf(seed).length, 3);
    assert.equal(trazos.length, SENDAS_BOSQUE.length);
    for (const camino of trazos) {
      assert.ok(camino.tiles.length > 1);
      for (const losa of camino.tiles) {
        assert.ok(losa.y > WATER_Y);
        assert.equal(losa.y, heightAt(seed, losa.x, losa.z) + 0.07);
      }
    }
  }
});

test("dos ramales se separan, se recuerdan por semilla y tienen vuelta a cualquier profundidad", () => {
  let sector = PRIMERA_ORILLA;
  assert.equal(orillaAnterior(sector), null);
  for (let nivel = 1; nivel <= 256; nivel++) {
    const a = ramalRaices(sector, 0), b = ramalRaices(sector, 1);
    assert.notEqual(a, b);
    assert.equal(orillaAnterior(a), sector);
    assert.equal(orillaAnterior(b), sector);
    sector = nivel % 2 === 0 ? a : b;
    assert.equal(orillaDe(sector, BIG_SEED).nivel, nivel);
    assert.deepEqual(orillaDe(sector, BIG_SEED), orillaDe(sector, BIG_SEED));
  }
});

test("las tres maravillas conservan su propio ritmo y escala", () => {
  const salida = momentoFenomeno("corriente", 2);
  const arriba = momentoFenomeno("corriente", 6);
  assert.ok(arriba.altura > salida.altura && salida.altura > 0);
  assert.equal(momentoFenomeno("corriente", 8).escala, 0);
  assert.ok(momentoFenomeno("capullo", 1).escala < 0.2);
  assert.equal(momentoFenomeno("capullo", 10).escala, 1);
  assert.ok(momentoFenomeno("capullo", 26).escala < 0.2);
  assert.notEqual(momentoFenomeno("aurora", 2).altura, momentoFenomeno("aurora", 5).altura);
  for (const { id } of FENOMENOS) for (let t = 0; t < 124; t += 0.5) {
    const forma = momentoFenomeno(id, t);
    assert.ok(Object.values(forma).every(Number.isFinite));
    assert.ok(forma.escala >= 0 && forma.escala <= 1);
  }
});
