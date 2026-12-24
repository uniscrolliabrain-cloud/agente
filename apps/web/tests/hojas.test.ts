import assert from "node:assert/strict";
import test from "node:test";
import { calculate, put, readNumber, series, shift, show, size, toCsv, type Cells } from "../src/workspaces/hojas-v1/model";

const sheet = (rows: Record<string, string>): Cells => Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, { v }]));
const calc = (formula: string, rows: Record<string, string> = {}) => show(calculate(sheet({ ...rows, Z9: formula }))("Z9"));

test("los números se leen y se escriben en español", () => {
  assert.deepEqual(readNumber("1.200 €"), { value: 1200, unit: "€" }); assert.equal(readNumber("12,5 %")!.value, .125); assert.equal(readNumber("1.50")!.value, 1.5);
  for (const text of ["1.20.3", "hola", "", "12 dic", "1,2,3"]) assert.equal(readNumber(text), null, text);
  assert.equal(show({ value: 1234567.5, unit: "€" }), "1.234.567,50 €"); assert.equal(show({ value: -1200, unit: "" }), "-1.200"); assert.equal(show({ value: .1 + .2, unit: "" }), "0,3");
});
test("las fórmulas suman, eligen y avisan sin colgarse", () => {
  const d = { A1: "Web", A2: "Redes", A3: "Web", D1: "1.200 €", D2: "850 €", D3: "2.400 €", E1: "=D1" };
  assert.equal(calc("=SUMA(D1:D3)", d), "4.450 €"); assert.equal(calc("=SUM(D1;D2)*21%", d), "430,50 €"); assert.equal(calc("=PROMEDIO(D1:D3)", d), "1.483,33 €"); assert.equal(calc("=E1", d), "1.200 €");
  assert.equal(calc('=SUMAR.SI(A1:A3;"web";D1:D3)', d), "3.600 €"); assert.equal(calc('=CONTAR.SI(D1:D3;">1.000")', d), "2"); assert.equal(calc('=SI(D1>D2;"sí";1/0)', d), "sí"); assert.equal(calc("=SI(1=2;1;2+3)"), "5");
  assert.equal(calc("=2+3*4^2"), "50"); assert.equal(calc("=-2^2"), "4"); assert.equal(calc("=(1+2)*-3"), "-9"); assert.equal(calc("=REDONDEAR(2,345;2)"), "2,35"); assert.equal(calc('="Total: "&D1', d), "Total: 1.200 €");
  assert.equal(calc("=1/0"), "#DIV/0"); assert.equal(calc("=Z9"), "#CICLO"); assert.equal(calc("=A1+1", d), "#VALOR"); assert.equal(calc("=NADA(1)"), "#NOMBRE");
  for (const bad of ["=1+", "=SUMA(1;", "=)", "=SUMA(1;)", "=" + "(".repeat(500), "=1 2"]) assert.equal(calc(bad), "#ERROR", bad);
  assert.equal(calc("=SUMA(D1:D3)", { ...d, D2: "=1/0" }), "#DIV/0");
});
test("copiar, medir, exportar y dibujar", () => {
  assert.equal(shift('=SUMA(D2:D9)+$A$1&"B2"', 1, 1), '=SUMA(E3:E10)+$A$1&"B2"'); assert.equal(shift("=A1", 0, -1), "=#REF"); assert.equal(calc("=#REF"), "#ERROR"); assert.equal(shift("D2", 1, 1), "D2");
  assert.deepEqual(size({}), { cols: 5, rows: 12 });
  const cells = sheet({ A1: "Cliente", B1: "Importe", A2: "Uno; dos", B2: "20 €", A3: "Total", B3: "=SUMA(B2:B2)" });
  assert.equal(toCsv(cells), '\ufeffCliente;Importe\r\n"Uno; dos";20 €\r\nTotal;20 €\r\n'); assert.deepEqual(series(cells, 1), { title: "Importe", unit: "€", items: [{ label: "Uno; dos", value: 20 }] });
  assert.deepEqual(put({ A1: { v: "x", b: true } }, "A1", { v: "", b: false }), {});
});
