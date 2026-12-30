// Comprueba que solo entran modelos que escriben y manejan herramientas, y que un corte no vacia la lista.
import assert from "node:assert/strict";
import { it } from "node:test";
import { leeModelos, ModelosAbiertos } from "./modelos-abiertos.ts";
const raw = (id: string, extra: object = {}) => ({ id, name: id, architecture: { input_modalities: ["text", "image"], output_modalities: ["text"] }, pricing: { prompt: "0.0000003", completion: "0.0000012" }, supported_parameters: ["tools"], ...extra });
it("deja fuera lo que Codex no puede usar", () => {
  const list = leeModelos({ data: [raw("a/bien"), raw("a/bien:free", { pricing: { prompt: "0", completion: "0" } }), raw("a/sin", { supported_parameters: ["seed"] }), raw("a/nada", { supported_parameters: null }),
    raw("a/dibuja", { architecture: { input_modalities: ["text"], output_modalities: ["image", "text"] } }), raw("~a/alias"), raw("a/bien:batch"), raw("openrouter/auto", { pricing: { prompt: "-1", completion: "-1" } }), raw("a/b\"; rm"), { roto: 1 }, raw("agntia/ethical-hacker")] });
  assert.deepEqual(list.map((m) => m.id), ["a/bien", "a/bien:free"]);
  assert.ok(list[0]!.ve); assert.equal(list[0]!.entra.toFixed(2), "0.30"); assert.equal(list[1]!.sale, 0);
});
it("pregunta una vez y aguanta un corte", async () => {
  let n = 0;
  const m = new ModelosAbiertos(async () => { n += 1; return { data: [raw("a/bien")] }; });
  await Promise.all([m.todos(), m.todos()]); assert.ok(await m.busca("a/bien")); assert.equal(await m.busca("a/otro"), undefined); assert.equal(n, 1);
  assert.deepEqual(await new ModelosAbiertos(async () => { throw Error("corte"); }).todos(), []);
});
