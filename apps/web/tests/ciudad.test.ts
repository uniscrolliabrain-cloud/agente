// Pruebas de la ciudad y de los sitios con vida: el suelo, los locales, las paradas, los vecinos y el recorrido del autobús.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ACTIVIDADES, COSAS, HUERTOS, PARADAS, SITIOS_VIDA, VECINOS_CIUDAD } from "../../../packages/domain/src/vida";
import { BIG_SEED, bigDocSchema } from "../../../packages/domain/src/world-doc";
import { alturaCiudad, cabeCiudad, CIUDAD, dondeVecino, EN_PARQUE, enCiudad, L_ANCHO, L_FONDO, LOCALES, paradaCerca, paradas, PARQUE, PISOS, SITIO_VECINO, sitioVida } from "../src/workspaces/world-studio-v1/live/campus/ciudad-datos";
import { localesSolidos, vuelta } from "../src/workspaces/world-studio-v1/live/campus/ciudad";
import { dentroCampus, ORIGEN, ZONAS } from "../src/workspaces/world-studio-v1/live/campus/plano";
import { Indice } from "../src/workspaces/world-studio-v1/live/campus/solidos";
import { vaEnMentes, vecinosCiudad } from "../src/workspaces/world-studio-v1/live/seres";
import { sitiosDelMundo } from "../src/workspaces/world-studio-v1/live/viaje";
import { heightAt, SPAWN } from "../src/workspaces/world-studio-v1/live/worldgen";

const S = BIG_SEED;
test("la ciudad es llana, se funde con el prado y no toca ni el campus ni el punto de partida", () => {
  assert.equal(alturaCiudad(CIUDAD.x + 40, CIUDAD.z - 30, 99), CIUDAD.y); assert.equal(alturaCiudad(SPAWN.x, SPAWN.z, 9.5), 9.5);
  for (let a = 0; a < 6.3; a += 0.2) for (let r = 60; r < 170; r += 1) { const f = (q: number) => { const x = CIUDAD.x + Math.cos(a) * q, z = CIUDAD.z + Math.sin(a) * q; return alturaCiudad(x, z, heightAt(S, x, z)); }; assert.ok(Math.abs(f(r) - f(r + 1)) < 1, "sin escalones"); }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) assert.ok(!dentroCampus(CIUDAD.x + x * CIUDAD.hx, CIUDAD.z + z * CIUDAD.hz, 26)); assert.ok(!enCiudad(SPAWN.x, SPAWN.z, 60));
});
test("si alguien ya construyó ahí, la ciudad no se pone encima; y el mundo guarda si la tiene", () => {
  assert.ok(cabeCiudad([{ x: 0, z: 0 }])); assert.ok(!cabeCiudad([{ x: CIUDAD.x + 10, z: CIUDAD.z }]));
  const doc = { v: 2, name: "Mundo", seed: S, settings: { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 2, snap: true, names: false }, built: [], cut: [] }; assert.ok(bigDocSchema.safeParse(doc).success, "los mundos de antes siguen valiendo"); assert.ok(bigDocSchema.safeParse({ ...doc, settings: { ...doc.settings, ciudad: true } }).success);
});
test("cada sitio en el que se hace algo existe en el mundo y se llega a él", () => {
  const campus = new Set(ZONAS.map((q) => q.id)), ciudad = new Set([...LOCALES.map((l) => l.id), ...Object.keys(EN_PARQUE), "parque"]); for (const id of Object.keys(SITIOS_VIDA)) assert.ok(campus.has(id) || ciudad.has(id) || id === "muelle", id);
  const usados = new Set([...Object.values(ACTIVIDADES).flatMap((a) => a.en), ...Object.values(COSAS).flatMap((c) => c.en), ...HUERTOS, "punto-limpio"]); for (const id of Object.keys(SITIOS_VIDA)) assert.ok(usados.has(id), `${id}: hay algo que hacer`);
  for (const l of LOCALES) assert.equal(sitioVida(S, CIUDAD.x + l.x, CIUDAD.z + l.z, true), l.id); for (const [id, q] of Object.entries(EN_PARQUE)) assert.equal(sitioVida(S, CIUDAD.x + q.x, CIUDAD.z + q.z, true), id);
  assert.equal(sitioVida(S, CIUDAD.x + 42, CIUDAD.z + 33, true), "parque"); assert.equal(sitioVida(S, CIUDAD.x + 42, CIUDAD.z + 33, false), null, "sin ciudad no hay tiendas en el prado"); const h = ZONAS.find((q) => q.id === "huerto")!; assert.equal(sitioVida(S, ORIGEN.x + h.x, ORIGEN.z + h.z, true), "huerto");
});
test("los edificios no se pisan y a todos los locales se entra andando", () => {
  const cajas = [...LOCALES.map((l) => ({ id: l.id, x: l.x, z: l.z, w: L_ANCHO + 0.5, d: L_FONDO + 0.5 })), ...PISOS.map((p, i) => ({ id: `pisos-${i}`, x: p.x, z: p.z, w: 20.6, d: 12.6 })), { id: "parque", ...PARQUE }];
  for (const [i, a] of cajas.entries()) for (const b of cajas.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2, `${a.id} y ${b.id}`);
  const ind = new Indice(); for (const l of LOCALES) { const o = localesSolidos(l); ind.poner(l.id, o.solidos, o.suelos); }
  for (const l of LOCALES) { const s = l.sur ? 1 : -1; for (let q = 9; q > 2.2; q -= 0.2) { const z = l.z + s * q, y = ind.suelo(l.x, z, 0.2, 0.1); assert.ok(!ind.empuja(l.x, z, y, 0.34).tocado, `${l.id}: la puerta está libre a ${q.toFixed(1)} m`); } assert.ok(ind.empuja(l.x + L_ANCHO / 2, l.z, 0.16, 0.34).tocado, `${l.id}: las paredes paran`); }
});
test("las paradas están en su sitio y el autobús da la vuelta sin saltos", () => {
  const p = paradas(S); assert.deepEqual(Object.keys(p).sort(), Object.keys(PARADAS).sort()); for (const [id, q] of Object.entries(p)) { assert.equal(paradaCerca(S, q.x, q.z), id); assert.ok(alturaCiudad(q.x, q.z, heightAt(S, q.x, q.z)) > 0.5, `${id} está en tierra`); }
  let a = vuelta(0); for (let s = 0.25; s < 4 * 144 + 5; s += 0.25) { const b = vuelta(s), g = Math.abs(((b.ry - a.ry + 540) % 360) - 180); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.4, `salto en ${s}`); assert.ok(g < 4 || g > 356, `giro brusco en ${s}: ${g}`); assert.ok(b.k > 0, "nunca se queda clavado"); a = b; }
});
test("los vecinos cambian de sitio y de conversación cuando salen adelante", () => {
  assert.deepEqual(Object.keys(SITIO_VECINO).sort(), Object.keys(VECINOS_CIUDAD).sort()); const antes = vecinosCiudad(null), bien = { ayuda: { rosa: { paso: 4, en: 0, llevaba: {} } } }, luego = vecinosCiudad(bien), r0 = antes.find((c) => c.id === "ciudad-rosa")!, r1 = luego.find((c) => c.id === "ciudad-rosa")!;
  assert.ok(enCiudad(r0.x, r0.z) && enCiudad(r1.x, r1.z)); assert.notEqual(r0.x, r1.x); assert.notEqual(r0.saludo, r1.saludo); assert.equal(r1.role, "Pastelera del barrio"); assert.deepEqual(dondeVecino(bien, "tomas"), dondeVecino(null, "tomas"), "ayudar a una no mueve a los demás"); assert.ok(antes.every((c) => vaEnMentes(c.id)), "su ficha se guarda aparte");
  assert.ok(sitiosDelMundo(S, true, true).some((q) => q.id === "ciudad")); assert.ok(!sitiosDelMundo(S, true).some((q) => q.id === "ciudad"));
});
