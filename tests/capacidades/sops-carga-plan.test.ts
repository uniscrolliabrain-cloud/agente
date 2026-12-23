import assert from "node:assert/strict";
import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { planificarCargaSops } from "../../scripts/lib/sops-seed-plan.ts";

test("N9: la carga en una empresa existente solo crea lo que falta y no pisa nada", () => {
  const existentes = [{ id: "primer-contacto" }, { id: "revisar-pipeline" }, { id: "receta-editada-por-el-fundador" }];
  const plan = planificarCargaSops(existentes, agencySops);
  assert.equal(plan.crear.length, agencySops.length - 2);
  assert.ok(!plan.crear.some((sop) => sop.id === "primer-contacto" || sop.id === "revisar-pipeline"));
  assert.deepEqual(plan.existentes.sort(), ["primer-contacto", "revisar-pipeline"]);
  // Repetir la carga no crea nada nuevo.
  const todo = planificarCargaSops(agencySops, agencySops);
  assert.equal(todo.crear.length, 0);
  assert.equal(todo.existentes.length, agencySops.length);
});
