// SESION_REAL_V1 - el modo personal del teléfono es una empresa real; la demo nunca lo es.
import assert from "node:assert/strict";
import { test } from "node:test";
import { isRealSession } from "../src/api/client.ts";
test("sesión real", () => {
  const real = (s: Parameters<typeof isRealSession>[0]) => isRealSession(s);
  assert.equal(real({ token: "t", mode: "sample", tenantId: "agntia", personal: true }), true);
  assert.equal(real({ token: "t", mode: "live", tenantId: "agntia" }), true);
  assert.equal(real({ token: "t", mode: "sample", tenantId: "agntia" }), false);
  assert.equal(real({ token: "t", mode: "live" }), false);
  assert.equal(real({ token: "demo:agntia-demo", mode: "live", tenantId: "agntia-demo", personal: true }), false);
  assert.equal(real(null), false);
});
