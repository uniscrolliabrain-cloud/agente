// SOP_RECETAS_CALIDAD_V1 - comprobaciones estáticas de "cómo es una receta buena".
// Se aplican a las recetas de agencia y, desde N10, a todo el catálogo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { comprobarEstructura } from "./sops-reglas.ts";

export { APARTADOS, LEGACY_EXACTAS, comprobarEstructura } from "./sops-reglas.ts";

test("N3: las 12 recetas históricas cumplen la estructura de receta buena", () => {
  assert.ok(agencySops.length >= 12);
  const ids = new Set(agencySops.map((s) => s.id));
  for (const sop of agencySops) comprobarEstructura(sop, ids, false);
});

test("triggers: las cuatro recetas con horario quedan sin disparo automático (manual o sprint)", () => {
  for (const id of ["follow-up-3-dias", "recordar-pago-vencido", "conciliacion-mensual", "resumen-negocio"]) {
    const sop = agencySops.find((s) => s.id === id);
    assert.ok(sop, `${id} debe existir`);
    assert.equal(sop.trigger.type, "api", `${id} no debe llevar cron`);
    assert.equal(sop.trigger.value, "", `${id} no debe tener horario`);
  }
});

test("N3: la conciliación suma con calculate, no con el modelo", () => {
  const sop = agencySops.find((s) => s.id === "conciliacion-mensual");
  assert.ok(sop);
  const calculos = sop.steps.filter((s) => s.tool === "calculate");
  assert.ok(calculos.length >= 4, "conteos y sumas de cobradas y pendientes deben ser pasos calculate");
  assert.ok(calculos.some((s) => (s.params as { op?: string; money?: boolean; field?: string }).op === "sum" && (s.params as { money?: boolean }).money === true));
  const modelos = sop.steps.filter((s) => s.tool === "llm_generate");
  assert.equal(modelos.length, 1, "un solo paso de modelo para explicar las cifras calculadas");
  assert.match(String((modelos[0]!.params as { instruction?: string }).instruction), /No sumes ni cuentes tú/);
});
