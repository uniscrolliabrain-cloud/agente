// Los botones de abajo: capas, gestos, campana y dónde se queda la pantalla al soltarla.
import assert from "node:assert/strict";
import test from "node:test";
import { DELANTE, HONDA_MS, OTRA_MS, alFrente, campana, creaGesto, desliza, enseña, honda, ordena, posa } from "../src/lib/pulgar.ts";

const CAPAS = [{ id: "menu" }, { id: "apps", subs: ["drive", "agenda"] }, { id: "rueda" }, { id: "campana" }];

test("la pulsación profunda recorre las cuatro capas y vuelve a la primera", () => {
  let v = DELANTE; const vistas = CAPAS.map(() => { v = honda(CAPAS, v); return enseña(CAPAS, v).capa.id; });
  assert.deepEqual(vistas, ["apps", "rueda", "campana", "menu"]);
});

test("a la derecha entra en lo de dentro y la profunda devuelve arriba", () => {
  const { vista } = desliza(CAPAS, { capa: "apps", sub: null }, 1);
  assert.equal(enseña(CAPAS, vista).sub, "drive");
  assert.deepEqual(honda(CAPAS, vista), { capa: "apps", sub: null });
});

test("a la izquierda trae la capa al frente, pero no al salir de lo de dentro ni por encima de «Volver»", () => {
  assert.equal(desliza(CAPAS, { capa: "rueda", sub: null }, -1).alFrente, "rueda");
  assert.equal(desliza(CAPAS, { capa: "rueda", sub: null }, -1, true).alFrente, undefined);
  assert.deepEqual(ordena(CAPAS, alFrente(CAPAS, "rueda")).map((c) => c.id), ["rueda", "menu", "apps", "campana"]);
  const conVolver = [{ id: "volver", fija: true }, ...CAPAS];
  assert.equal(ordena(conVolver, alFrente(conVolver, "rueda"))[0]!.id, "volver");
});

test("un toque abre; mantener cambia de capa y al soltar no abre nada", () => {
  const hecho: string[] = []; let pendiente: { fn: () => void; ms: number } | null = null;
  const g = creaGesto(() => ({ toca: () => hecho.push("toca"), honda: () => hecho.push("honda"), paso: (d) => hecho.push(`paso${d}`), vertical: (d) => hecho.push(`vertical${d}`), fin: () => undefined }), { set: (fn, ms) => (pendiente = { fn, ms }), clear: () => { pendiente = null; } });
  g.down(1, 0, 0); assert.equal(pendiente!.ms, HONDA_MS); g.up(1); assert.deepEqual(hecho, ["toca"]);
  hecho.length = 0; g.down(1, 0, 0); pendiente!.fn(); assert.equal(pendiente!.ms, OTRA_MS); pendiente!.fn(); g.move(1, -30, 0); g.up(1);
  assert.deepEqual(hecho, ["honda", "honda", "paso-1"]);
  hecho.length = 0; g.down(1, 0, 0); g.move(1, 0, 40); g.up(1); assert.deepEqual(hecho, ["vertical1"]);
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
