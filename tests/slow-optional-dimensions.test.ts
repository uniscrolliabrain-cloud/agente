import assert from "node:assert/strict";
import test from "node:test";
import { slowOutputSchema } from "../packages/domain/src/cognition-v2.ts";
import { emptyOntologyProposal } from "../apps/server/src/engine/cognition/chromatic/card-ontology.ts";
import { parseModelJson, withoutMalformedDimensions } from "../apps/server/src/engine/cognition/v2/provider.ts";

const evidence = [{ tenantId: "agntia", kind: "event" as const, id: "human:1", revision: 1 }];
const note = (dimensions: object, extra: object = {}, refs: unknown[] = evidence) => ({ title: "Demos", body: "Los martes a las 10:00.",
  epistemic: "inference", evidence: refs,
  ontology: { ...emptyOntologyProposal(evidence), dimensions: { ...emptyOntologyProposal(evidence).dimensions, ...dimensions }, ...extra } });

test("una estimación opcional mal escrita queda vacía y la nota se conserva", () => {
  const raw = note({ relevance: .8, evidence_support: .9, business_impact: .7, urgency: .6, uncertainty: .3, freshness: 1 }, { contextDigest: "abc" });
  assert.equal(slowOutputSchema.safeParse(raw).success, false);
  const dimensions = slowOutputSchema.parse(withoutMalformedDimensions(raw)).ontology!.dimensions;
  assert.equal(dimensions.relevance, .8);
  assert.equal(dimensions.evidence_support, null);
  assert.equal(dimensions.urgency, null);
});
test("sin contexto declarado no se guardan estimaciones que dependen de él", () => {
  const parsed = slowOutputSchema.parse(withoutMalformedDimensions(note({ relevance: .8, novelty: .3 })));
  assert.equal(parsed.ontology!.dimensions.relevance, null);
  assert.equal(parsed.ontology!.dimensions.novelty, null);
});
test("la prueba vacía, los campos inventados y una familia desconocida se siguen rechazando", () => {
  for (const raw of [note({}, {}, []), note({ inventado: 1 }), note({}, { family: "otra" }), { ...note({}), extra: true }])
    assert.equal(slowOutputSchema.safeParse(withoutMalformedDimensions(raw)).success, false);
  assert.equal(withoutMalformedDimensions("texto"), "texto");
});
test("se lee el JSON envuelto en un bloque de código, pero no el texto suelto", () => {
  assert.deepEqual(parseModelJson('{"a":1}'), { a: 1 });
  assert.deepEqual(parseModelJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(parseModelJson('```json\n{"a":"```"}\n```\n'), { a: "```" });
  assert.throws(() => parseModelJson('Aquí va:\n```json\n{"a":1}\n```'), SyntaxError);
});
