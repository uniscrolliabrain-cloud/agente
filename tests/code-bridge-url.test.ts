import assert from "node:assert/strict";
import { test } from "node:test";
import { codeBridgeBase } from "../apps/server/src/app.ts";

test("CODE_BRIDGE_URL solo admite el propio servidor y sin ella conserva la direccion de Fly", () => {
  assert.match(codeBridgeBase(""), /^http:\/\/8e422ec7167558\.vm\.agente-eb4t4a\.internal:8789$/);
  assert.equal(codeBridgeBase("http://127.0.0.1:8789"), "http://127.0.0.1:8789");
  for (const bad of ["http://evil.example:8789", "https://127.0.0.1:8789", "http://127.0.0.1:8789/x", "http://127.0.0.1@evil:80"])
    assert.throws(() => codeBridgeBase(bad), /CODE_BRIDGE_URL_INVALID/);
});
