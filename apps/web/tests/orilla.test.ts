// ORILLA_V1 - las casas de la orilla: sitio llano, separadas, fuera del campus, se entra andando y cada cual tiene la suya.
import assert from "node:assert/strict";
import { test } from "node:test";
import { person, DAD, SON } from "../src/workspaces/world-studio-v1/live/doc";
import { soundDef, soundFor } from "../src/workspaces/world-studio-v1/live/sound-rules";
import { BIG_SEED } from "../../../packages/domain/src/world-doc";
import { trazaDe } from "../src/workspaces/world-studio-v1/live/campus/figura";
import { CRIATURAS } from "../src/workspaces/world-studio-v1/live/campus/criaturas-datos";
import { MENTES_ENCENDIDAS, VECINOS } from "../src/workspaces/world-studio-v1/live/campus/gente-datos";
import { camino, HOGARES, sitios, vida, type Sitio } from "../src/workspaces/world-studio-v1/live/campus/orilla-datos";
import { casa } from "../src/workspaces/world-studio-v1/live/campus/orilla";
import { dentroCampus, ORIGEN } from "../src/workspaces/world-studio-v1/live/campus/plano";
import { Indice } from "../src/workspaces/world-studio-v1/live/campus/solidos";
import { Obra } from "../src/workspaces/world-studio-v1/live/campus/taller";
import { dockOf, heightAt, zipLineOf } from "../src/workspaces/world-studio-v1/live/worldgen";

const alto = (x: number, z: number) => heightAt(BIG_SEED, x, z), muelle = dockOf(BIG_SEED), zip = zipLineOf(BIG_SEED), S = sitios(alto, [muelle, zip.a, zip.b]);
function levantada(s: Sitio) { const o = new Obra("cerca", "casa", true), i = new Indice(); o.en(s.x - ORIGEN.x, s.y, s.z - ORIGEN.z, 0, () => casa(o, s)); i.poner("casa", o.solidos, o.suelos); return i; }

test("hay casa para los cinco, siempre en el mismo sitio, llana, seca, separada y fuera del campus", () => {
  assert.deepEqual(S.map((s) => s.h.id).sort(), HOGARES.map((h) => h.id).sort()); assert.deepEqual(sitios(alto, [muelle, zip.a, zip.b]), S);
  for (const s of S) {
    assert.ok(!dentroCampus(s.x, s.z, 30), s.h.nombre); assert.ok(alto(s.x, s.z) > 1.4, s.h.nombre); assert.ok(s.y >= alto(s.x, s.z), "el suelo no queda enterrado"); assert.ok(s.y - alto(s.x, s.z) < 3, s.h.nombre);
    for (const o of S) if (o !== s) assert.ok(Math.hypot(o.x - s.x, o.z - s.z) > 60, `${s.h.nombre} y ${o.h.nombre} tienen intimidad`);
  }
});
test("se entra andando desde el camino hasta dentro, sin saltar ni chocar", () => {
  assert.equal(S.length, 5);
  for (const s of S) {
    const i = levantada(s), z = s.z - ORIGEN.z; let x = s.paso - ORIGEN.x - 1.5, y = alto(s.paso - 1.5, s.z);
    for (; x < s.x - ORIGEN.x - s.h.ancho / 2 + 0.7; x += 0.1) { const e = i.empuja(x, z, y, 0.34); assert.ok(!e.tocado, `${s.h.nombre} choca en ${(x + ORIGEN.x - s.x).toFixed(1)}`); y = i.suelo(x, z, y, alto(x + ORIGEN.x, s.z)); }
    assert.ok(Math.abs(y - s.y) < 0.05, `${s.h.nombre}: dentro se pisa el suelo de la casa`);
    assert.ok(i.vista([s.x - ORIGEN.x + 1.8, s.y + 1.5, z - 1], [s.x - ORIGEN.x + 1.8, s.y + 1.5, z - 12]) < 6, "la cámara no atraviesa las paredes");
  }
});
test("cada habitante pasea por su casa y duerme en ella", () => {
  for (const s of S) { const v = vida(s), i = levantada(s); assert.ok(VECINOS.some((q) => q.id === s.h.id && q.nombre === s.h.nombre)); for (const [x, z] of v.ronda) assert.ok(!i.empuja(x, z, i.suelo(x, z, s.y, alto(x + ORIGEN.x, z + ORIGEN.z)), 0.3).tocado, s.h.nombre); assert.ok(Math.hypot(v.noche.x + ORIGEN.x - s.x, v.noche.z + ORIGEN.z - s.z) < 4); }
  assert.equal(MENTES_ENCENDIDAS, false);
});
test("el camino une todas las casas con el muelle y el campus", () => {
  const p = camino(S, muelle), cerca = (x: number, z: number) => Math.min(...p.map((q) => Math.hypot(q.x - x, q.z - z))); for (const s of S) assert.ok(cerca(s.paso, s.z) < 5); assert.ok(cerca(muelle.x, muelle.z) < 26); assert.ok(dentroCampus(p.at(-1)!.x, p.at(-1)!.z, 30)); assert.deepEqual(camino([], muelle), []);
});
test("los jugadores conservan su aspecto en el cuerpo nuevo", () => {
  const a = trazaDe(person(DAD)), b = trazaDe(person(SON)); assert.equal(a.barba, "larga"); assert.ok(a.extra?.includes("corbata")); assert.equal(a.ropa, "camisa"); assert.equal(a.pelo, DAD.hairColor); assert.equal(b.barba, undefined); assert.equal(b.ropa, "camiseta");
  assert.equal(trazaDe(person({ accessory: "Gorra" })).peinado, "gorra"); assert.equal(trazaDe(person({ hair: "Rapado" })).peinado, "rapado");
});
test("todas las criaturas tienen voz en la librería", () => { for (const c of CRIATURAS) assert.ok(soundDef(soundFor({ type: "criatura", forma: c.forma })), c.nombre); });
