import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import test from "node:test";
import { DESTINO, MI_EMPRESA } from "../src/components/mi-empresa";
import { demoFichas } from "../src/demo/fichas";
import { understand } from "../src/asistente/nombres";
import { isSpaceConnected, SPACE_LABELS } from "../src/lib/connected-spaces";
import { borrador, busca, cambios, csv, euros, MODULOS, numero, puede, total } from "../src/workspaces/fichas-v1/modelo";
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
test("todas las aplicaciones abren algo que funciona o dicen qué falta", () => {
  const icons = readdirSync(new URL("../src/workspaces/apps-launcher/icons", import.meta.url)).map((n) => n.replace(".webp", "")); assert.ok(existsSync(new URL("../src/workspaces/fichas-v1/Fichas.tsx", import.meta.url)));
  assert.deepEqual(Object.keys(DESTINO).sort(), icons.filter((n) => /^\d\d-/.test(n)).sort());
  for (const [id, to] of Object.entries(DESTINO)) if ("va" in to) assert.ok(isSpaceConnected(to.va), id); else assert.ok(to.falta.length > 10, id);
  for (const { id, label } of MI_EMPRESA) { assert.ok(isSpaceConnected(id)); assert.equal(SPACE_LABELS[id], label); assert.ok(list(id).length, id); }
});
test("«abre los clientes» abre los clientes", () => { for (const { id, label } of MI_EMPRESA) { const o = understand(`abre ${label.toLowerCase()}`); assert.deepEqual([o.do, o.do === "open" && o.screen], ["open", id]); } });
