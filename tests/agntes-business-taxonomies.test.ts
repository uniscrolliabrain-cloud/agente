import assert from "node:assert/strict";
import { test } from "node:test";
import { BUSINESS_TAXONOMIES, compileBusinessTaxonomies } from "../packages/domain/src/business-taxonomies.ts";

test("G09: taxonomies classify one native vocabulary without adding kinds", () => {
  assert.equal(BUSINESS_TAXONOMIES.length, 18);
  const ontology = { version: 1, tenantScope: "company-a", frozen: true, entities: ["invoice", "customer"], relations: ["billed-to"], capabilities: [] };
  const input = { tenantId: "company-a", bindings: [
    { ordinal: 7, entities: ["customer"], relations: [] },
    { ordinal: 9, entities: ["invoice", "customer"], relations: ["billed-to"] },
  ] };
  const plan = compileBusinessTaxonomies(input, ontology);
  assert.equal(plan.authority, "none");
  assert.deepEqual(plan, compileBusinessTaxonomies({...input, bindings: [...input.bindings].reverse()}, {...ontology, entities: [...ontology.entities].reverse()}));
  assert.throws(() => compileBusinessTaxonomies(input, {...ontology, tenantScope: "company-b"}), /TAXONOMY_SCOPE/);
  assert.throws(() => compileBusinessTaxonomies({...input, bindings: [{ordinal: 9, entities: ["missing"], relations: []}]}, ontology), /TAXONOMY_REFERENCE/);
  assert.throws(() => compileBusinessTaxonomies({...input, bindings: [input.bindings[0], input.bindings[0]]}, ontology), /TAXONOMY_DUPLICATE/);
});
