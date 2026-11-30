import assert from "node:assert/strict";
import { test } from "node:test";
import { humanProfessionalProfileSchema } from "../packages/domain/src/actor.ts";

test("G03: professional profiles are tenant-specific and cannot carry grants", () => {
  const profile = { id: "u1", userId: "u1", tenantId: "company-a", profession: "Diseño", positionRefs: [], responsibilities: ["Diseño"], competencies: ["Tipografía"], revision: 1 };
  assert.equal(humanProfessionalProfileSchema.parse(profile).tenantId, "company-a");
  assert.equal(humanProfessionalProfileSchema.parse({ ...profile, tenantId: "company-b", profession: "Formación" }).profession, "Formación");
  assert.equal(humanProfessionalProfileSchema.safeParse({ ...profile, role: "owner" }).success, false);
});
