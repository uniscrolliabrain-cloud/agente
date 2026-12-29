import assert from "node:assert/strict";
import { test } from "node:test";
import { fromServer, group, spanish } from "../src/workspaces/world-studio-v1/live/names";

test("el catálogo habla español, junta variantes y descarta lo que no se puede colocar", () => {
  assert.deepEqual(spanish("nature-kit-kenney/tree-pine-tall-a", "Tree pine tall A"), { name: "Árbol pino alto", variant: "A" });
  assert.equal(spanish("city-suburban-kenney/building-type-c", "Building type c").name, "Casa");
  const piece = (id: string, name: string, category: string, url = `/recursos/optimized/${id}.glb`) => ({ id, name, category, url, thumb: `/recursos/thumbnails/${id}.webp` });
  const parts = fromServer([piece("car-kit-kenney/kart-a", "Kart a", "Vehículos"), piece("car-kit-kenney/kart-b", "Kart b", "Vehículos"), piece("x/click", "Click", "Sonidos"), piece("base-characters-quaternius/hair", "Hair", "Personajes")]);
  assert.equal(parts.length, 2); assert.equal(parts[0]!.url, "/api/mundos/piezas/optimized/car-kit-kenney/kart-a.glb");
  const { assets, pick } = group(parts); assert.equal(assets.length, 1); assert.deepEqual(assets[0]!.variants, ["A", "B"]); assert.equal(pick(assets[0]!.id, "B")!.id, "car-kit-kenney/kart-b");
});
