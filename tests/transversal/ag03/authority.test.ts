import test from "node:test";
import assert from "node:assert/strict";
import { transferProfileDigest, createTransferAuthority } from "../../../apps/server/src/engine/transversal/authority/index.ts";
import { digest } from "../../../apps/server/src/engine/cognition/v2/storage.ts";
import type { TransferAuthority } from "../../../apps/server/src/engine/transversal/ports.ts";

test("profile digest uses the runtime canonical primitive", () => {
  const profile = { personaId: "marcos", displayName: "Marcos" };
  const professionalContext = { context: { topics: ["ventas"] }, revision: 1 };
  assert.equal(transferProfileDigest(profile, professionalContext), digest({ profile, professionalContext }));
  assert.notEqual(transferProfileDigest(profile, null), transferProfileDigest(profile, professionalContext));
});

test("factory conforms to the frozen port", () => {
  const authority: TransferAuthority = createTransferAuthority();
  assert.equal(typeof authority.decide, "function");
});
