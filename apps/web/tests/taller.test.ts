// TALLER_V1 - pruebas de las siete versiones: quién pasa, qué cambia, el montaje y el contrato.
import assert from "node:assert/strict";
import test from "node:test";
import { esTanda, type Tanda } from "../src/api/tandas";
import { esPropuesta } from "../src/api/patrimonio";
import { demoPatrimonio } from "../src/demo/patrimonio";
import { demoTandas } from "../src/demo/tandas";
import { AGENTES, cambios, mejor, montajeInicial, montajeListo, pasa, quien, radio } from "../src/workspaces/patrimonio-v1/taller";

const pide = (method: string, path: string, body = {}) => demoTandas(method, new URL(path, "http://demo.local"), body), t = (pide("GET", "/api/patrimonio/tandas?archivo=empresa:demo-medio-6") as { tanda: Tanda }).tanda;
test("sin nota, a medias o por debajo de la mínima no pasa", () => {
  assert.ok(pasa({ nota: 8.5, estado: "lista" }, 8.5)); for (const v of [{ nota: 8.4, estado: "lista" }, { nota: null, estado: "lista" }, { nota: 9.9, estado: "trabajando" }, { nota: 9.9, estado: "fallo" }] as const) assert.equal(pasa(v, 8.5), false);
  assert.ok(radio(9) > radio(8)); assert.equal(radio(1), radio(5)); assert.deepEqual(new Set(t.versiones.map((v) => v.agente)), new Set(AGENTES)); for (const a of AGENTES) assert.notEqual(quien(a).nombre, a);
});
test("comparar no pierde ni inventa palabras", () => {
  for (const [a, b] of [["uno dos tres", "uno tres cuatro"], ["", "nuevo"], ["viejo", ""], ["igual", "igual"]] as const) { const c = cambios(a, b), junta = (no: string) => c.filter((x) => x.que !== no).map((x) => x.texto).join(" "); assert.equal(junta("nuevo"), a); assert.equal(junta("fuera"), b); }
});
test("el montaje solo vale entero y con versiones que llegan a la nota", () => {
  const m = montajeInicial(t); assert.equal(mejor(t)!.agente, "laia"); assert.ok(montajeListo(t, m)); assert.ok(montajeListo(t, { ...m, titulo: "ana-publicista" }));
  assert.equal(montajeListo(t, { ...m, titulo: "antonio" }), false); assert.equal(montajeListo(t, { ...m, cierre: "" }), false);
  const nadie = { ...t, flujo: { ...t.flujo, minima: 10 } }; assert.deepEqual(montajeInicial(nadie), {}); assert.equal(montajeListo(nadie, m), false);
});
test("lo montado nace como propuesta propia y espera la firma", () => {
  const ruta = "/api/patrimonio/tandas/demo-tanda/montaje", m = { ...montajeInicial(t), titulo: "ana-publicista" };
  assert.throws(() => pide("POST", ruta, { revision: t.revision, elegidas: { ...m, titulo: "antonio" } }));
  const { propuesta } = pide("POST", ruta, { revision: t.revision, elegidas: m }) as { propuesta: string }, p = demoPatrimonio("GET", `/api/patrimonio/propuestas/${propuesta}`, {});
  assert.ok(esPropuesta(p)); assert.equal(p.estado, "esperando"); assert.match(p.comprobaciones.find((c) => c.id === "procedencia")!.detalle, /Ana/);
});
test("unas versiones incompletas no se aceptan", () => {
  assert.ok(esTanda(t)); for (const mala of ["<!doctype html>", null, [], { ...t, puede: {} }, { ...t, flujo: { ...t.flujo, minima: 11 } }, { ...t, versiones: [{ ...t.versiones[0]!, nota: "9" }] }]) assert.equal(esTanda(mala), false);
  assert.deepEqual(pide("GET", "/api/patrimonio/tandas?archivo=otro"), { tanda: null }); assert.throws(() => pide("POST", "/api/patrimonio/tandas"));
  const id = "/api/patrimonio/tandas/demo-tanda/flujo", nueva = pide("PUT", id, { revision: t.revision, flujo: { ...t.flujo, minima: 9 } }) as Tanda; assert.equal(nueva.flujo.minima, 9); assert.throws(() => pide("PUT", id, { revision: t.revision, flujo: t.flujo }));
});
