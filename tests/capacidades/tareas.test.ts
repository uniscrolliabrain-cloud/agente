// Capacidad: tareas.tablero (ver docs/plano/CAPACIDADES.md).
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { arrancar, type Arnes } from "./harness.ts";

let h: Arnes;
before(async () => { h = await arrancar(); });
after(async () => { await h.cerrar(); });

test("tareas.tablero: el dueño lee el tablero de su empresa, paginado y sin cache", async () => {
  const response = await h.pedir("a", "/api/agent/tasks");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const body = (await response.json()) as { tenantId: string; items: unknown[]; nextCursor: unknown };
  assert.equal(body.tenantId, "empresa-a");
  assert.ok(Array.isArray(body.items));
});
