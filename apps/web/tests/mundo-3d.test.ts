import assert from "node:assert/strict";
import { test } from "node:test";
import { DAD, emptyWorld, GROUND_N, heightAt, paint, SON, starterWorld, WorldStore } from "../src/workspaces/world-studio-v1/live/doc";
import { fromServer, group, spanish } from "../src/workspaces/world-studio-v1/live/names";
import { worldDocSchema } from "../../../packages/domain/src/world-doc";

test("los mundos de partida son válidos y cada uno lleva a quien entra", () => {
  for (const dad of [true, false]) { const w = worldDocSchema.parse(starterWorld({ me: "Ana", other: "Luis", dad })), me = w.pieces.find((p) => p.id === "yo")!; assert.equal(me.who!.name, "Ana"); assert.equal(me.who!.beard, dad ? DAD.beard : SON.beard); assert.equal(me.who!.brain.kind, "jugador"); }
  worldDocSchema.parse(emptyWorld("Mundo 2"));
});
test("editar, agrupar un arrastre en un solo deshacer y no salirse del mundo", () => {
  const s = new WorldStore(emptyWorld("x")), house = s.add({ asset: "a", name: "Casa", kind: "edificio", x: 0, z: 0, ry: 0, s: 1 });
  for (let i = 1; i < 6; i++) s.update(house.id, { x: i * 100 }, "mover"); s.settle();
  assert.equal(s.piece(house.id)!.x, 49); assert.ok(s.undo()); assert.equal(s.piece(house.id)!.x, 0);
  s.update(house.id, { ry: -90, s: 99 }); assert.deepEqual([s.piece(house.id)!.ry, s.piece(house.id)!.s], [270, 6]);
  s.remove(house.id); assert.equal(s.piece(house.id), undefined); s.undo(); assert.ok(s.piece(house.id)); worldDocSchema.parse(s.doc);
});
test("el pincel sube, baja y pinta sin cambiar el tamaño del suelo", () => {
  const { ground } = emptyWorld("x"); let g = ground; for (let i = 0; i < 6; i++) g = paint(g, { tool: "terreno", erase: false }, 0, 0);
  assert.ok(heightAt(g.heights, 0, 0) > 2); assert.ok(heightAt(g.heights, 0, 0) > heightAt(g.heights, 5, 0)); assert.equal(heightAt(g.heights, 30, 30), 0);
  for (let i = 0; i < 30; i++) g = paint(g, { tool: "terreno", erase: true }, 0, 0); assert.equal(heightAt(g.heights, 0, 0), 0);
  const wet = paint(ground, { tool: "agua", erase: false }, 10, 10); assert.equal(wet.cells.length, GROUND_N ** 2); assert.ok(wet.cells.includes("a")); assert.equal(paint(wet, { tool: "agua", erase: true }, 10, 10).cells, ground.cells);
});
test("el catálogo habla español, junta variantes y descarta lo que no se puede colocar", () => {
  assert.deepEqual(spanish("nature-kit-kenney/tree-pine-tall-a", "Tree pine tall A"), { name: "Árbol pino alto", variant: "A" });
  assert.equal(spanish("city-suburban-kenney/building-type-c", "Building type c").name, "Casa");
  const piece = (id: string, name: string, category: string, url = `/recursos/optimized/${id}.glb`) => ({ id, name, category, url, thumb: `/recursos/thumbnails/${id}.webp` });
  const parts = fromServer([piece("car-kit-kenney/kart-a", "Kart a", "Vehículos"), piece("car-kit-kenney/kart-b", "Kart b", "Vehículos"), piece("x/click", "Click", "Sonidos"), piece("base-characters-quaternius/hair", "Hair", "Personajes")]);
  assert.equal(parts.length, 2); assert.equal(parts[0]!.url, "/api/mundos/piezas/optimized/car-kit-kenney/kart-a.glb");
  const { assets, pick } = group(parts); assert.equal(assets.length, 1); assert.deepEqual(assets[0]!.variants, ["A", "B"]); assert.equal(pick(assets[0]!.id, "B")!.id, "car-kit-kenney/kart-b");
});
