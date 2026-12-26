// Construir en el Campus: las piezas tienen cuerpo, guardan su piso y el mundo recuerda qué zonas se han quitado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { bigDocSchema, type BigDoc } from "../../../packages/domain/src/world-doc";
import { bodyOf, editBuilt, pieceFor } from "../src/workspaces/world-studio-v1/live/build-catalog";
import { cabeCampus, ORIGEN, zona, zonaCerca, zonaEn } from "../src/workspaces/world-studio-v1/live/campus/plano";
import { Indice } from "../src/workspaces/world-studio-v1/live/campus/solidos";

const doc = (extra: Partial<BigDoc["settings"]>, built: BigDoc["built"] = []): unknown => ({ v: 2, name: "Prueba", seed: 7, settings: { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 2, snap: true, names: false, ...extra }, built, cut: [] });

test("el mundo guarda si tiene campus, las zonas quitadas y el piso de cada pieza; los antiguos siguen valiendo", () => {
  const bench = pieceFor("banco", { x: ORIGEN.x, z: ORIGEN.z, ry: 0, floor: 4.6 }, 0, "b1")!;
  const saved = bigDocSchema.parse(doc({ campus: { on: true, sin: ["granja"] } }, [bench]));
  assert.deepEqual(saved.settings.campus, { on: true, sin: ["granja"] }); assert.equal(saved.built[0]!.y, 4.6);
  assert.equal(bigDocSchema.parse(doc({})).settings.campus, undefined);
  assert.equal("y" in pieceFor("banco", { x: 0, z: 0, ry: 0 }, 0, "b2")!, false);
  // Un mundo sin decidir y con algo ya construido en ese sitio se respeta; por eso hay que recordar la decisión.
  assert.equal(cabeCampus(saved.built), false); assert.equal(zonaEn(ORIGEN.x, ORIGEN.z)?.id, "principal");
  const door = zona("granja").llegada; assert.equal(zonaCerca(ORIGEN.x + door.x, ORIGEN.z + door.z)?.id, "granja", "en la puerta también cuenta");
});

test("una casa no se atraviesa, girada tampoco, y se rodea sin problema", () => {
  for (const ry of [0, 45, 90, 200]) {
    const house = editBuilt([pieceFor("casa", { x: 100, z: 50, ry: 0 }, 0, "c")!], "c", { ry, s: 1.5 })[0]!, body = bodyOf(house, 2), index = new Indice();
    index.poner("x", body.solids, body.floors);
    const out = index.empuja(100, 50.5, 2, 0.34); assert.equal(out.tocado, true); assert.ok(Math.hypot(out.x - 100, out.z - 50) > 4.4, `giro ${ry}`);
    assert.equal(index.empuja(100 + 8, 50 + 8, 2, 0.34).tocado, false);
  }
});

test("al coche se puede subir de un salto, y quitarlo quita también su cuerpo", () => {
  const car = bodyOf(pieceFor("coche", { x: -30, z: 12, ry: 90 }, 0, "k")!, 1), index = new Indice(); index.poner("x", car.solids, car.floors);
  assert.equal(index.suelo(-30, 12, 1, 1), 1, "andando no se sube"); assert.equal(index.suelo(-30, 12, 2.5, 1), 2.8);
  index.quitar("x"); assert.equal(index.empuja(-30, 12, 1, 0.34).tocado, false);
});
