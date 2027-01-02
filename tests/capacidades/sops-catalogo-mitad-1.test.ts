// SOP_CATALOGO_N10_V1 - las recetas de la empresa corren enteras: mitad 1 de 2.
import assert from "node:assert/strict";
import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { correMitad } from "./sops-muestras.ts";

test("N10: las 109 recetas corren enteras con datos de ejemplo y modelo simulado (1 de 2)", async (t) => {
  const tocan = agencySops.filter((sop, i) => i % 2 === 0 && sop.id !== "investigar-leads").length;
  assert.equal(await correMitad(t, 0), tocan);
});
