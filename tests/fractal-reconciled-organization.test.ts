import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
import { compileReconciledOrganization } from "../packages/domain/src/actors/reconciled-organization.ts";

test("G05: complete FRACTAL organization preserves identity boundaries", async () => {
  const catalog = JSON.parse(await readFile(new URL("../docs/manual/resources/agntes/fractal/identity-reconciliation.json", import.meta.url), "utf8"));
  const org = JSON.parse(await readFile(new URL("../docs/manual/resources/agntes/fractal/organization-candidate.json", import.meta.url), "utf8"));
  const compile = (c: unknown, o: unknown) => compileReconciledOrganization(c, sha256(canonical(c)), o, sha256(canonical(o)));
  const plan = compile(catalog, org);
  assert.equal(plan.root, "agntia-laia");
  assert.equal(plan.nodes.length, 24);
  assert.equal(plan.peers.length, 10);
  assert.deepEqual(plan.quarantined, ["agntia-juan-finanzas"]);
  assert.equal(plan.installable, false);
  assert.deepEqual(plan, compile(catalog, org));
  const missing = { ...catalog, rows: catalog.rows.filter((r: { identityId: string }) => r.identityId !== "generic-finanzas") };
  assert.throws(() => compile(missing, org), /AGNTES_ORGANIZATION_IDENTITY_MISMATCH/);
});
