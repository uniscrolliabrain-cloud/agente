import assert from "node:assert/strict";
import { test } from "node:test";
import { dirigirSops } from "../../clientes/agntia/sops/dirigir.ts";
import { EMPRESAS } from "./harness.ts";
import { ejecutarRecetas } from "./sops-ejecucion.ts";

const parse = (value: unknown) => JSON.parse(String(value)) as Record<string, unknown>;

test("N8: cuidar y dirigir corre entero con datos de ejemplo", async (t) => {
  const { data } = await ejecutarRecetas(t, [
    { id: "briefing-del-dia", input: { fecha: "2026-12-23", prioridades: "Cerrar una factura" } },
    { id: "preparar-decision", input: { decision: "Subir el precio del piloto", opciones: "Subir 10% | Mantener y reducir alcance", datos: "El piloto consume 20 horas y se cobra 900 EUR", restricciones: "No perder al cliente actual" } },
    { id: "pedir-testimonio", input: { cliente: "Cliente Prueba", email: "cliente@ejemplo.test", servicio: "Piloto de ejemplo", resultado: "Dice que contesta antes las consultas" } },
    { id: "caso-de-exito", input: { cliente: "Cliente Prueba", antes: "Las consultas tardaban días en contestarse", despues: "Se contestan el mismo día", permiso: "Solo se puede usar alias, sin nombre", prueba: "Comentario del cliente en la reunión" } },
    { id: "proponer-renovacion", input: { cliente: "Cliente Prueba", servicio_actual: "Piloto de ejemplo", resultado: "Piloto entregado con conformidad", necesidades: "Quiere formación para otra persona" } },
    { id: "aprender-de-un-proyecto", input: { proyecto: "Piloto de ejemplo", hechos: "La formación se dejó para el final y hubo que repetirla", desviaciones: "Dos semanas más de plazo" } },
  ], dirigirSops, async (h) => {
    const owner = `${EMPRESAS.a}:${h.ownerId}`;
    await h.db.put(owner, "business-records", { id: "lead-1", type: "lead", status: "new" });
    await h.db.put(owner, "business-records", { id: "lead-2", type: "lead", status: "diagnostico" });
    await h.db.put(owner, "business-records", { id: "fac-1", type: "invoice", status: "pendiente", client_id: "cli-1", amount: 90000, currency: "EUR" });
  });

  const briefing = data.get("briefing-del-dia")!.cifras as Record<string, unknown>;
  assert.equal(parse(briefing.leads).count, 2);
  assert.equal(parse(briefing.facturas).count, 1);
});
