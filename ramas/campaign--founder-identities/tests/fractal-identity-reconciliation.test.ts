import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { compileFounderOrganization } from "../packages/domain/src/actors/founder-organization.ts";
import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
import { bindReconciledManifest, compileIdentityReconciliation } from "../packages/domain/src/actors/identity-reconciliation.ts";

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


test("G04.02: manifest binding requires exact identity and pinned provenance", async () => {
  const raw = JSON.parse(await readFile(new URL("../docs/agntes/fractal/identity-reconciliation.json", import.meta.url), "utf8"));
  const digest = sha256(canonical(raw));
  const row = raw.rows.find((r: { identityId: string }) => r.identityId === "generic-finanzas");
  const manifest = { schemaVersion: "1.0", identityId: row.identityId, revision: 1, family: "generic", status: "draft", displayName: row.name, aliases: [], provenance: [{ path: row.source, commit: row.sourceCommit, blob: "a".repeat(40) }], components: { identity: { path: "identity.json", sha256: "b".repeat(64) } } };
  const bound = bindReconciledManifest(raw, digest, manifest);
  assert.equal(bound.installable, false);
  assert.equal(bound.manifestDigest, sha256(canonical(manifest)));
  assert.throws(() => bindReconciledManifest(raw, digest, { ...manifest, identityId: "agntia-juan-finanzas" }), /IDENTITY_UNAVAILABLE/);
  assert.throws(() => bindReconciledManifest(raw, digest, { ...manifest, family: "agntia" }), /MANIFEST_FAMILY/);
  assert.throws(() => bindReconciledManifest(raw, digest, { ...manifest, provenance: [{ ...manifest.provenance[0], commit: "c".repeat(40) }] }), /MANIFEST_PROVENANCE/);
});


test("Founder dogfooding selects Gestoría and preserves the historical Juan boundaries", async () => {
  const catalog = JSON.parse(await readFile(new URL("../docs/agntes/fractal/identity-reconciliation.json", import.meta.url), "utf8"));
  const digest = sha256(canonical(catalog));
  const founder = {
    id: "founder-qa", userId: "founder-qa", tenantId: "company-qa", revision: 1,
    profession: "Dirección", positionRefs: ["direction"], responsibilities: [], competencies: [],
  };
  const organization = compileFounderOrganization(founder.tenantId, founder.userId, 1, catalog, digest, founder);
  assert.deepEqual(organization.positions.flatMap(position => position.occupants.flatMap(occupant =>
    occupant.kind === "agent" ? [occupant.identityId] : [])), [
    "agntia-laia", "agntia-marcos", "agntia-pedro", "agntia-antonio", "agntia-juan-gestoria",
  ]);
  assert.equal(organization.authority, "none");
  const reconciliation = compileIdentityReconciliation(catalog, digest);
  assert.equal(reconciliation.unresolved.some(row => row.names.includes("agntia-juan-finanzas")), false);
  assert.ok(reconciliation.quarantined.some(row => row.identityId === "agntia-juan-finanzas"));
});
