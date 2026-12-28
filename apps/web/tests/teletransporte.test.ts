// TELETRANSPORTE_V1 - se toque donde se toque, se aparece en suelo seco y dentro del mundo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { dentroCampus, ZONAS, ORIGEN } from "../src/workspaces/world-studio-v1/live/campus/plano";
import { soundDef, soundFor } from "../src/workspaces/world-studio-v1/live/sound-rules";
import { despejado, destinoEn, sitioCerca, sitiosDelMundo, VISTA } from "../src/workspaces/world-studio-v1/live/viaje";
import { heightAt, LAKE } from "../src/workspaces/world-studio-v1/live/worldgen";

const SEED = 20261225, sitios = sitiosDelMundo(SEED, true), dentro = (p: { x: number; z: number }) => p.x > VISTA.x0 && p.x < VISTA.x0 + VISTA.lado && p.z > VISTA.z0 && p.z < VISTA.z0 + VISTA.lado;
test("todos los sitios con nombre caen en el mapa y en suelo seco", () => {
  assert.equal(new Set(sitios.map((s) => s.id)).size, sitios.length);
  for (const s of sitios) { assert.ok(dentro(s), s.nombre); const d = destinoEn(SEED, sitios, s.x, s.z, 5); assert.equal(d.nombre, s.nombre); if (!dentroCampus(d.x, d.z)) assert.ok(heightAt(SEED, d.x, d.z) > 0.75, s.nombre); assert.ok(Math.hypot(d.x - s.x, d.z - s.z) < 60, `${s.nombre} no se va lejos`); }
});
test("tocar el lago te deja en la orilla y tocar el campus, en una puerta", () => {
  for (let x = -1250; x < 1050; x += 230) for (let z = -1300; z < 1000; z += 230) { const d = destinoEn(SEED, sitios, x, z, 0); assert.ok(dentroCampus(d.x, d.z) || heightAt(SEED, d.x, d.z) > 0.75, `${x},${z}`); }
  assert.ok(heightAt(SEED, LAKE.x - 600, LAKE.z) < 0, "ese punto es agua");
  const d = destinoEn(SEED, [], ORIGEN.x, ORIGEN.z, 0); assert.ok(ZONAS.some((q) => q.llegada.x + ORIGEN.x === d.x && q.llegada.z + ORIGEN.z === d.z));
});
test("un punto cualquiera queda libre de árboles y de lo construido", () => {
  const libre = despejado(SEED);
  for (const [x, z] of [[-100, -400], [-900, 700], [-300, -900], [560, 200]] as const) { const d = destinoEn(SEED, [], x, z, 0); assert.ok(libre(d.x, d.z), `${x},${z}`); const otro = destinoEn(SEED, [], x, z, 0, [{ x: d.x, z: d.z }]); assert.ok(Math.hypot(otro.x - d.x, otro.z - d.z) >= 14, "no se aparece dentro de una casa"); }
});
test("el dedo acierta al sitio más cercano y el efecto suena", () => {
  const muelle = sitios.find((s) => s.id === "muelle")!; assert.equal(sitioCerca(sitios, muelle.x + 10, muelle.z, 60)?.id, "muelle"); assert.equal(sitioCerca(sitios, -1290, 1000, 40), null);
  for (const llega of [true, false]) assert.ok(soundDef(soundFor({ type: "aura", llega })));
});
