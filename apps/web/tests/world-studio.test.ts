import assert from "node:assert/strict";
import { test } from "node:test";
import { createMorphGesture, HOLD_MS, settlePage, STEP_PX, wrap } from "../src/workspaces/world-studio-v1/gestures";
import { coveredBy } from "../src/workspaces/world-studio-v1/useCovered";
import { ALL_FAMILIES, FAMILIES, familiesFor, findTool } from "../src/workspaces/world-studio-v1/tools";

function rig() {
  const log: string[] = []; let pending: (() => void) | null = null, ms = 0;
  const g = createMorphGesture(() => ({ onTap: () => log.push("usar"), onHold: () => log.push("mantener"), onStep: (d) => log.push(d > 0 ? "siguiente" : "anterior") }),
    { set: (fn, t) => { pending = fn; ms = t; return 1; }, clear: () => { pending = null; } });
  return { g, log, wait: () => { const f = pending; pending = null; f?.(); }, armed: () => pending !== null, ms: () => ms };
}

test("tocar usa la herramienta una sola vez, aunque el dedo tiemble", () => {
  const r = rig(); r.g.down(1, 100, 100); r.g.move(1, 105, 103); r.g.up(1);
  assert.deepEqual(r.log, ["usar"]); assert.equal(r.armed(), false);
});
test("mantener pulsado cambia y no ejecuta ni sigue cambiando al arrastrar", () => {
  const r = rig(); r.g.down(1, 100, 100); assert.equal(r.ms(), HOLD_MS); r.wait(); r.g.move(1, 260, 100); r.g.up(1);
  assert.deepEqual(r.log, ["mantener"]);
});
test("deslizar recorre en los dos sentidos y anula la pulsación larga", () => {
  const r = rig(); r.g.down(1, 100, 100); r.g.move(1, 100 + STEP_PX * 2 + 1, 104); assert.equal(r.armed(), false);
  r.g.move(1, 100 + STEP_PX, 104); r.g.up(1);
  assert.deepEqual(r.log, ["siguiente", "siguiente", "anterior"]);
});
test("arrastrar en vertical, un segundo dedo o una interrupción no hacen nada", () => {
  const a = rig(); a.g.down(1, 0, 0); a.g.move(1, 2, 40); a.g.move(1, 90, 40); a.g.up(1); assert.deepEqual(a.log, []);
  const b = rig(); b.g.down(1, 0, 0); assert.equal(b.g.down(2, 50, 0), false); b.wait(); b.g.move(1, 90, 0); b.g.up(2); b.g.up(1); assert.deepEqual(b.log, []); assert.equal(b.g.active(), false);
  const c = rig(); c.g.down(1, 0, 0); c.g.cancel(1); c.wait(); c.g.up(1); assert.deepEqual(c.log, []);
});
test("el recorrido es circular", () => { assert.equal(wrap(4, 4), 0); assert.equal(wrap(-1, 4), 3); });
test("las pantallas cambian con recorrido o con impulso, y no se salen", () => {
  assert.equal(settlePage(1, -120, 390, 3), 2); assert.equal(settlePage(1, 120, 390, 3), 0); assert.equal(settlePage(1, -40, 390, 3), 1);
  assert.equal(settlePage(1, -40, 390, 3, -0.8), 2); assert.equal(settlePage(2, -300, 390, 3), 2); assert.equal(settlePage(0, 300, 390, 3), 0);
});
test("cada herramienta tiene identidad propia y las familias son cortas", () => {
  const ids = Object.values(FAMILIES).flatMap((f) => f.tools.map((t) => t.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const f of ALL_FAMILIES) assert.ok(f.tools.length >= 3 && f.tools.length <= 5, f.id);
  assert.equal(findTool("rotar")?.label, "Rotar"); assert.equal(findTool("nada"), null);
});
test("lo seleccionado decide qué familias van primero", () => {
  assert.equal(familiesFor(null)[0]?.id, "construir"); assert.equal(familiesFor("edificio")[0]?.id, "transformar");
  assert.equal(familiesFor("personaje")[0]?.id, "persona"); assert.equal(familiesFor("terreno")[0]?.id, "suelo"); assert.ok(familiesFor("vehiculo").some((f) => f.id === "vehiculo"));
});
test("el estudio cede al chat solo lo que la hoja tapa", () => {
  assert.equal(coveredBy(604, 604, null), 0); assert.equal(coveredBy(604, 604, 400), 204);
  assert.equal(coveredBy(604, 604, 640), 0); assert.equal(coveredBy(604, 604, 0), 604); assert.equal(coveredBy(604, 604, -20), 604);
});
