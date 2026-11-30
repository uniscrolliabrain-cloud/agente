import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
import { compileIdentityReconciliation } from "../packages/domain/src/actors/identity-reconciliation.ts";

test("G04.01: FRACTAL identities retain provenance, homonyms and quarantine", async () => {
  const raw = JSON.parse(await readFile(new URL("../docs/agntes/fractal/identity-reconciliation.json", import.meta.url), "utf8"));
  const digest = sha256(canonical(raw));
  const result = compileIdentityReconciliation(raw, digest);
  assert.equal(result.candidates.length, 24);
  assert.equal(result.quarantined[0]?.identityId, "agntia-juan-finanzas");
  assert.ok(result.candidates.some(r => r.identityId === "historical-juan"));
  assert.ok(result.candidates.some(r => r.identityId === "agntia-juan-gestoria"));
  assert.equal(result.installable, false);
  assert.deepEqual(result, compileIdentityReconciliation(raw, digest));
  assert.throws(() => compileIdentityReconciliation(raw, "0".repeat(64)), /FRACTAL_IDENTITY_DIGEST/);
  const duplicate = { ...raw, rows: [...raw.rows, raw.rows[0]] };
  assert.throws(() => compileIdentityReconciliation(duplicate, sha256(canonical(duplicate))), /FRACTAL_IDENTITY_DUPLICATE/);
});
