// Comprueba la lista de modelos de Agntia Code: cómo se une, se busca y enseña el precio.
import assert from "node:assert/strict";
import { it } from "node:test";
import { buscaModelos, esCaro, juntaModelos, precioModelo } from "../src/workspaces/code-v1/adapters/modelos";
const m = (id: string, label: string, extra = {}) => ({ id, label, provider: "openrouter" as const, engines: ["codex"] as const, configured: true, ...extra });
const fijos = [m("a/uno", "Uno · de siempre")];
const todos = juntaModelos(fijos, [m("z/zeta", "Zeta", { entra: 5, sale: 25, ve: true }), m("a/uno", "Casa: Uno", { entra: 0.1, sale: 0.4, ve: false }), m("b/beta", "Béta gratis", { entra: 0, sale: 0 })]);
it("los de siempre van primero, sin repetirse y con su precio", () => {
  assert.deepEqual(todos.map((x) => x.id), ["a/uno", "b/beta", "z/zeta"]);
  assert.equal(todos[0]!.label, "Uno · de siempre"); assert.equal(precioModelo(todos[0]!), "Lee 0,10 $ · escribe 0,40 $");
  assert.equal(juntaModelos(fijos, []), fijos); assert.equal(precioModelo(fijos[0]!), "");
});
it("busca sin tildes y filtra", () => {
  assert.deepEqual(buscaModelos(todos, "beta", "todos").map((x) => x.id), ["b/beta"]);
  assert.deepEqual(buscaModelos(todos, "", "gratis").map((x) => x.id), ["b/beta"]);
  assert.deepEqual(buscaModelos(todos, "", "baratos").map((x) => x.id), ["a/uno", "b/beta"]);
  assert.deepEqual(buscaModelos(todos, "", "fotos").map((x) => x.id), ["z/zeta"]);
  assert.ok(esCaro(todos[2]!)); assert.equal(precioModelo(todos[1]!), "Gratis");
});
