// Capacidad: proyectos.crear-y-listar (ver docs/plano/CAPACIDADES.md).
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { arrancar, type Arnes } from "./harness.ts";

let h: Arnes;
before(async () => { h = await arrancar(); });
after(async () => { await h.cerrar(); });

test("proyectos.crear-y-listar: se crea en la empresa activa y se lista en su Cartera, nunca en otra", async () => {
  const { id } = await h.json<{ id: string }>("a", "/api/projects", { method: "POST", body: { name: "Proyecto de capacidad" } });
  const cartera = await h.json<{ tenantId: string; items: { id: string }[] }>("a", "/api/portfolio/projects");
  assert.equal(cartera.tenantId, "empresa-a");
  assert.ok(cartera.items.some((p) => p.id === id));
  const otra = await h.json<{ items: { id: string }[] }>("b", "/api/portfolio/projects");
  assert.ok(!otra.items.some((p) => p.id === id));
});
