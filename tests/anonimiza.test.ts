// ANONIMIZADOR_V1 - fuera nombres, teléfonos, correos y papeles; dentro, lo que se entiende.
import assert from "node:assert/strict";
import { test } from "node:test";
import { anonimiza, anonimizaTodo } from "../packages/domain/src/anonimiza.ts";
test("quita a la persona y deja la conversación", () => {
  const out = anonimiza("Me llamo Lucía Peña. Llámame al +34 612 34 56 78 o a lucia@casa.es. DNI 12345678Z, cuenta ES91 2100 0418 4502 0005 1332. LUCIA paga 1.250,50 € el 28-12-2026.", []);
  assert.doesNotMatch(out, /luc[ií]a|peña|612|casa\.es|12345678|2100/i); assert.match(out, /1\.250,50 €/); assert.match(out, /28-12-2026/);
  assert.equal((out.match(/\[Persona 1\]/g) ?? []).length, 2, out);
});
test("los nombres que se le dicen, con y sin tilde, sin llevarse palabras corrientes", () => {
  assert.equal(anonimiza("Jose Sol y José: hace sol en Hotel Sol", ["José Sol"]), "[Persona 1] y [Persona 1]: hace sol en Hotel [Persona 1]");
  assert.equal(anonimiza("El presupuesto 2026 son 15000 euros y 30 días", []), "El presupuesto 2026 son 15000 euros y 30 días");
  assert.deepEqual(anonimizaTodo({ a: ["ana@x.es"], n: 612345678, b: { c: "nada" } }), { a: ["[Correo 1]"], n: 612345678, b: { c: "nada" } });
});
