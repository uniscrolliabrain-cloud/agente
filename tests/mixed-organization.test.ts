import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
import { compileMixedOrganization } from "../packages/domain/src/actors/mixed-organization.ts";

test("G05.02: mixed organization binds descriptive positions, not grants", async () => {
  const catalog = JSON.parse(await readFile(new URL("../docs/agntes/fractal/identity-reconciliation.json", import.meta.url), "utf8"));
  const digest = sha256(canonical(catalog));
  const profile = { id: "u1", userId: "u1", tenantId: "company-a", revision: 1, profession: "Dirección", positionRefs: ["direction"], responsibilities: [], competencies: [] };
  const input = { tenantId: "company-a", revision: 1, positions: [
    { id: "direction", title: "Dirección", parent: null, occupants: [{ kind: "human", userId: "u1" }] },
    { id: "operations", title: "Operaciones", parent: "direction", occupants: [{ kind: "agent", identityId: "agntia-marcos" }] },
  ] };
  const compile = (raw: unknown, profiles: unknown[] = [profile]) => compileMixedOrganization(raw, catalog, digest, profiles);
  assert.equal(compile(input).installable, false);
  assert.deepEqual(compile(input), compile(input));
  assert.throws(() => compile(input, [{ ...profile, tenantId: "company-b" }]), /HUMAN_SCOPE/);
  assert.throws(() => compile(input, []), /HUMAN_POSITION/);
  assert.throws(() => compile({ ...input, positions: [input.positions[0], { ...input.positions[1], occupants: [{ kind: "agent", identityId: "agntia-juan-finanzas" }] }] }), /AGENT_UNAVAILABLE/);
});
