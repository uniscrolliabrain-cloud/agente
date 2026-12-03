import assert from "node:assert/strict";
import { test } from "node:test";
import { partitionBusinessFacts } from "../packages/domain/src/business-facts.ts";
test("G11 separates narrative, forecast and observed references", () => {
  const base = { subject: { semantic: {family:"entity",key:"invoice"},tenantId:"company-a",instanceId:"1",revision:"1" },
    effectiveAt:"2026-11-01T00:00:00Z",recordedAt:"2026-11-02T00:00:00Z",source:"fixture",value:100 };
  const observed = {...base,modality:"observed",evidenceId:"receipt-1"};
  const result = partitionBusinessFacts("company-a",[observed,{...base,modality:"forecast"},{...base,modality:"narrative"}],"2026-12-01T00:00:00Z");
  assert.equal(result.groups.observed.length,1);
  assert.equal(result.groups.forecast.length,1);
  assert.equal(result.groups.narrative.length,1);
  assert.equal(result.evidence,"unverified-references");
  assert.throws(()=>partitionBusinessFacts("company-b",[observed],"2026-12-01T00:00:00Z"),/FACT_SCOPE/);
  assert.throws(()=>partitionBusinessFacts("company-a",[{...observed,effectiveAt:"2026-12-01T00:00:00Z"}],"2026-12-01T00:00:00Z"),/FUTURE_OBSERVATION/);
  assert.equal(partitionBusinessFacts("company-a",[observed],"2026-11-01T00:00:00Z").groups.observed.length,0);
});
