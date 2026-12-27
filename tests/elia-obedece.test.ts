// Comprueba que Elia entiende lo que se le pide con el cuerpo, usa el NVIDIA gratis y se pasa a otro gratis si falla.
import assert from "node:assert/strict";
import test from "node:test";
import { DE_FUERA, createMotor } from "../apps/server/src/elia-motor.ts";
import { elige } from "../apps/server/src/elia-mente.ts";
import { ordenDe } from "../packages/domain/src/planes.ts";

test("sígueme, quédate y llévame; hablar de otra cosa no la mueve", () => {
  for (const t of ["Sígueme", "ven conmigo", "Elia, ven", "acompáñame"]) assert.equal(ordenDe(t), "sigue", t);
  for (const t of ["quédate aquí", "no me sigas", "Espérame aquí"]) assert.equal(ordenDe(t), "quieta", t);
  for (const t of ["llévame al faro", "vamos a los dragones", "quiero ir a la granja"]) assert.equal(ordenDe(t), "lleva", t);
  for (const t of ["¿qué color te gusta?", "mañana viene mi madre", "me siguen gustando las manzanas"]) assert.equal(ordenDe(t), undefined, t);
});
test("va adonde se le pide y no adonde se le dice que no", () => {
  assert.equal(elige("Llévame a ver los dragones", [])?.id, "dragones");
  assert.equal(elige("No, a los dragones no. Al faro.", [])?.id, "faro");
});
test("con la llave de NVIDIA piensa fuera, sin rodeos; si se cae, contesta otro gratis", async () => {
  const pedidos: { url: string; body: Record<string, unknown> }[] = [];
  const motor = createMotor({ url: "http://127.0.0.1:11434", model: "salamandra", waitMs: 1000, env: { ENVIDIA_API: "n", GEMINI_ELIA: "g" }, fetch: (async (url: string, init: RequestInit) => {
    pedidos.push({ url: String(url), body: JSON.parse(String(init.body)) });
    return String(url).includes("nvidia") ? new Response("", { status: 503 }) : Response.json({ choices: [{ message: { content: "Voy." } }] });
  }) as typeof fetch });
  assert.equal(motor.base, DE_FUERA);
  assert.equal((await motor.di(motor.base, [{ role: "user", content: "ven" }], 50)).texto, "Voy.");
  assert.deepEqual(pedidos[0]!.body.chat_template_kwargs, { enable_thinking: false }); assert.ok(pedidos[1]!.url.includes("google"));
  assert.equal(createMotor({ url: "http://127.0.0.1:11434", model: "salamandra", waitMs: 1000, env: {} }).base, "casa/salamandra");
});
