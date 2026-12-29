// PATRIMONIO_V1 - pruebas de la lista única, el grafo, el historial y el contrato de las propuestas.
import assert from "node:assert/strict";
import test from "node:test";
import type { DriveItem } from "../src/api/espacio";
import { esEstado, esPropuesta, type Propuesta } from "../src/api/patrimonio";
import { demoMedios, demoPatrimonio } from "../src/demo/patrimonio";
import { isSpaceConnected } from "../src/lib/connected-spaces";
import { busca, cumple, deDrive, deEmpresa, historial, nudos, ordena, tipoDe } from "../src/workspaces/patrimonio-v1/modelo";

const n = (name: string, more: Partial<DriveItem> = {}): DriveItem => ({ id: name, kind: "archivo", name, parent: null, mime: "", size: 10, starred: false, trashedAt: null, createdAt: "2026-12-20T10:00:00.000Z", updatedAt: "2026-12-20T10:00:00.000Z", mio: true, editar: true, ...more });
const piezas = demoMedios().items.map(deEmpresa);
test("cada archivo cae en su tipo y los 3D van a Otros", () => {
  assert.equal(tipoDe("image/webp", "a.webp"), "imagenes"); assert.equal(tipoDe("", "a.PDF"), "documentos"); assert.equal(tipoDe("application/zip", "a.zip"), "otros");
  const glb = deDrive(n("casa.glb")); assert.equal(glb.tipo, "otros"); assert.ok(glb.es3d); assert.equal(deDrive(n("Nota", { kind: "documento" })).bytes, null);
});
test("buscar no mira acentos y vacío no devuelve nada; ordenar no cambia la lista original", () => {
  const p = [deDrive(n("Gestoría 10.pdf", { size: 5 })), deDrive(n("gestoria 2.pdf", { size: 9 }))];
  assert.equal(busca(p, "GESTORIA").length, 2); assert.equal(busca(p, "  ").length, 0);
  assert.deepEqual(ordena(p, "nombre", false).map((x) => x.id), ["gestoria 2.pdf", "Gestoría 10.pdf"]); assert.equal(ordena(p, "tamano", true)[0]!.bytes, 9); assert.equal(p[0]!.id, "Gestoría 10.pdf");
});
test("cada nudo del grafo cuenta justo lo que abre", () => {
  const todos = nudos(piezas); assert.ok(todos.length > 0 && todos.length <= 6); for (const x of todos) assert.equal(x.cuantos, piezas.filter((p) => cumple(p, x.filtro)).length);
  assert.deepEqual(nudos([]), []); assert.ok(!nudos([deDrive(n("a.pdf"))]).some((x) => x.id === "compartido")); assert.ok(nudos([deDrive(n("a.pdf", { mio: false }))]).some((x) => x.id === "compartido"));
});
test("el historial solo dice «cambiado» si cambió", () => {
  const de = (p: DriveItem) => historial([deDrive(p)]).flatMap(([, s]) => s.map((x) => x.que));
  assert.deepEqual(de(n("a.pdf")), ["Guardado"]); assert.deepEqual(de(n("a.pdf", { updatedAt: "2026-12-22T10:00:00.000Z" })), ["Cambiado", "Guardado"]);
});
test("una propuesta incompleta no se acepta y aprobar no la da por fusionada", () => {
  assert.ok(esEstado(demoPatrimonio("GET", "/api/patrimonio", {}))); const ruta = "/api/patrimonio/propuestas/demo-propuesta", p = demoPatrimonio("GET", ruta, {}) as Propuesta; assert.ok(esPropuesta(p));
  for (const mala of ["<!doctype html>", null, [], { ...p, puede: undefined }, { ...p, estado: "ok" }, { ...p, comprobaciones: [{ id: "firma", estado: "sí", detalle: "" }] }]) assert.equal(esPropuesta(mala), false);
  assert.equal(esEstado([]), false);
  const tras = demoPatrimonio("POST", `${ruta}/decision`, { decision: "aprobar", revision: p.revision }) as Propuesta; assert.equal(tras.estado, "esperando"); assert.equal(tras.puede.aprobar, false); assert.equal(tras.comprobaciones.find((c) => c.id === "firma")!.estado, "espera");
  assert.throws(() => demoPatrimonio("POST", `${ruta}/decision`, { decision: "aprobar", revision: p.revision }));
});
test("la pantalla está conectada", () => assert.ok(isSpaceConnected("patrimonio")));
