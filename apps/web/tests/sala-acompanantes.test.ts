// Prueba que el otro jugador de la sala puede ver a tus acompañantes sin que se te lleve los tuyos.
import assert from "node:assert/strict";
import test from "node:test";
import { Gente } from "../src/workspaces/world-studio-v1/live/campus/gente";

test("los acompañantes del otro jugador no te quitan los tuyos", () => {
  const g = new Gente({} as never, {} as never, {} as never, (_x, _z, y) => y, () => 12, () => 100);
  assert.equal(g.acompana("elia", "sigue"), true);
  assert.deepEqual(g.acompanantes(), [{ id: "elia", modo: "sigue" }]);
  g.acompanaDe("otro", [{ id: "elia", modo: "quieta" }, { id: "marcos", modo: "sigue" }], -10, 0, -10);
  assert.deepEqual(g.acompanantes(), [{ id: "elia", modo: "sigue" }], "Elia sigue siendo tuya");
  assert.equal(g.viene("marcos"), null, "Marcos viene con el otro, no contigo");
  g.acompanaDe("otro", [], 0, 0, 0);
  assert.equal(g.acompana("marcos", "sigue"), true);
  assert.deepEqual(g.acompanantes(), [{ id: "elia", modo: "sigue" }, { id: "marcos", modo: "sigue" }]);
});
