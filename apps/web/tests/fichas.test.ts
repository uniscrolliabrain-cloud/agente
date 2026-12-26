import assert from "node:assert/strict";
import test from "node:test";
import { MI_EMPRESA } from "../src/components/mi-empresa";
import { demoFichas } from "../src/demo/fichas";
import { understand } from "../src/asistente/nombres";
import { isSpaceConnected, SPACE_LABELS } from "../src/lib/connected-spaces";
import { borrador, busca, cambios, csv, euros, internacional, mensaje, MODULOS, numero, puede, total } from "../src/workspaces/fichas-v1/modelo";
import { MODULO_IDS } from "@agente/domain/fichas";
import type { Ficha } from "../src/api/fichas";

const list = (m: string) => (demoFichas("GET", `/api/fichas/${m}`, {}) as { items: Ficha[] }).items;
test("los números se escriben como en España", () => {
  assert.deepEqual(["1.200,50", "1200.5", "30 €", "1.200", "1.200.000", "-2", "0,5", "", "doce", "1,2,3"].map(numero), [1200.5, 1200.5, 30, 1200, 1200000, -2, 0.5, null, null, null]);
  assert.match(euros(1200), /^1\.200\s€$/); assert.match(euros(64.5), /^64,50\s€$/);
});
test("solo se guarda lo que cambia", () => {
  const m = MODULOS.gastos, f = list("gastos")[0]!, before = borrador(m, f); assert.equal(before.importe, "64,5"); assert.deepEqual(cambios(m, before, before), { datos: {} });
  assert.deepEqual(cambios(m, before, { ...before, importe: "70", tipo: "" }), { datos: { importe: 70, tipo: null } }); assert.ok("mal" in cambios(m, before, { ...before, importe: "mucho" }));
});
test("cada persona ve qué estados puede poner", () => {
  const c = MODULOS.compras, g = MODULOS.gastos; assert.deepEqual([puede(c, false, "Por aprobar", "Pedida"), puede(c, false, "Aprobada", "Pedida"), puede(c, false, "Pedida", "Recibida"), puede(c, false, "Pedida", "Por aprobar"), puede(c, true, "Por aprobar", "Aprobada")], [false, true, true, false, true]);
  assert.deepEqual([puede(g, false, "Por revisar", "Aprobado"), puede(g, false, "Aprobado", "Por revisar"), puede(g, true, "Por revisar", "Pagado")], [false, false, true]);
});
test("busca sin tildes, suma y saca un Excel sin fórmulas escondidas", () => {
  const items = list("clientes"), m = MODULOS.clientes; assert.deepEqual(busca(items, "CLINICA marta").map((f) => f.nombre), ["Clínica Dental Ruiz"]); assert.equal(total(m, items), 2050); assert.equal(total(MODULOS.personal, []), null);
  assert.match(csv(m, [{ ...items[0]!, nombre: '=HYPERLINK("x")' }], new Map()), /"'=HYPERLINK\(""x""\)"/);
});
test("las fichas de la empresa están conectadas y tienen ejemplo", () => {
  assert.ok(MI_EMPRESA.length); for (const id of MODULO_IDS) { const label = MODULOS[id].nombre; assert.ok(isSpaceConnected(id)); assert.equal(SPACE_LABELS[id], label); assert.ok(list(id).length, id); }
});
test("«abre los clientes» abre los clientes", () => { for (const id of MODULO_IDS) { const label = MODULOS[id].nombre, o = understand(`abre ${label.toLowerCase()}`); assert.deepEqual([o.do, o.do === "open" && o.screen], ["open", id]); } });
test("el recordatorio lleva lo justo y el teléfono vale para WhatsApp", () => {
  const f = { ...list("cobros")[0]!, nombre: "Web", datos: { importe: 1210, vence: "2026-12-30" } }; assert.match(mensaje(MODULOS.cobros, f)!, /«Web», 1\.210\s€, para el 30 de diciembre\./); assert.equal(mensaje(MODULOS.gastos, f), null);
  assert.deepEqual(["600 000 000", "+34 600-000-000", "0044 20 7946 0000"].map(internacional), ["34600000000", "34600000000", "442079460000"]); assert.deepEqual([puede(MODULOS.redes, false, "Idea", "Publicada"), puede(MODULOS.redes, false, "Aprobada", "Publicada"), puede(MODULOS.redes, false, "Publicada", "Idea")], [false, true, false]);
});
