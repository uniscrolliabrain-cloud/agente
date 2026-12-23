// SOP_CADENA_N4_V1 - la cadena principal de la empresa ejecutada de verdad por el
// runtime (propuesta aceptada -> arranque -> accesos -> plan -> calidad ->
// entrega -> incidencia -> presupuesto -> factura -> salud -> cierre).
// El modelo está simulado en el borde; el motor, los calculos y los artefactos son los reales.
import assert from "node:assert/strict";
import { test } from "node:test";
import { agencySops } from "../../clientes/agntia/sops.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";
import { modelFixture } from "../helpers/model.ts";
import { arrancar } from "./harness.ts";

type Detalle = {
  task: AgentTask & { error?: string };
  artifacts: { title: string; data: Record<string, unknown> }[];
};

const CADENA: { id: string; input: Record<string, unknown> }[] = [
  { id: "calcular-presupuesto", input: { lead: "Cliente Prueba", lineas: [{ concepto: "Piloto", amount: 100000, currency: "EUR" }], descuento_pct: 10 } },
  { id: "empezar-cliente", input: { lead: "Cliente Prueba", servicio: "Piloto de ejemplo", fecha_inicio: "2027-01-12", responsable: "Ana del cliente" } },
  { id: "pedir-accesos", input: { lead: "Cliente Prueba", servicio: "Piloto de ejemplo" } },
  { id: "plan-implementacion-piloto", input: { lead: "Cliente Prueba", servicio: "Piloto de ejemplo" } },
  { id: "revisar-calidad", input: { lead: "Cliente Prueba", servicio: "Piloto de ejemplo", evidencias: "Prueba de extremo a extremo superada" } },
  { id: "entregar-proyecto", input: { lead: "Cliente Prueba", email: "cliente@ejemplo.test", servicio: "Piloto de ejemplo", pruebas: "Prueba de extremo a extremo superada" } },
  { id: "resolver-incidencia", input: { lead: "Cliente Prueba", email: "cliente@ejemplo.test", descripcion: "El informe tarda en cargar" } },
  { id: "preparar-factura", input: { cliente: "Cliente Prueba SL", cliente_id: "cli-1", lineas: [{ concepto: "Piloto", amount: 90000, currency: "EUR" }], iva_pct: 21, vencimiento: "2027-01-15", numero_factura: "F-2026-001" } },
  { id: "salud-cliente", input: {} },
  { id: "cierre-semanal", input: { periodo: "2026-12-21 a 2026-12-27" } },
];

const parse = (value: unknown) => JSON.parse(String(value)) as Record<string, unknown>;

test("N4: la cadena principal se ejecuta con modelos simulados y cifras del motor", async (t) => {
  const modelo = await modelFixture(t, () => ({ chunks: ["Borrador de prueba con DECISIÓN DEL FUNDADOR."] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());

  const porId = new Map(agencySops.map((sop) => [sop.id, sop]));
  for (const paso of CADENA) {
    const sop = porId.get(paso.id);
    assert.ok(sop, `la receta ${paso.id} existe en el catálogo`);
    await h.json<SOP>("a", "/api/sops", { method: "POST", body: sop });
  }

  const artefactos = new Map<string, Record<string, unknown>>();
  for (const paso of CADENA) {
    const task = await h.json<AgentTask>("a", `/api/sops/${paso.id}/run`, {
      method: "POST",
      body: { input: paso.input, idempotencyKey: `cadena:${paso.id}` },
    });
    await h.server.agent.worker.tick();
    const detalle = await h.json<Detalle>("a", `/api/agent/tasks/${task.id}`);
    assert.ok(
      detalle.task.status === "succeeded" || detalle.task.status === "waiting_approval",
      `${paso.id} terminó en ${detalle.task.status}: ${detalle.task.error ?? ""}`,
    );
    assert.equal(detalle.artifacts.length, 1, `${paso.id} deja un artefacto`);
    const data = detalle.artifacts[0]!.data;
    assert.ok("falta" in data && "decision" in data, `${paso.id} dice lo que falta y la decisión`);
    artefactos.set(paso.id, data);
  }

  // Presupuesto: 1000,00 EUR base, 10% de descuento (100,00) y neto 900,00.
  const presupuesto = artefactos.get("calcular-presupuesto")!;
  const cifras = presupuesto.cifras as Record<string, unknown>;
  assert.equal(parse(cifras.base).total, 100000);
  assert.equal(parse(cifras.base).currency, "EUR");
  assert.equal(parse(cifras.descuento).total, 10000);
  assert.equal(parse(cifras.neto).value, 90000);

  // Factura: 900,00 base + 21% IVA (189,00) = 1089,00.
  const factura = artefactos.get("preparar-factura")!;
  const cifrasFactura = factura.cifras as Record<string, unknown>;
  assert.equal(parse(cifrasFactura.base).total, 90000);
  assert.equal(parse(cifrasFactura.iva).total, 18900);
  assert.equal(parse(cifrasFactura.total).total, 108900);
  assert.equal(parse(cifrasFactura.total).currency, "EUR");

  // El modelo solo se ha llamado en pasos de texto; los correos han quedado como propuesta.
  assert.ok(modelo.requests.length > 0);
});

test("N4: falta un dato obligatorio y la receta lo dice sin gastar modelo", async (t) => {
  const modelo = await modelFixture(t, () => ({ chunks: ["no debería llamarse"] }));
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  const sop = agencySops.find((s) => s.id === "calcular-presupuesto");
  assert.ok(sop);
  await h.json<SOP>("a", "/api/sops", { method: "POST", body: sop });

  const task = await h.json<AgentTask>("a", "/api/sops/calcular-presupuesto/run", {
    method: "POST",
    body: { input: { lead: "Cliente Prueba", descuento_pct: 10 }, idempotencyKey: "cadena:falta" },
  });
  await h.server.agent.worker.tick();
  const detalle = await h.json<Detalle>("a", `/api/agent/tasks/${task.id}`);
  assert.equal(detalle.task.status, "failed");
  assert.match(detalle.task.error ?? "", /FALTA_DATO/);
  assert.match(detalle.task.error ?? "", /lineas/);
  assert.equal(detalle.artifacts.length, 0);
  assert.equal(modelo.requests.length, 0);
});
