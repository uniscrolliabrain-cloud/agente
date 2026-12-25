import assert from "node:assert/strict";
import { test } from "node:test";
import { BIG_CHUNK, BIG_CHUNKS, BIG_HALF, BIG_SEED, bigDocSchema, isBigDoc, storedWorldDocSchema, toBigDoc, worldDocSchema } from "../../../packages/domain/src/world-doc";
import { chunkIndexAt, chunkKey, chunkProps, dockOf, farCells, heightAt, pickQuality, SPAWN, surfaceAt, WATER_Y, waveAt, ZONES, zoneAt } from "../src/workspaces/world-studio-v1/live/worldgen";
import { chunkBudget, chunksToDrop, farHideRadius, lodFor, planChunks } from "../src/workspaces/world-studio-v1/live/streaming";
import { emptyWorld } from "../src/workspaces/world-studio-v1/live/doc";

const S = BIG_SEED;

test("la misma semilla da siempre el mismo mundo y otra semilla da otro", () => {
  assert.equal(heightAt(S, 123.4, -567.8), heightAt(S, 123.4, -567.8));
  assert.equal(heightAt(S + 1, 123.4, -567.8), heightAt(S + 1, 123.4, -567.8));
  const a = chunkProps(S, 12, 19), b = chunkProps(S, 12, 19);
  assert.deepEqual(a, b);
  assert.notEqual(heightAt(S, 300, 40), heightAt(S + 1, 300, 40));
  assert.notDeepEqual(chunkProps(S, 12, 19), chunkProps(S + 1, 12, 19));
});

test("el mundo mide 4 x 4 km y se parte en 40 x 40 trozos de 100 m", () => {
  assert.equal(BIG_CHUNK, 100); assert.equal(BIG_CHUNKS, 40); assert.equal(BIG_HALF * 2, 4000);
  assert.equal(chunkIndexAt(-2000), 0); assert.equal(chunkIndexAt(1999.9), 39); assert.equal(chunkIndexAt(-0.1), 19); assert.equal(chunkIndexAt(0), 20);
  assert.equal(chunkIndexAt(-99999), 0); assert.equal(chunkIndexAt(99999), 39);
});

test("los trozos encajan sin escalones ni grietas", () => {
  const borde = 20 * BIG_CHUNK - BIG_HALF; // frontera entre el trozo 19 y el 20
  for (const z of [-1500, -320.5, 20, 480.25, 1630]) {
    const izq = heightAt(S, borde - 0.001, z), der = heightAt(S, borde + 0.001, z);
    assert.ok(Math.abs(izq - der) < 0.01, `escalón de ${Math.abs(izq - der)} en z=${z}`);
    // La altura del borde es la misma la mire quien la mire: el trozo de la izquierda y el de la derecha usan la misma función.
    assert.equal(heightAt(S, borde, z), heightAt(S, borde, z));
  }
});

test("hay prado, lago, isla y montañas donde toca", () => {
  assert.ok(heightAt(S, SPAWN.x, SPAWN.z) > WATER_Y + 1);
  assert.equal(surfaceAt(S, SPAWN.x, SPAWN.z), "prado");
  assert.ok(heightAt(S, 200, 20) < WATER_Y - 3, "el lago está hondo");
  assert.equal(surfaceAt(S, 200, 20), "fondo");
  assert.ok(heightAt(S, 560, 40) > WATER_Y + 1, "la isla sobresale");
  assert.equal(surfaceAt(S, 560, 40), "bosque");
  assert.ok(heightAt(S, -1980, -1980) > 60, "las montañas del borde son altas");
  assert.ok(ZONES.every((z) => typeof z === "string") && new Set([0, 1, 2, 3, 4].map((i) => zoneAt(S, 560 + Math.cos(i * 1.2566) * 60, 40 + Math.sin(i * 1.2566) * 60))).size >= 3);
});

test("el muelle está en la orilla oeste y se llega andando desde el prado", () => {
  const d = dockOf(S), largo = d.length;
  assert.ok(heightAt(S, d.x - largo / 2 + 1, d.z) > WATER_Y, "el muelle nace en tierra");
  assert.ok(heightAt(S, d.x + largo / 2 - 1, d.z) < WATER_Y, "el muelle entra en el agua");
  assert.ok(heightAt(S, d.box.x, d.box.z) < WATER_Y, "la barca flota");
  let tierra = 0, pasos = 0;
  for (let t = 0; t <= 1; t += 0.02) { pasos++; if (heightAt(S, SPAWN.x + (d.x - SPAWN.x) * t, SPAWN.z + (d.z - SPAWN.z) * t) > WATER_Y) tierra++; }
  assert.ok(tierra / pasos > 0.85, "el camino del prado al muelle es por tierra");
  assert.ok(Math.hypot(d.x - SPAWN.x, d.z - SPAWN.z) < 900, "el muelle no queda al otro lado del mundo");
});

test("cada trozo tiene plantas y árboles con identificador propio, sin pasarse de cantidad", () => {
  const total = new Set<string>(); let gigantes = 0, prado = 0;
  for (const [cx, cz] of [[18, 19], [18, 20], [24, 20], [5, 20], [26, 19]] as const) {
    const props = chunkProps(S, cx, cz);
    assert.ok(props.length > 10 && props.length < 260, `trozo ${cx},${cz}: ${props.length}`);
    for (const p of props) { assert.ok(!total.has(p.id), p.id); total.add(p.id); if (p.kind === "gigante") { gigantes++; const alto = 44 * p.s + 4; assert.ok(alto >= 40 && alto <= 80, `gigante de ${alto} m`); } if (p.kind === "arbol" || p.kind === "pino") prado++; }
  }
  assert.ok(gigantes > 0, "la isla tiene árboles gigantes"); assert.ok(prado > 0, "el prado tiene árboles");
});

test("los trozos cercanos se piden, los de delante antes y los que sobran se sueltan", () => {
  const plan = planChunks(SPAWN.x, SPAWN.z, 2, 0, 0);
  assert.equal(plan.length, chunkBudget(2)); assert.equal(plan[0]!.lod, 0);
  assert.ok(plan.every((w) => w.cx >= 0 && w.cx < BIG_CHUNKS && w.cz >= 0 && w.cz < BIG_CHUNKS));
  assert.equal(lodFor(0), 0); assert.equal(lodFor(1), 0); assert.equal(lodFor(2), 1); assert.equal(lodFor(4), 2);
  const andando = planChunks(0, 0, 3, 9, 0);
  assert.ok(andando[0]!.ahead, "lo primero que se pide es lo que hay hacia donde vas");
  assert.ok(andando.filter((w) => w.ahead).every((w) => w.cx > chunkIndexAt(0)));
  const keys = plan.map((w) => w.key);
  assert.deepEqual(chunksToDrop([...keys, "99,99"], keys), ["99,99"]);
  // El fondo del mapa no pide trozos que no existen.
  assert.ok(planChunks(-BIG_HALF + 1, -BIG_HALF + 1, 3).every((w) => w.cx >= 0 && w.cz >= 0));
});

test("el mapa lejano tapa el hueco de los trozos cargados y enseña montañas a kilómetros", () => {
  const cells = farCells(S, SPAWN.x, SPAWN.z, farHideRadius(2));
  assert.ok(cells.length > 1000);
  assert.ok(cells.every((c) => Math.max(Math.abs(c.x - SPAWN.x), Math.abs(c.z - SPAWN.z)) >= farHideRadius(2)));
  assert.ok(cells.some((c) => c.y > 60), "se ven montañas lejanas");
});

test("el agua se mueve con olas pequeñas y siempre igual", () => {
  assert.equal(waveAt(10, 20, 3), waveAt(10, 20, 3));
  assert.notEqual(waveAt(10, 20, 3), waveAt(10, 20, 4));
  for (let t = 0; t < 20; t += 0.7) assert.ok(Math.abs(waveAt(t * 37, -t * 11, t)) < 0.3);
});

test("la calidad se elige según el móvil", () => {
  assert.equal(pickQuality({ cores: 2, memory: 2, coarse: true }), "baja");
  assert.equal(pickQuality({ cores: 6, memory: 4, coarse: true }), "media");
  assert.equal(pickQuality({ cores: 8, memory: 8, coarse: false }), "alta");
});

test("el mundo v2 se guarda con semilla y solo lo que cambia; los mundos v1 siguen valiendo", () => {
  const settings = { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false };
  const v2 = { v: 2 as const, name: "El gran mundo", seed: S, settings, built: [], cut: ["20,19,4"] };
  assert.equal(bigDocSchema.parse(v2).cut.length, 1);
  assert.equal(storedWorldDocSchema.parse(v2).v, 2);
  assert.equal(bigDocSchema.safeParse({ ...v2, x: 1 }).success, false);
  assert.equal(bigDocSchema.safeParse({ ...v2, name: "" }).success, false);
  assert.equal(bigDocSchema.safeParse({ ...v2, seed: -1 }).success, false);
  assert.equal(bigDocSchema.safeParse({ ...v2, built: [{ id: "a", asset: "x", name: "n", kind: "objeto", x: 3000, z: 0, ry: 0, s: 1 }] }).success, false);
  const v1 = worldDocSchema.parse(emptyWorld("Plaza"));
  assert.equal(isBigDoc(v1), false);
  assert.equal(storedWorldDocSchema.parse(v1).v, 1);
  const big = toBigDoc(v1);
  assert.equal(isBigDoc(big), true); assert.equal(big.seed, S); assert.equal(big.built.length, v1.pieces.length); assert.deepEqual(big.cut, []);
  assert.equal(toBigDoc(big), big);
});
