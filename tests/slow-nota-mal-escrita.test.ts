// SLOW_NOTA_MAL_ESCRITA_V1 - una nota mal escrita por el modelo se pide otra vez, una sola, y el gasto de las dos se cuenta.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CopilotInferenceProvider, type ProviderUsage } from "../apps/server/src/engine/cognition/v2/provider.ts";
import type { SlowInferenceInput } from "../apps/server/src/engine/cognition/v2/slow.ts";

const evidence = [{ tenantId: "A", kind: "event" as const, id: "human:1", revision: 1 }];
const input = { identity: { tenantId: "A", owner: "alicia", actorId: "alicia", policyRevision: "1", surface: "chat" }, prompt: "Anota", evidence } as unknown as SlowInferenceInput;
const good = JSON.stringify({ title: "Plazo", body: "El plazo es el martes", epistemic: "inference", evidence });
/** El modelo contesta, por orden, lo que se le da. */
function modelo(...answers: string[]) {
  const provider = new CopilotInferenceProvider(), prompts: string[] = [], usage: ProviderUsage[] = [];
  provider.stream = async (_input, prompt, _lane, _signal, _event, onUsage) => {
    prompts.push(prompt); onUsage?.({ provider: "p", model: "m", inputTokens: 100, outputTokens: 10 }); return answers[prompts.length - 1]!;
  };
  return { prompts, usage, infer: (signal = new AbortController().signal) => provider.infer(input, signal, (u) => usage.push(u)) };
}

test("una respuesta cortada se vuelve a pedir y la nota no se pierde", async () => {
  const m = modelo('{"title":"Plazo","body":"El pla', good);
  assert.equal(((await m.infer()) as { body: string }).body, "El plazo es el martes");
  assert.equal(m.prompts.length, 2); assert.match(m.prompts[1]!, /could not be read \(it is not JSON\)/);
  assert.deepEqual(m.usage, [{ provider: "p", model: "m", inputTokens: 200, outputTokens: 20 }]);
});
test("un campo fuera de forma también, diciendo cuál y sin repetir su contenido", async () => {
  const m = modelo(JSON.stringify({ ...JSON.parse(good), epistemic: "secreto" }), good);
  await m.infer(); assert.match(m.prompts[1]!, /check epistemic/); assert.doesNotMatch(m.prompts[1]!, /secreto/);
});
test("a la primera buena no se pregunta más, y a la segunda mala se para", async () => {
  const bien = modelo(good); await bien.infer(); assert.equal(bien.prompts.length, 1);
  const mal = modelo("nada", "nada", good); await assert.rejects(mal.infer(), SyntaxError); assert.equal(mal.prompts.length, 2);
  const parado = modelo("nada", good), stop = new AbortController(); stop.abort();
  await assert.rejects(parado.infer(stop.signal), SyntaxError); assert.equal(parado.prompts.length, 1, "si se ha cancelado no gasta más");
});
