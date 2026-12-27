// VISTAS_V1 - las cuentas de cada pantalla.
import assert from "node:assert/strict";
import test from "node:test";
import type { Ficha, Valor } from "@agente/domain/fichas";
import { antiguedad, caja, calendario, gastos, iva, lunes, otroTrimestre, recorrido, ritmo, trimestreDe } from "../src/workspaces/fichas-v1/vistas";

const hoy = "2026-12-27";
const f = (nombre: string, estado: string, datos: Record<string, Valor>, archivada = false): Ficha => ({ id: nombre, nombre, estado, datos, archivada, mia: true, de: "Tú", version: 1, creada: `${hoy}T10:00:00Z`, cambiada: `${hoy}T10:00:00Z`, historial: [] });
test("el IVA cuenta solo facturas con fecha de ese trimestre, y no borradores ni anuladas", () => {
  const all = [f("a", "Pagada", { tipo: "Emitida", base: 1000, iva: "21 %", irpf: "15 %", fecha: "2026-10-01" }), f("b", "Pendiente", { tipo: "Recibida", base: 100, iva: "10 %", fecha: "2026-12-31" }), f("c", "Borrador", { tipo: "Emitida", base: 500, iva: "21 %", fecha: "2026-11-01" }), f("d", "Anulada", { tipo: "Emitida", base: 500, iva: "21 %", fecha: "2026-11-01" }), f("e", "Pagada", { tipo: "Emitida", base: 500, iva: "21 %", fecha: "2026-09-30" }), f("g", "Pendiente", { tipo: "Emitida", base: 9, iva: "21 %" })];
  assert.deepEqual(iva(all, "2026-4"), { id: "2026-4", cobrado: 210, pagado: 10, resultado: 200, retenido: 150, facturas: 2, sinFecha: 1 });
  assert.equal(trimestreDe("2026-03-31"), "2026-1"); assert.equal(otroTrimestre("2026-1", -1), "2025-4"); assert.equal(otroTrimestre("2026-4", 1), "2027-1");
});
test("la caja avisa del día peor y no esconde lo que no tiene fecha", () => {
  const r = caja([f("hay", "Hecho", { tipo: "Entra", importe: 100 }), f("luz", "Previsto", { tipo: "Sale", importe: 150, fecha: "2026-12-30" }), f("cobro", "Previsto", { tipo: "Entra", importe: 200, fecha: "2027-01-02" }), f("tarde", "Previsto", { tipo: "Sale", importe: 10, fecha: "2026-12-01" }), f("?", "Previsto", { tipo: "Sale", importe: 5 }), f("vieja", "Hecho", { tipo: "Entra", importe: 999 }, true)], hoy);
  assert.deepEqual(r.puntos.map((p) => [p.dia, p.saldo]), [[hoy, 100], [hoy, 90], ["2026-12-30", -60], ["2027-01-02", 140]]); assert.equal(r.peor.dia, "2026-12-30"); assert.equal(r.sinFecha, 1);
});
test("lo que te deben se reparte por retraso", () => {
  assert.deepEqual(antiguedad([f("a", "Pendiente", { importe: 1, vence: hoy }), f("b", "Pendiente", { importe: 2, vence: "2026-11-27" }), f("c", "Pendiente", { importe: 4, vence: "2026-11-26" }), f("d", "Pendiente", { importe: 8, vence: "2026-10-01" }), f("e", "Pendiente", { importe: 16 })], hoy).map((t) => t.euros), [17, 2, 4, 8]);
});
test("los gastos se suman por tipo y mes, sin lo rechazado", () => {
  const g = gastos([f("a", "Pagado", { importe: 10, tipo: "Viajes", fecha: "2026-12-01" }), f("b", "Por revisar", { importe: 30, fecha: "2026-12-02" }), f("c", "Rechazado", { importe: 99, fecha: "2026-12-02" }), f("d", "Pagado", { importe: 5, fecha: "2026-07-02" })], "2026-12");
  assert.equal(g.total, 40); assert.deepEqual(g.tipos, [{ tipo: "Otros", euros: 30 }, { tipo: "Viajes", euros: 10 }]); assert.deepEqual([g.meses[0], g.meses.at(-1)], [{ mes: "2026-07", euros: 5 }, { mes: "2026-12", euros: 40 }]);
});
test("ritmo, recorrido, semana y calendario del año", () => {
  assert.equal(ritmo(6, 10, "2027-02-05", hoy), "0,7 por semana para llegar"); assert.equal(ritmo(10, 10, "2027-02-05", hoy), null); assert.equal(ritmo(0, 10, "2026-12-01", hoy), null);
  assert.equal(recorrido(f("c", "Firmado", { inicio: "2026-12-17", fin: "2027-01-06" }), hoy), .5); assert.equal(recorrido(f("c", "Firmado", { fin: hoy }), hoy), null); assert.equal(lunes(hoy), "2026-12-21"); assert.equal(lunes("2026-12-21"), "2026-12-21");
  const year = calendario("cumplimiento", [f("iva", "Por hacer", { cada: "Cada 3 meses", toca: "2027-01-20" }), f("tarde", "Por hacer", { cada: "Cada año", toca: "2026-11-02" })], 12, hoy);
  assert.deepEqual(year.map((m) => m.toca.length), [1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1]); assert.equal(year[0]!.toca[0]!.dia, "2026-11-02");
});
