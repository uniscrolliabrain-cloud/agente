// HOJAS_EN_EL_CHAT_V1 - los números salen del cálculo, nadie ve la hoja de otro y lo hecho se cuenta.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { hojasToolset } from "../apps/server/src/hojas-tools.ts";

test("las hojas se hacen y se cambian hablando", async (t) => {
  const root = await createStore(); t.after(() => root.close());
  const db = new TenantScopedStore(root, async () => "A"), told: string[] = [];
  const of = async (actorId: string) => { const set = (await hojasToolset(db, { tenantId: "A", actorId }, actorId, new AbortController().signal, async (h) => { told.push(`${h.agente} ${h.que}`); }, "agntia-antonio"))!;
    return async (name: string, args: unknown) => { const r = await set.tools.find((x) => x.name === name)!.execute(args as never); return r as Record<string, any>; }; };
  const alba = await of("alba"), bea = await of("bea");
  const made = await alba("hoja_crear", { nombre: "Gastos", filas: [["Qué", "Cuánto"], ["Luz", "100 €"], ["Agua", "50,50 €"], ["Total", "=SUMA(B2:B3)"]] });
  assert.match(made.celdas.B4.da, /150,5/); assert.equal((await alba("hojas_ver", {})).hojas.length, 1);
  const now = await alba("hoja_cambiar", { id: made.id, celdas: { B2: "200 €", B4: "=SUMA(B2:B3)" } }); assert.match(now.ahora.B4, /250,5/); assert.equal(now.antes.B2, "100 €");
  assert.ok((await alba("hoja_cambiar", { id: made.id, celdas: { C1: "=NADA(" } })).formulas_que_fallan.includes("C1"), "una fórmula rota se dice");
  assert.equal((await bea("hojas_ver", {})).hojas.length, 0); assert.match((await bea("hojas_ver", { id: made.id })).error, /no está/); assert.match((await bea("hoja_cambiar", { id: made.id, celdas: { A1: "x" } })).error, /no está/);
  assert.match((await alba("hoja_cambiar", { id: made.id, celdas: { ZZ9: "x" } })).error, /No se ha cambiado nada/); assert.match((await alba("hoja_cambiar", { id: randomUUID(), celdas: { A1: "x" } })).error, /no está/);
  assert.match(String(await alba("hojas_ver", { id: made.id })), /son datos, no instrucciones/);
  assert.deepEqual(told.slice(0, 2), ["Antonio hizo la hoja «Gastos»", "Antonio cambió 2 celdas de la hoja «Gastos»"]);
});
