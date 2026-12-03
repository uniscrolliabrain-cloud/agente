import assert from "node:assert/strict";
import { test } from "node:test";
import { compileEntitySourceIndex } from "../packages/domain/src/entity-source-index.ts";

test("G10: one native source per entity reference within tenant", () => {
  const b = { reference: { semantic: { family: "entity", key: "invoice" }, tenantId: "company-a", instanceId: "invoice-1", revision: "1" }, source: "fixture-invoices", nativeId: "INV-1" };
  const compile = (bindings: unknown[]) => compileEntitySourceIndex({tenantId: "company-a", bindings}, ["fixture-invoices"]);
  assert.equal(compile([b]).evidence, "declared-source");
  assert.throws(() => compile([b, {...b, reference: {...b.reference, instanceId: "invoice-2"}}]), /ENTITY_DUPLICATE/);
  assert.throws(() => compile([b, {...b, nativeId: "INV-2"}]), /ENTITY_DUPLICATE/);
  assert.throws(() => compile([{...b, reference: {...b.reference, tenantId: "company-b"}}]), /ENTITY_SCOPE/);
  assert.throws(() => compile([{...b, source: "fiction"}]), /ENTITY_SOURCE/);
});
