// GESTORIA_FICHAS_V1 - quién puede pedir el repaso, qué se manda y qué pasa si algo falla.
import assert from "node:assert/strict";
import test from "node:test";
import { Hono } from "hono";
import { GESTORIA_CAPABILITIES } from "../apps/server/src/engine/capabilities/gestoria-catalog.generated.ts";
import { AppError } from "../apps/server/src/errors.ts";
import type { Fichas } from "../apps/server/src/fichas.ts";
import { gestoriaDelEntorno, gestoriaRoutes, repasa, REPASOS } from "../apps/server/src/gestoria-fichas.ts";
import type { Ficha, ModuloId, Valor } from "../packages/domain/src/fichas.ts";

const f = (nombre: string, estado: string, datos: Record<string, Valor>, archivada = false): Ficha => ({ id: nombre, nombre, estado, datos, archivada, mia: true, de: "", version: 1, creada: "", cambiada: "", historial: [] });
const cobros = [f("Web", "Pendiente", { importe: 100, vence: "2026-11-01" }), f("Vieja", "Pendiente", { importe: 9, vence: "2026-01-01" }, true), f("Pagada", "Cobrado", { importe: 5, vence: "2026-01-01" })];
test("solo usa capacidades que existen y que no cambian nada", async () => {
  const known = new Set((GESTORIA_CAPABILITIES as unknown as { id: string }[]).map((c) => c.id)), used = new Set<string>();
  const datos: Record<string, Valor> = { importe: 10, vence: "2026-12-01", tipo: "Emitida", base: 10, cantidad: 1, minimo: 5, precio: 10, coste: 4, con: "Alguien" };
  for (const m of Object.keys(REPASOS) as ModuloId[]) await repasa(m, ["Pendiente", "Por entrar", "En uso", "A la venta", "Firmado"].map((s) => f(s, s, datos)), async (cap) => { used.add(cap); return {}; });
  assert.ok(used.size >= 9); for (const cap of used) assert.ok(known.has(cap), cap);
});
test("manda solo lo que está vivo y una cuenta que falla no tumba la otra", async () => {
  const sent: Record<string, unknown>[] = [];
  const r = await repasa("cobros", cobros, async (cap, input) => { sent.push(input); if (cap.endsWith("recordatorios")) throw new Error("no"); return { tramos: { no_vencidas: "0.00", "31_60": "100.00" } }; }, "2026-12-27");
  assert.deepEqual((sent[0]!.facturas as { factura: string }[]).map((x) => x.factura), ["Web"]);
  assert.equal(r[0]!.lineas[0]!.texto, "De 31 a 60 días"); assert.equal(r[1]!.nota, "Esto no se ha podido calcular ahora."); assert.deepEqual(await repasa("redes", [], async () => ({})), []);
});
test("solo quien dirige, y solo la empresa que está unida", async () => {
  let boss = true, tenant = "uno"; const seen: string[] = [];
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", "p"); c.set("ctx", { tenantId: tenant }); await next(); }); app.onError((e, c) => c.json({ error: e.message }, e instanceof AppError ? e.status as 403 : 500));
  app.route("/g", gestoriaRoutes({ lista: async () => cobros } as unknown as Fichas, async () => ({ id: "p", nombre: "P", dirige: boss }), { unida: (t) => t === "uno", corre: async (t) => { seen.push(t); return { tramos: {}, plan: [] }; } }));
  const ask = (m: string) => app.request(`/g/${m}`, { method: "POST" });
  assert.equal((await ask("cobros")).status, 200); assert.deepEqual(seen, ["uno", "uno"]); assert.equal((await ask("redes")).status, 404); assert.equal((await ask("nada")).status, 404);
  boss = false; assert.equal((await ask("cobros")).status, 403); assert.equal(((await (await app.request("/g")).json()) as { unida: boolean }).unida, false);
  boss = true; tenant = "otra"; assert.equal((await ask("cobros")).status, 409); assert.equal(seen.length, 2);
  assert.equal(gestoriaDelEntorno({}), null); assert.equal(gestoriaDelEntorno({ GESTORIA_URL: "mal", GESTORIA_CAPABILITY_BINDINGS_JSON: "{" }), null);
});
