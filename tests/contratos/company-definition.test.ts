import test from "node:test";
import assert from "node:assert/strict";
import { companyDefinitionSchema, resolveCompanyDefinition } from "../../packages/domain/src/company-definition.ts";

const digest = "a".repeat(64);
const pin = (id: string) => ({ id, revision: 1, digest });
const definition = (tenantId: string) => ({
  schemaVersion: "1.0", tenantId, revision: 1, authority: "none",
  profile: pin("profile"), businessSchema: pin("schema"),
  enterpriseDomain: pin("domain"), organization: pin("org"),
  processes: [{ id: "sales", label: "Ventas", objective: "Seguimiento",
    responsiblePositionId: "sales", sopRefs: [pin("follow-up")] }],
});
function catalog(tenantId: string) {
  return [
    { kind: "profile", tenantId, ...pin("profile") },
    { kind: "businessSchema", tenantId, ...pin("schema") },
    { kind: "enterpriseDomain", tenantId, ...pin("domain") },
    { kind: "organization", tenantId, ...pin("org"), positionIds: ["sales"] },
    { kind: "sop", tenantId, ...pin("follow-up") },
  ];
}
test("C9 resolves exact revisions within two independent companies", () => {
  const a = resolveCompanyDefinition(definition("alpha"), "alpha", catalog("alpha"));
  const b = resolveCompanyDefinition(definition("beta"), "beta", catalog("beta"));
  assert.equal(a.tenantId, "alpha");
  assert.equal(b.tenantId, "beta");
  assert.equal(a.authority, "none");
  assert.equal(a.installable, false);
  assert.throws(() => resolveCompanyDefinition(definition("alpha"), "beta", catalog("beta")));
  assert.throws(() => resolveCompanyDefinition(definition("alpha"), "alpha", catalog("beta")));
});
test("C9 rejects drift, ambiguous pins and unknown positions", () => {
  const rows = catalog("alpha");
  assert.throws(() => resolveCompanyDefinition(definition("alpha"), "alpha", rows.filter(r => r.kind !== "sop")));
  assert.throws(() => resolveCompanyDefinition(definition("alpha"), "alpha", [...rows, rows[0]]));
  assert.throws(() => resolveCompanyDefinition(definition("alpha"), "alpha", rows.map(r => r.kind === "sop" ? {...r, digest: "b".repeat(64)} : r)));
  assert.throws(() => resolveCompanyDefinition(definition("alpha"), "alpha", rows.map(r => r.kind === "organization" ? {...r, positionIds: []} : r)));
});
test("C9 strict shape does not accept grants or duplicate processes", () => {
  const d = definition("alpha");
  assert.equal(companyDefinitionSchema.safeParse({...d, grants: ["admin"]}).success, false);
  assert.equal(companyDefinitionSchema.safeParse({...d, processes: [...d.processes, ...d.processes]}).success, false);
  assert.equal(companyDefinitionSchema.safeParse({...d, tenantId: "system"}).success, false);
});
test("C9 produces deterministic descriptive resolution regardless of catalog ordering", () => {
  const rows = catalog("alpha");
  assert.deepEqual(resolveCompanyDefinition(definition("alpha"), "alpha", rows),
    resolveCompanyDefinition(definition("alpha"), "alpha", [...rows].reverse()));
});
