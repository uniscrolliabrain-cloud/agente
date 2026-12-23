import assert from "node:assert/strict";
import { test } from "node:test";
import { dineroSops } from "../../clientes/agntia/sops/dinero.ts";
import { entregarSops } from "../../clientes/agntia/sops/entregar.ts";
import { EMPRESAS } from "./harness.ts";
import { ejecutarRecetas } from "./sops-ejecucion.ts";

const parse = (value: unknown) => JSON.parse(String(value)) as Record<string, unknown>;

test("N7: entregar y dinero corren enteras con datos de ejemplo", async (t) => {
  const { data } = await ejecutarRecetas(t, [
    { id: "diagnosticar-problema", input: { cliente: "Cliente Prueba", sintomas: "El informe tarda más de un minuto", cambios_recientes: "Se añadieron cien filas nuevas" } },
    { id: "preparar-encargo-codigo", input: { proyecto: "Cliente Prueba", objetivo: "Mostrar el informe en menos de diez segundos", criterios_aceptacion: "Con cien filas el informe carga en menos de diez segundos; las pruebas existentes siguen pasando", restricciones: "No cambiar la base de datos" } },
    { id: "revisar-seguridad-entrega", input: { proyecto: "Cliente Prueba", entrega: "Panel interno accesible solo para el equipo del cliente" } },
    { id: "formar-cliente", input: { cliente: "Cliente Prueba", servicio: "Panel de informes", dudas_frecuentes: "Cómo se descarga un informe" } },
    { id: "cambio-de-alcance", input: { cliente: "Cliente Prueba", servicio: "Piloto de ejemplo", cambio: "Añadir un segundo idioma al panel", precio_actual: 90000, importe_cambio: 20000, moneda: "EUR", impacto_plazo: "Dos semanas más, según el fundador" } },
    { id: "informe-de-avance", input: { cliente: "Cliente Prueba", email: "cliente@ejemplo.test", servicio: "Piloto de ejemplo", avances: "Se montó el panel y se probó con datos de ejemplo", bloqueos: "Falta el acceso delegado al sistema del cliente", siguiente: "Revisión en enero" } },
    { id: "prevision-caja", input: { saldo_actual: 200000, entradas: [{ concepto: "Cobro previsto", amount: 150000, currency: "EUR" }], salidas: [{ concepto: "Proveedores", amount: 80000, currency: "EUR" }], moneda: "EUR" } },
    { id: "revisar-gastos", input: { periodo: "diciembre de 2026", gastos: [{ concepto: "Modelo A", categoria: "IA", amount: 12000, currency: "EUR" }, { concepto: "Hosting", categoria: "Infra", amount: 3000, currency: "EUR" }, { concepto: "Modelo B", categoria: "IA", amount: 8000, currency: "EUR" }], moneda: "EUR" } },
    { id: "rentabilidad-cliente", input: { cliente_id: "cli-1", coste_total: 30000, moneda: "EUR" } },
    { id: "revisar-precios", input: { servicio: "Piloto de ejemplo", precio_actual: 90000, coste_trabajo: 110000, moneda: "EUR" } },
    { id: "coste-herramientas", input: { herramientas: [{ herramienta: "Modelo A", tipo: "ia", amount: 12000, currency: "EUR" }, { herramienta: "Modelo B", tipo: "ia", amount: 8000, currency: "EUR" }, { herramienta: "Hosting", tipo: "herramienta", amount: 3000, currency: "EUR" }], moneda: "EUR" } },
  ], [...entregarSops, ...dineroSops], async (h) => {
    const owner = `${EMPRESAS.a}:${h.ownerId}`;
    await h.db.put(owner, "business-records", { id: "fac-1", type: "invoice", status: "cobrada", client_id: "cli-1", amount: 50000, currency: "EUR" });
    await h.db.put(owner, "business-records", { id: "fac-2", type: "invoice", status: "pendiente", client_id: "cli-1", amount: 40000, currency: "EUR" });
    await h.db.put(owner, "business-records", { id: "fac-3", type: "invoice", status: "cobrada", client_id: "cli-2", amount: 70000, currency: "EUR" });
  });

  const cambio = data.get("cambio-de-alcance")!;
  assert.equal(parse((cambio.cifras as Record<string, unknown>).precio_nuevo).total, 110000);

  const caja = data.get("prevision-caja")!.cifras as Record<string, unknown>;
  assert.equal(parse(caja.entradas).total, 150000);
  assert.equal(parse(caja.salidas).total, 80000);
  assert.equal(parse(caja.flujo).value, 70000);
  assert.equal(parse(caja.caja_final).value, 270000);

  const gastos = data.get("revisar-gastos")!.cifras as Record<string, unknown>;
  assert.equal(parse(gastos.total).total, 23000);
  assert.deepEqual(parse(gastos.por_categoria).groups, [
    { key: "IA", count: 2, total: 20000 },
    { key: "Infra", count: 1, total: 3000 },
  ]);

  const rentabilidad = data.get("rentabilidad-cliente")!.cifras as Record<string, unknown>;
  assert.equal(parse(rentabilidad.facturado).total, 90000);
  assert.equal(parse(rentabilidad.facturado).count, 2);
  assert.equal(parse(rentabilidad.margen).value, 60000);

  const precios = data.get("revisar-precios")!.cifras as Record<string, unknown>;
  assert.equal(parse(precios.margen).value, -20000);
  assert.equal(parse(precios.margen_pct).value, -22.2);

  const herramientas = data.get("coste-herramientas")!.cifras as Record<string, unknown>;
  assert.equal(parse(herramientas.total).total, 23000);
  assert.deepEqual(parse(herramientas.por_tipo).groups, [
    { key: "ia", count: 2, total: 20000 },
    { key: "herramienta", count: 1, total: 3000 },
  ]);
});
