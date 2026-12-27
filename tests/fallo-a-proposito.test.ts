// Fallo a propósito para comprobar que la puerta de la CI se cierra. No unir.
import assert from "node:assert/strict";
import test from "node:test";
test("fallo a propósito", () => assert.equal(1, 2));
