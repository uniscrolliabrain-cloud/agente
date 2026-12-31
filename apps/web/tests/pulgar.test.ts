// Los botones de abajo: gestos, orden, campana y dónde se queda la pantalla al soltarla. Y el menú y los mazos que salen de ellos.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ALTO_PX, MAS_MS, QUIETO_MS, SIN_GUSTO, campana, creaGesto, devuelve, enseña, marca, ordena, posa, quita, siguiente } from "../src/lib/pulgar.ts";
import { aparta, baraja, sigue } from "../src/lib/mazo.ts";
import { DE_LA_EMPRESA, alcanza, coloca, filas, type Puertas } from "../src/components/menu-filas.ts";
import { APPS } from "../src/workspaces/escritorio-v1/catalogo.ts";

const CAPAS = [{ id: "menu" }, { id: "apps" }, { id: "rueda" }, { id: "campana" }], ids = (c: readonly { id: string }[]) => c.map((x) => x.id);

function dedo() {
  const hecho: string[] = []; let pendiente: { fn: () => void; ms: number } | null = null;
  const g = creaGesto(() => ({ toca: () => hecho.push("toca"), siguiente: () => hecho.push("siguiente"), dice: () => hecho.push("dice"), explica: () => hecho.push("explica"), quieto: () => hecho.push("quieto"), asoma: (a) => hecho.push(`asoma:${a}`), decide: (a) => hecho.push(`decide:${a}`), fin: () => undefined }), { set: (fn, ms) => (pendiente = { fn, ms }), clear: () => { pendiente = null; } });
  return { g, hecho, espera: () => pendiente };
}
test("un toque abre aunque el dedo tiemble", () => {
  const { g, hecho } = dedo(); g.down(1, 0, 0); g.move(1, 8, 9); g.up(1); assert.deepEqual(hecho, ["toca"]);
});
test("a la derecha pasa al siguiente, uno por tramo, y no abre nada", () => {
  const { g, hecho } = dedo(); g.down(1, 0, 0); g.move(1, 30, 3); g.move(1, 72, 3); g.up(1); assert.deepEqual(hecho, ["siguiente", "siguiente"]);
});
test("a la izquierda dice qué es y sin soltar lo explica", () => {
  const { g, hecho, espera } = dedo(); g.down(1, 0, 0); g.move(1, -30, 0); assert.equal(espera()!.ms, MAS_MS); espera()!.fn(); g.move(1, 60, 0); g.up(1); assert.deepEqual(hecho, ["dice", "explica"]);
});
test("arriba y abajo se cumplen al soltar, y se puede echar atrás", () => {
  const { g, hecho } = dedo(); g.down(1, 0, 0); g.move(1, 0, -ALTO_PX - 5); g.up(1); g.down(1, 0, 0); g.move(1, 0, 40); g.move(1, 0, 4); g.up(1);
  assert.deepEqual(hecho, ["asoma:arriba", "decide:arriba", "asoma:abajo", "asoma:null"]);
});
test("el dedo quieto enseña la lista y al soltar no abre", () => {
  const { g, hecho, espera } = dedo(); g.down(1, 0, 0); assert.equal(espera()!.ms, QUIETO_MS); espera()!.fn(); g.up(1); assert.deepEqual(hecho, ["quieto"]);
});
test("lo importante va primero, lo quitado se va y siempre puede volver", () => {
  const g = marca(SIN_GUSTO, "rueda"); assert.deepEqual(ids(ordena(CAPAS, g)), ["rueda", "menu", "apps", "campana"]); assert.deepEqual(marca(g, "rueda").importa, []);
  const f = quita(g, "rueda"); assert.deepEqual(ids(ordena(CAPAS, f)), ["menu", "apps", "campana"]); assert.equal(ordena(CAPAS, devuelve(f, "rueda")).length, 4);
  assert.equal(ordena([{ id: "volver", fija: true }, ...CAPAS], g)[0]!.id, "volver");
  assert.equal(ordena(CAPAS, { importa: [], fuera: ids(CAPAS) }).length, 4, "un botón nunca se queda vacío");
  assert.equal(siguiente(CAPAS, "campana"), "menu"); assert.equal(enseña(CAPAS, "ya no está").id, "menu");
});
test("el toque no deja un clic suelto que cierre lo que acaba de abrir", () => {
  const pulgar = readFileSync(new URL("../src/components/Pulgar.tsx", import.meta.url), "utf8");
  assert.match(pulgar, /sinEco = \{ onTouchEnd: [^\n]+preventDefault\(\)/); assert.match(pulgar, /className="pu-boton"[^\n]+\{\.\.\.sinEco\}/);
});
test("al menú de abajo no le falta ningún sitio de la app", () => {
  const nada = () => undefined, p: Puertas = { ir: nada, canal: nada, talk: nada, perfil: nada, chatNuevo: nada, buscar: nada, ajustes: nada, empresa: nada, codigo: nada, observar: nada, menuDeAntes: nada, agentes: [{ id: "laia", title: "LAIA" }] };
  const f = filas(p), hay = new Set(alcanza(f));
  for (const a of APPS) if ("va" in a.abre) assert.ok(hay.has(a.abre.va), `falta ${a.nombre}`);
  for (const m of DE_LA_EMPRESA) assert.ok(hay.has(m), `falta ${m}`);
  const todas = (x: typeof f): typeof f => x.flatMap((y) => [y, ...todas(y.dentro ?? [])]);
  for (const x of todas(f)) { assert.ok(x.que && x.que.length <= 32, `${x.label}: explicación corta`); assert.ok(x.abre || x.dentro?.length, `${x.label} no lleva a nada`); }
  const o = ids(coloca(f, { arriba: ["ajustes"], abajo: ["buscar"] })); assert.equal(o[0], "ajustes"); assert.equal(o.at(-1), "buscar"); assert.equal(o.length, f.length);
});
test("lo que importa menos baja en su mazo, pero no desaparece", () => {
  const c = [{ id: "a" }, { id: "b" }, { id: "c" }], m = aparta({}, "a"); assert.deepEqual(ids(baraja(c, m)), ["b", "c", "a"]); assert.deepEqual(ids(baraja(c, aparta(m, "b"))), ["c", "a", "b"]);
  assert.equal(sigue(c, "c"), "a"); assert.equal(Object.keys(aparta({ a: 1, b: 1 }, "c", 2)).length, 2);
});

test("la campana solo se enciende con algo nuevo y su color dice si urge", () => {
  const a = (type: string, createdAt: string, read = false) => ({ type, createdAt, read });
  const lunes = "2026-12-28T10:00:00Z", martes = "2026-12-29T10:00:00Z";
  assert.equal(campana([a("escalate", lunes)], martes), null);
  assert.equal(campana([a("escalate", martes, true)], lunes), null);
  assert.equal(campana([a("task-done", martes)], lunes), "normal");
  assert.equal(campana([a("task-done", martes), a("review", martes)], lunes), "decide");
  assert.equal(campana([a("review", martes), a("escalate", martes)], lunes), "urgente");
});

test("la pantalla se queda a media altura si se deja ahí, y un tirón la lleva al final", () => {
  assert.equal(posa(.5, 0), .5); assert.equal(posa(.1, 0), 0); assert.equal(posa(.9, 0), 1); assert.equal(posa(.3, 1), 1); assert.equal(posa(.7, -1), 0);
});
