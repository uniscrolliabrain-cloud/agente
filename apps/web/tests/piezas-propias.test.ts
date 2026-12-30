// Comprueba que cada figura y cada pieza propia del juego tiene su modelo y su foto, y que no pesan demasiado para el móvil.
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import piezas from "../src/workspaces/world-studio-v1/starter/catalogo.json";

const W = new URL("../src/workspaces/world-studio-v1/", import.meta.url);
test("cada figura tiene cuerpo y foto", () => {
  const ids = [...readFileSync(new URL("personas.ts", W), "utf8").matchAll(/\{ id: "([\w-]+)"/g)].map((m) => m[1]!), hecha = readFileSync(new URL("live/figura-hecha.ts", W), "utf8");
  assert.ok(ids.includes("robot"));
  for (const id of ids) {
    assert.ok(existsSync(new URL(`assets/persona-${id}.webp`, W)), `foto de ${id}`);
    assert.ok(statSync(new URL(`assets/persona-${id}.glb`, W)).size < 500_000, `${id} pesa demasiado`);
    assert.ok(hecha.includes(`persona-${id}.glb`), `${id} no se carga`);
  }
});
test("cada pieza propia tiene modelo y foto, y el volador se conduce", () => {
  for (const p of piezas.filter((x) => x.id.startsWith("agntia/"))) for (const f of [`starter/${p.file}.glb`, `starter/mini/${p.file}.webp`]) assert.ok(existsSync(new URL(f, W)), f);
  assert.equal(piezas.find((p) => p.id === "agntia/coche-volador")?.kind, "vehiculo");
});
