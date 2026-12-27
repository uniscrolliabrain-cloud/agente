// PLANES_V1 - Elia solo presenta sitios y misiones que existen en el juego.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PLANES } from "../../../packages/domain/src/planes";
import { ZONAS } from "../src/workspaces/world-studio-v1/live/campus/plano";
import { CRIATURAS } from "../src/workspaces/world-studio-v1/live/campus/criaturas-datos";
import { questsForWorld } from "../src/workspaces/world-studio-v1/live/quests";

test("Los planes de Elia existen en el juego", () => {
  const zonas = new Set(ZONAS.map((z) => z.id)), misiones = new Set(questsForWorld(1).map((q) => q.id)), criaturas = new Set(CRIATURAS.map((c) => c.nombre));
  for (const p of PLANES) { assert.ok("zona" in p.va ? zonas.has(p.va.zona) : misiones.has(p.va.mision), p.id); assert.ok(p.dice && p.que); }
  for (const nombre of ["Brasa", "Jade", "Ceniza", "Trueno", "Tambor", "Campanario", "Nube", "Melena", "Cierzo", "Carnaval", "Centella", "Tizón"]) assert.ok(criaturas.has(nombre), nombre);
  assert.equal(new Set(PLANES.map((p) => p.id)).size, PLANES.length);
});
