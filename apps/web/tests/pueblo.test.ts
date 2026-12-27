// Construir en el gran mundo: el pueblo antiguo llega entero al prado y lo nuevo no cae encima de nada.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { BigPiece } from "../../../packages/domain/src/world-doc";
import { bringTown, clearSpot, TOWN } from "../src/workspaces/world-studio-v1/live/build-catalog";
import { LEO } from "../src/workspaces/world-studio-v1/defaults";

const piece = (id: string, x: number, z: number, extra: Partial<BigPiece> = {}): BigPiece => ({ id, asset: "city/casa", name: id, kind: "edificio", x, z, ry: 0, s: 1, ...extra });
const me = (x: number, z: number, extra: Partial<BigPiece> = {}) => piece("yo", x, z, { asset: "persona", kind: "personaje", who: LEO, ...extra });
const at = (built: BigPiece[]) => built.map((p) => [p.id, p.x, p.z]);

test("un mundo antiguo se lleva al prado sin cambiar cómo estaba colocado y sin tocar el original", () => {
  const old = [me(0, 4), piece("casa", -8.25, -6), piece("lejos", 60, -60)], copy = structuredClone(old);
  assert.deepEqual(at(bringTown(old)), [["yo", TOWN.x, TOWN.z + 4], ["casa", TOWN.x - 8.25, TOWN.z - 6], ["lejos", TOWN.x + 60, TOWN.z - 60]]);
  assert.deepEqual(old, copy);
  assert.deepEqual(bringTown(bringTown(old)), bringTown(old), "al volver a abrir no se mueve otra vez");
});
test("lo que ya es del gran mundo se queda donde está", () => {
  const lake = [piece("faro", 10, 10)]; assert.deepEqual(bringTown(lake), lake, "sin jugador antiguo no hay pueblo");
  // Cambiarse de ropa en medio del lago guarda dónde estás: eso no convierte lo de alrededor en un pueblo antiguo.
  const today = [me(20, 5, { y: 3.2 }), piece("cabaña", 25, 8)]; assert.deepEqual(bringTown(today), today);
  const mixed = bringTown([me(0, 0), piece("cofre", 5, 5, { asset: "gran-mundo/cofre" }), piece("prado", -760, 20)]);
  assert.deepEqual(at(mixed).slice(1), [["cofre", 5, 5], ["prado", -760, 20]]);
});
test("lo nuevo busca el hueco más cercano, también lejos del jugador", () => {
  assert.deepEqual(clearSpot([], 3, -7, 10), { x: 3, z: -7 }, "si está libre, justo ahí");
  const player = { x: 0, z: 0, kind: "personaje" as const }, house = clearSpot([player], 0, 0, 10);
  assert.ok(Math.hypot(house.x, house.z) >= 6.1, "una casa no cae encima de ti");
  const built: BigPiece[] = [];
  for (let i = 0; i < 25; i++) built.push(piece(`c${i}`, ...(Object.values(clearSpot(built, 100, 50, 10)) as [number, number])));
  for (const a of built) for (const b of built) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 9.5, `${a.id} y ${b.id} separadas`);
  assert.ok(built.every((p) => Math.hypot(p.x - 100, p.z - 50) < 60), "sin irse lejos");
});
test("sin ningún hueco cerca, se pone donde se pidió", () => {
  const full = Array.from({ length: 1600 }, (_, i) => piece(`x${i}`, (i % 40) * 3 - 60, Math.floor(i / 40) * 3 - 60)); assert.deepEqual(clearSpot(full, 0, 0, 10), { x: 0, z: 0 });
});
