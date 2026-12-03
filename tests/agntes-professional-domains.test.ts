import assert from "node:assert/strict";
import { test } from "node:test";
import { compileProfessionalDomains, PROFESSIONAL_DOMAIN_CANDIDATES } from "../packages/domain/src/professional-domains.ts";

test("G08: professional domains are extensible and shared across positions", () => {
  assert.equal(PROFESSIONAL_DOMAIN_CANDIDATES.length, 9);
  const input = { tenantId: "company-a", revision: 1, domains: [
    { id: "finanzas", label: "Finanzas", parent: null },
    { id: "gestoria", label: "Gestoría", parent: "finanzas" },
  ], assignments: [
    { positionId: "direction", domainIds: ["finanzas"] },
    { positionId: "accounting", domainIds: ["gestoria", "finanzas"] },
  ] };
  const compile = (raw: unknown) => compileProfessionalDomains(raw, ["direction", "accounting"]);
  const plan = compile(input);
  assert.equal(plan.authority, "none");
  assert.equal(plan.installable, false);
  assert.deepEqual(plan, compile({...input, domains: [...input.domains].reverse(), assignments: [...input.assignments].reverse()}));
  assert.throws(() => compile({...input, domains: [{...input.domains[0], parent: "gestoria"}, input.domains[1]]}), /DOMAIN_CYCLE/);
  assert.throws(() => compile({...input, assignments: [{positionId: "unknown", domainIds: ["finanzas"]}]}), /DOMAIN_POSITION/);
  assert.throws(() => compile({...input, assignments: [{positionId: "direction", domainIds: ["missing"]}]}), /DOMAIN_REFERENCE/);
});
