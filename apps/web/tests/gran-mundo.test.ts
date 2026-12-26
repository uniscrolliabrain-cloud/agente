import assert from "node:assert/strict";
import { test } from "node:test";
import { BIG_CHUNK, BIG_CHUNKS, BIG_HALF, BIG_SEED, bigDocSchema, isBigDoc, storedWorldDocSchema, toBigDoc, worldDocSchema } from "../../../packages/domain/src/world-doc";
import { BOUNCE_COLORS, BOUNCE_HEIGHT, bounceRadius, bounceTop, chunkIndexAt, chunkKey, chunkProps, dockOf, farCells, heightAt, ISLAND, islandLanding, LAKE, nearPathTiles, PATH_COLORS, pathsOf, pickQuality, SPAWN, surfaceAt, trailBrightness, TRAIL_SECONDS, treeClimb, WATER_Y, waveAt, zipLineOf, ZONES, zoneAt } from "../src/workspaces/world-studio-v1/live/worldgen";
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
  assert.ok(heightAt(S, 0, 20) < WATER_Y - 3, "el lago está hondo");
  assert.equal(surfaceAt(S, 0, 20), "fondo");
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
  for (const [cx, cz] of [[15, 20], [24, 20], [25, 20], [26, 19], [5, 20]] as const) {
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

test("la tirolina sale del mirador, acaba junto al camino del muelle y el cable no toca el suelo", () => {
  const z = zipLineOf(S);
  assert.equal(zipLineOf(S), z, "siempre la misma tirolina");
  assert.ok(heightAt(S, z.a.x, z.a.z) > 18, "la salida está arriba, en el mirador");
  assert.ok(heightAt(S, z.b.x, z.b.z) < 12, "la llegada está abajo, en el prado");
  assert.ok(z.length > 150, `tirolina de ${z.length} m`);
  assert.ok(z.platB > heightAt(S, z.b.x, z.b.z) + 4, "la torre del final se levanta del suelo");
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, x = z.a.x + (z.b.x - z.a.x) * t, zz = z.a.z + (z.b.z - z.a.z) * t, y = z.a.y + (z.b.y - z.a.y) * t;
    assert.ok(y - heightAt(S, x, zz) >= 2.5, `el cable se acerca al suelo en t=${t}`);
  }
  assert.ok(Math.abs(z.b.z - 20) < 1 && z.b.x > SPAWN.x && z.b.x < dockOf(S).x, "la torre está entre el prado y el muelle");
});

test("hay tres caminos de colores que salen de la orilla de la isla y llevan a tres zonas del bosque", () => {
  const paths = pathsOf(S), landing = islandLanding(S);
  assert.equal(paths.length, 3);
  assert.equal(new Set(paths.map((p) => p.color)).size, 3);
  assert.deepEqual(paths.map((p) => p.zone), ["cristal", "setas", "flores"]);
  assert.deepEqual(paths.map((p) => p.color), [...PATH_COLORS]);
  for (const path of paths) {
    assert.ok(path.tiles.length >= 20, `camino ${path.zone} de ${path.tiles.length} baldosas`);
    const first = path.tiles[0]!, last = path.tiles.at(-1)!;
    assert.ok(Math.hypot(first.x - landing.x, first.z - landing.z) < 16, "el camino nace en la orilla");
    assert.equal(zoneAt(S, last.x, last.z), path.zone, "el camino acaba en su zona");
    assert.ok(Math.hypot(last.x - landing.x, last.z - landing.z) > 80, "el camino entra en la isla");
    for (const tile of path.tiles) { assert.ok(Math.abs(tile.y - heightAt(S, tile.x, tile.z) - 0.08) < 0.01); assert.ok(heightAt(S, tile.x, tile.z) >= 0.3, "sin baldosas en el agua"); }
    assert.equal(new Set(path.tiles.map((t) => t.id)).size, path.tiles.length, "cada baldosa tiene su número");
  }
  assert.equal(new Set(paths.flatMap((p) => p.tiles.map((t) => t.id))).size, paths.reduce((n, p) => n + p.tiles.length, 0));
});

test("al pisar un camino se encienden sus baldosas y se apagan solas detrás", () => {
  const paths = pathsOf(S), tile = paths[0]!.tiles[5]!;
  assert.ok(nearPathTiles(paths, tile.x, tile.z, 3.6).some((t) => t.id === tile.id));
  assert.equal(nearPathTiles(paths, tile.x + 500, tile.z, 3.6).length, 0);
  assert.equal(trailBrightness(0), 1);
  assert.ok(trailBrightness(TRAIL_SECONDS / 2) > 0.4 && trailBrightness(TRAIL_SECONDS / 2) < 0.6);
  assert.equal(trailBrightness(TRAIL_SECONDS), 0);
  assert.equal(trailBrightness(TRAIL_SECONDS + 1), 0);
});

test("el bosque de setas tiene setas que rebotan con tres alturas, plantas de luz y árboles con copa para trepar", () => {
  const bounce: { color: string; zone?: string }[] = [], luz: { zone?: string }[] = [], gigantes = [];
  for (let cx = 22; cx < 31; cx++) for (let cz = 18; cz < 26; cz++) for (const p of chunkProps(S, cx, cz)) {
    if (p.kind === "rebote") bounce.push(p); else if (p.kind === "luz") luz.push(p); else if (p.kind === "gigante") gigantes.push(p);
  }
  assert.ok(bounce.length >= 4, `setas de rebote: ${bounce.length}`);
  assert.ok(luz.length >= 5, `plantas de luz: ${luz.length}`);
  assert.ok(bounce.every((p) => p.zone === "setas") && luz.every((p) => p.zone === "setas"));
  assert.ok(bounce.every((p) => BOUNCE_COLORS.includes(p.color as (typeof BOUNCE_COLORS)[number])));
  assert.ok(BOUNCE_HEIGHT["#ff5c5c"]! < BOUNCE_HEIGHT["#b07bff"]! && BOUNCE_HEIGHT["#b07bff"]! < BOUNCE_HEIGHT["#5cc8ff"]!);
  assert.ok(gigantes.length > 0);
  const p = gigantes[0]!;
  const t = treeClimb(p);
  assert.ok(t.restY - p.y >= 25 && t.restY - p.y <= 60, `plataforma a ${Math.round(t.restY - p.y)} m`);
  assert.ok(t.platform > t.trunk && t.trunk > 1);
  const rb = bounce[0]! as (typeof chunkProps extends never ? never : ReturnType<typeof chunkProps>[number]);
  assert.ok(bounceRadius(rb) > 1.5); assert.ok(bounceTop(rb) - rb.y > 1.2);
});

test("el lago es inmenso, rodea la isla y se puede navegar de orilla a orilla", () => {
  assert.ok(LAKE.rx * 2 >= 1600 && LAKE.rz * 2 >= 1500, "el lago mide más de 1,5 km por cada lado");
  // El agua ocupa una parte grande del mundo, no una mancha.
  let agua = 0, total = 0;
  for (let z = -1950; z <= 1950; z += 100) for (let x = -1950; x <= 1950; x += 100) { total++; if (heightAt(S, x, z) < WATER_Y) agua++; }
  const km2 = (agua * 10000) / 1e6;
  assert.ok(km2 > 1.0, `el lago ocupa ${km2.toFixed(2)} km² de ${total} celdas`);
  // La isla está rodeada de agua honda en todas las direcciones: se puede rodear en barco.
  for (let a = 0; a < 360; a += 45) {
    const rad = (a * Math.PI) / 180, x = ISLAND.x + Math.cos(rad) * (ISLAND.r + 110), z = ISLAND.z + Math.sin(rad) * (ISLAND.r + 110);
    assert.ok(heightAt(S, x, z) < -1.5, `agua al rumbo ${a}° junto a la isla (${heightAt(S, x, z).toFixed(1)} m)`);
  }
  // Desde la barca en el muelle hasta la playa de la isla hay camino de agua honda.
  const d = dockOf(S), land = islandLanding(S);
  for (let i = 0; i <= 18; i++) {
    const t = i / 20, x = d.box.x + (land.x - d.box.x) * t, z = d.box.z + (land.z - d.box.z) * t;
    assert.ok(heightAt(S, x, z) < -1.5, `la barca encalla en t=${t} (${heightAt(S, x, z).toFixed(1)} m)`);
  }
  assert.ok(heightAt(S, d.box.x, d.box.z) < -3, "la barca flota en agua honda");
});

test("la isla es grande y casi toda es bosque mágico con árboles gigantes", () => {
  assert.ok(ISLAND.r >= 350, "la isla tiene unos 400 m de radio");
  let bosque = 0, total = 0, secos = 0;
  for (let x = ISLAND.x - ISLAND.r; x <= ISLAND.x + ISLAND.r; x += 20) for (let z = ISLAND.z - ISLAND.r; z <= ISLAND.z + ISLAND.r; z += 20) {
    if (Math.hypot(x - ISLAND.x, z - ISLAND.z) > ISLAND.r * 0.92) continue;
    total++; const s = surfaceAt(S, x, z); if (s === "bosque") bosque++; if (heightAt(S, x, z) > 0.75) secos++;
  }
  assert.ok(bosque / total > 0.95, `solo el ${Math.round((bosque / total) * 100)} % de la isla es bosque`);
  assert.ok(secos / total > 0.95, "la isla está sobre el agua");
  const km2 = (bosque * 400) / 1e6;
  assert.ok(km2 > 0.35, `el bosque de la isla ocupa ${km2.toFixed(2)} km²`);
  // Hay bosque de verdad: muchos árboles gigantes, setas y plantas de luz.
  let gigantes = 0, rebote = 0, luz = 0;
  for (let cx = 20; cx <= 30; cx++) for (let cz = 15; cz <= 25; cz++) for (const p of chunkProps(S, cx, cz)) {
    if (Math.hypot(p.x - ISLAND.x, p.z - ISLAND.z) > ISLAND.r) continue;
    if (p.kind === "gigante") gigantes++; else if (p.kind === "rebote") rebote++; else if (p.kind === "luz") luz++;
  }
  assert.ok(gigantes >= 60, `hay ${gigantes} árboles gigantes en la isla`);
  assert.ok(rebote >= 10, `hay ${rebote} setas que rebotan en la isla`);
  assert.ok(luz >= 10, `hay ${luz} plantas de luz en la isla`);
});
